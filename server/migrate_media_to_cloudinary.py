"""
Safe, idempotent Cloudinary audit and media migration utility for Mekaro India.

Defaults to --dry-run (read-only audit). Never deletes, renames, or overwrites
local files in server/media/. Asset existence is verified directly against the
Cloudinary Admin API (`cloudinary.api.resource`) and delivery HTTP HEAD checks —
never by string-matching generated `.url` outputs.

When --execute is explicitly passed:
  1. Runs a full dry-run preflight first and aborts if any config/API/auth/network
     errors occur.
  2. Uploads only missing assets whose local source files exist, deduplicating
     identical source files within the same target folder.
  3. Updates only the target media column (`update_fields=[field_attr]`), leaving
     unrelated fields untouched and writing a JSON rollback manifest.
  4. Audits legacy `Product.images` JSONField `/media/` paths without modifying
     them automatically.
"""
import argparse
from datetime import datetime, timezone
import json
import os
import sys
import django
from django.apps import apps as django_apps

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")


def ensure_django_setup():
    if not django_apps.ready:
        django.setup()


ensure_django_setup()

from django.conf import settings
from django.core.files import File
from backend.storage import (
    ensure_https_url,
    is_cloudinary_configured,
    verify_cloudinary_asset,
)
from products.models import Category, Product, ProductImage
from projects.models import MekaroProject, ProjectFile
from users.models import StaffMember
from workshops.models import WorkshopImage


MEDIA_TARGETS = [
    ("Category", Category, "image", "image", "categories"),
    ("ProductImage", ProductImage, "image", "image", "products"),
    ("StaffMember", StaffMember, "image", "image", "staff"),
    ("WorkshopImage", WorkshopImage, "image", "image", "workshop_images"),
    ("MekaroProject", MekaroProject, "cover_image", "image", "projects/covers"),
    ("ProjectFile", ProjectFile, "file", "raw", "projects/files"),
]


def resolve_local_candidate(field_name_val):
    """Find an existing matching local file under MEDIA_ROOT without modifying it."""
    if not field_name_val or not isinstance(field_name_val, str):
        return None
    rel_path = field_name_val.strip().replace("\\", "/").lstrip("/")
    if rel_path.startswith("media/"):
        rel_path = rel_path[len("media/"):]
    if not rel_path:
        return None

    direct = os.path.join(settings.MEDIA_ROOT, *rel_path.split("/"))
    if os.path.isfile(direct):
        return os.path.abspath(direct)

    base = os.path.basename(rel_path)
    if not base or not os.path.isdir(settings.MEDIA_ROOT):
        return None
    for root, _, files in os.walk(settings.MEDIA_ROOT):
        if base in files:
            return os.path.abspath(os.path.join(root, base))
    return None


def _is_relative_media_path(value):
    if not isinstance(value, str):
        return False
    stripped = value.strip().replace("\\", "/")
    return stripped.startswith("/media/") or stripped.startswith("media/")


def audit_legacy_product_images(check_delivery=True):
    """
    Audit Product.images JSONField for legacy relative `/media/` paths.
    Never modifies Product.images.
    """
    findings = []
    products = Product.objects.exclude(images=[]).exclude(images__isnull=True).order_by("pk")
    for product in products:
        if not isinstance(product.images, list):
            continue
        for idx, raw_val in enumerate(product.images):
            if not _is_relative_media_path(raw_val):
                continue
            local_path = resolve_local_candidate(raw_val)
            verification = verify_cloudinary_asset(
                raw_val,
                resource_type="image",
                check_delivery=check_delivery,
            )
            findings.append({
                "product_id": product.pk,
                "title": product.title,
                "index": idx,
                "value": raw_val,
                "local_candidate": local_path,
                "cloudinary_status": verification["status"],
                "cloudinary_error_kind": verification.get("error_kind"),
                "cloudinary_public_id": verification.get("public_id"),
                "cloudinary_url": verification.get("secure_url"),
                "action": "manual_mapping_required",
                "detail": verification.get("detail"),
            })
    return findings


def audit_media(check_delivery=True):
    """
    Perform a read-only audit of all FileField/ImageField media records and
    legacy Product.images JSONField paths against Cloudinary and local MEDIA_ROOT.
    """
    records = []
    duplicates = []
    seen_local_refs = {}
    seen_field_names = {}

    summary = {
        "total_field_records": 0,
        "already_in_cloudinary": 0,
        "needs_upload": 0,
        "deduplicated_upload_candidates": 0,
        "missing_local_file": 0,
        "errors": 0,
        "duplicate_references": 0,
        "jsonfield_relative_media_paths": 0,
        "cloudinary_configured": is_cloudinary_configured(),
        "ok": True,
    }

    for label, model_cls, field_attr, resource_type, target_folder in MEDIA_TARGETS:
        qs = (
            model_cls.objects
            .exclude(**{field_attr: ""})
            .exclude(**{f"{field_attr}__isnull": True})
            .order_by("pk")
        )
        for obj in qs:
            summary["total_field_records"] += 1
            field_file = getattr(obj, field_attr)
            current_name = (field_file.name or "").strip()
            local_path = resolve_local_candidate(current_name)
            verification = verify_cloudinary_asset(
                current_name,
                resource_type=resource_type,
                check_delivery=check_delivery,
            )

            record_ref = f"{label}:{obj.pk}.{field_attr}"
            duplicate_of = None

            name_key = (resource_type, current_name.replace("\\", "/").lstrip("/"))
            if name_key in seen_field_names:
                duplicate_of = seen_field_names[name_key]
            else:
                seen_field_names[name_key] = record_ref

            local_key = None
            if local_path:
                local_key = (resource_type, target_folder, local_path)
                if local_key in seen_local_refs and duplicate_of is None:
                    duplicate_of = seen_local_refs[local_key]
                elif local_key not in seen_local_refs:
                    seen_local_refs[local_key] = record_ref

            if duplicate_of is not None:
                summary["duplicate_references"] += 1
                duplicates.append({
                    "record": record_ref,
                    "duplicate_of": duplicate_of,
                    "current_name": current_name,
                    "local_path": local_path,
                })

            if verification["status"] == "exists":
                action = "already_in_cloudinary"
                summary["already_in_cloudinary"] += 1
            elif verification["status"] == "error":
                action = "error_skip"
                summary["errors"] += 1
            elif local_path:
                if duplicate_of is not None and local_key is not None and seen_local_refs.get(local_key) != record_ref:
                    action = "reuse_uploaded_duplicate"
                    summary["deduplicated_upload_candidates"] += 1
                else:
                    action = "needs_upload"
                    summary["needs_upload"] += 1
            else:
                action = "missing_local_file"
                summary["missing_local_file"] += 1

            records.append({
                "model": label,
                "pk": obj.pk,
                "field": field_attr,
                "target_folder": target_folder,
                "resource_type": verification["resource_type"],
                "current_name": current_name,
                "local_path": local_path,
                "cloudinary_status": verification["status"],
                "cloudinary_error_kind": verification.get("error_kind"),
                "cloudinary_public_id": verification.get("public_id"),
                "delivery_status": verification.get("delivery_status"),
                "secure_url": verification.get("secure_url"),
                "duplicate_of": duplicate_of,
                "action": action,
                "detail": verification.get("detail"),
                "_obj": obj,
                "_local_key": local_key,
            })

    jsonfield_paths = audit_legacy_product_images(check_delivery=check_delivery)
    summary["jsonfield_relative_media_paths"] = len(jsonfield_paths)
    for finding in jsonfield_paths:
        if finding["cloudinary_status"] == "error":
            summary["errors"] += 1

    summary["ok"] = summary["cloudinary_configured"] and summary["errors"] == 0

    return {
        "summary": summary,
        "records": records,
        "duplicates": duplicates,
        "jsonfield_paths": jsonfield_paths,
    }


def _default_rollback_path():
    ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backups_dir = os.path.join(os.path.dirname(BASE_DIR), "_backups")
    return os.path.join(backups_dir, f"cloudinary_migration_rollback_{ts}.json")


def execute_migration(check_delivery=True, rollback_file=None):
    """
    Execute Cloudinary uploads safely after requiring a clean dry-run audit.
    Never modifies local files, never deletes assets, and never auto-rewrites
    Product.images JSONField values.
    """
    dry_report = audit_media(check_delivery=check_delivery)
    if not dry_report["summary"]["ok"]:
        return {
            "aborted": True,
            "reason": "Preflight dry-run failed due to missing Cloudinary configuration or API/network/auth errors.",
            "dry_run": dry_report,
            "uploaded_count": 0,
            "reused_count": 0,
            "updated_count": 0,
            "skipped_count": 0,
            "error_count": dry_report["summary"]["errors"],
            "rollback_records": [],
            "rollback_file": None,
        }

    uploaded_cache = {}
    rollback_records = []
    uploaded_count = 0
    reused_count = 0
    updated_count = 0
    skipped_count = 0
    error_count = 0

    for item in dry_report["records"]:
        action = item["action"]
        if action not in ("needs_upload", "reuse_uploaded_duplicate"):
            skipped_count += 1
            continue

        obj = item["_obj"]
        field_attr = item["field"]
        local_path = item["local_path"]
        local_key = item["_local_key"]
        previous_name = item["current_name"]
        field_file = getattr(obj, field_attr)
        filename = os.path.basename(previous_name) or os.path.basename(local_path)

        try:
            if local_key and local_key in uploaded_cache:
                cached = uploaded_cache[local_key]
                setattr(obj, field_attr, cached["stored_name"])
                obj.save(update_fields=[field_attr])
                reused_count += 1
                updated_count += 1
                item["action"] = "reused_existing_upload"
                item["new_name"] = cached["stored_name"]
                item["secure_url"] = cached["secure_url"]
                rollback_records.append({
                    "model": item["model"],
                    "pk": item["pk"],
                    "field": field_attr,
                    "resource_type": item["resource_type"],
                    "previous_value": previous_name,
                    "new_value": cached["stored_name"],
                    "new_url": cached["secure_url"],
                    "source_local_path": local_path,
                    "deduplicated_reuse": True,
                })
                continue

            with open(local_path, "rb") as handle:
                field_file.save(filename, File(handle), save=False)

            new_stored_name = getattr(obj, field_attr).name
            obj.save(update_fields=[field_attr])

            try:
                new_url = ensure_https_url(getattr(obj, field_attr).url)
            except Exception:
                new_url = None

            if local_key:
                uploaded_cache[local_key] = {
                    "stored_name": new_stored_name,
                    "secure_url": new_url,
                }

            uploaded_count += 1
            updated_count += 1
            item["action"] = "migrated"
            item["new_name"] = new_stored_name
            item["secure_url"] = new_url
            rollback_records.append({
                "model": item["model"],
                "pk": item["pk"],
                "field": field_attr,
                "resource_type": item["resource_type"],
                "previous_value": previous_name,
                "new_value": new_stored_name,
                "new_url": new_url,
                "source_local_path": local_path,
                "deduplicated_reuse": False,
            })
        except Exception as exc:
            error_count += 1
            item["action"] = "upload_error"
            item["detail"] = f"Upload failed ({exc.__class__.__name__})."

    written_rollback_path = None
    if rollback_records and rollback_file is not False:
        written_rollback_path = rollback_file or _default_rollback_path()
        os.makedirs(os.path.dirname(written_rollback_path), exist_ok=True)
        with open(written_rollback_path, "w", encoding="utf-8") as fh:
            json.dump(
                {
                    "generated_at_utc": datetime.now(timezone.utc).isoformat(),
                    "records": rollback_records,
                },
                fh,
                indent=2,
            )

    return {
        "aborted": False,
        "reason": None,
        "dry_run": dry_report,
        "uploaded_count": uploaded_count,
        "reused_count": reused_count,
        "updated_count": updated_count,
        "skipped_count": skipped_count,
        "error_count": error_count,
        "rollback_records": rollback_records,
        "rollback_file": written_rollback_path,
    }


def format_audit_report(report, mode="DRY-RUN (read-only)"):
    summary = report["summary"]
    lines = [
        f"Mode: {mode}",
        f"MEDIA_ROOT: {settings.MEDIA_ROOT}",
        f"Cloudinary configured: {summary['cloudinary_configured']}",
        "Summary:",
        f"  Total File/Image records: {summary['total_field_records']}",
        f"  Verified in Cloudinary:   {summary['already_in_cloudinary']}",
        f"  Needs upload:             {summary['needs_upload']}",
        f"  Duplicate upload reuse:   {summary['deduplicated_upload_candidates']}",
        f"  Missing local files:      {summary['missing_local_file']}",
        f"  API/Auth/Network errors:  {summary['errors']}",
        f"  Duplicate DB references:  {summary['duplicate_references']}",
        f"  Legacy JSONField paths:   {summary['jsonfield_relative_media_paths']}",
        "",
        "Media Field Records:",
    ]
    for rec in report["records"]:
        dup_note = f" [DUP of {rec['duplicate_of']}]" if rec.get("duplicate_of") else ""
        lines.append(
            f"  - {rec['model']}#{rec['pk']}.{rec['field']} ({rec['resource_type']}) "
            f"| path='{rec['current_name']}' | cloudinary={rec['cloudinary_status']} "
            f"| action={rec['action']}{dup_note} | {rec['detail']}"
        )

    if report["duplicates"]:
        lines.append("")
        lines.append("Duplicate References:")
        for dup in report["duplicates"]:
            lines.append(
                f"  - {dup['record']} duplicates {dup['duplicate_of']} "
                f"(path='{dup['current_name']}')"
            )

    if report["jsonfield_paths"]:
        lines.append("")
        lines.append("Legacy Product.images JSONField Relative /media/ Paths (manual review required):")
        for jf in report["jsonfield_paths"]:
            lines.append(
                f"  - Product#{jf['product_id']}[{jf['index']}] ({jf['title']}): "
                f"value='{jf['value']}' | local={bool(jf['local_candidate'])} "
                f"| cloudinary={jf['cloudinary_status']} | action={jf['action']}"
            )
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Audit or migrate local media files to Cloudinary.")
    mode_group = parser.add_mutually_exclusive_group()
    mode_group.add_argument(
        "--dry-run",
        action="store_true",
        help="Read-only audit against configured DB and Cloudinary (default).",
    )
    mode_group.add_argument(
        "--execute",
        action="store_true",
        help="Run dry-run preflight, upload missing assets, update DB media fields, and write rollback manifest.",
    )
    parser.add_argument(
        "--no-delivery-check",
        action="store_true",
        help="Skip HTTP HEAD verification against Cloudinary delivery URLs (Admin API check still runs).",
    )
    parser.add_argument(
        "--rollback-file",
        default=None,
        help="Optional custom path for the JSON rollback manifest written during --execute.",
    )
    args = parser.parse_args(argv)
    check_delivery = not args.no_delivery_check

    if not args.execute:
        report = audit_media(check_delivery=check_delivery)
        print(format_audit_report(report, mode="DRY-RUN (read-only)"))
        return 0 if report["summary"]["ok"] else 1

    result = execute_migration(check_delivery=check_delivery, rollback_file=args.rollback_file)
    print(format_audit_report(result["dry_run"], mode="EXECUTE PREFLIGHT + MIGRATION"))
    if result["aborted"]:
        print(f"\nABORTED: {result['reason']}")
        return 1

    print(
        f"\nExecution Summary: uploaded={result['uploaded_count']}, "
        f"reused={result['reused_count']}, updated={result['updated_count']}, "
        f"skipped={result['skipped_count']}, errors={result['error_count']}"
    )
    if result["rollback_file"]:
        print(f"Rollback manifest: {result['rollback_file']}")
    return 0 if result["error_count"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
