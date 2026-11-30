"""
Safe, opt-in media migration utility for Mekaro India.

Defaults to --dry-run (read-only audit). Never deletes or overwrites local
files in server/media/. When --execute is explicitly passed and Cloudinary
environment variables are configured, uploads local files matching existing
database FileField/ImageField paths (preserving original filenames) without
duplicating already-migrated Cloudinary assets.
"""
import argparse
import os
import sys
import django

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from django.conf import settings
from django.core.files import File
from backend.storage import is_cloudinary_configured
from products.models import Category, ProductImage
from projects.models import MekaroProject, ProjectFile
from users.models import StaffMember
from workshops.models import WorkshopImage


MEDIA_TARGETS = [
    ("Category", Category, "image"),
    ("ProductImage", ProductImage, "image"),
    ("StaffMember", StaffMember, "image"),
    ("WorkshopImage", WorkshopImage, "image"),
    ("MekaroProject", MekaroProject, "cover_image"),
    ("ProjectFile", ProjectFile, "file"),
]


def resolve_local_candidate(field_name_val):
    if not field_name_val:
        return None
    rel_path = field_name_val.lstrip("/")
    direct = os.path.join(settings.MEDIA_ROOT, rel_path)
    if os.path.isfile(direct):
        return direct
    base = os.path.basename(rel_path)
    for root, _, files in os.walk(settings.MEDIA_ROOT):
        if base in files:
            return os.path.join(root, base)
    return None


def main():
    parser = argparse.ArgumentParser(description="Audit or migrate local media files to Cloudinary.")
    parser.add_argument(
        "--execute",
        action="store_true",
        help="Perform uploads and update model fields. Omit for read-only dry run.",
    )
    args = parser.parse_args()

    if args.execute and not is_cloudinary_configured():
        print("ERROR: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be set.")
        sys.exit(1)

    print(f"Mode: {'EXECUTE' if args.execute else 'DRY-RUN (read-only)'}")
    print(f"MEDIA_ROOT: {settings.MEDIA_ROOT}")
    print(f"Cloudinary configured: {is_cloudinary_configured()}")

    for label, model_cls, field_attr in MEDIA_TARGETS:
        qs = model_cls.objects.exclude(**{field_attr: ""}).exclude(**{f"{field_attr}__isnull": True})
        print(f"\n[{label}] Records with media: {qs.count()}")
        for obj in qs:
            field_file = getattr(obj, field_attr)
            current_name = field_file.name or ""
            current_url = ""
            try:
                current_url = field_file.url
            except Exception:
                pass

            if "cloudinary.com" in current_url:
                print(f"  - ID={obj.pk}: already on Cloudinary ({current_name})")
                continue

            local_path = resolve_local_candidate(current_name)
            if not local_path:
                print(f"  - ID={obj.pk}: SKIPPED (no local file found for '{current_name}')")
                continue

            filename = os.path.basename(current_name) or os.path.basename(local_path)
            if not args.execute:
                print(f"  - ID={obj.pk}: WOULD UPLOAD '{local_path}' as '{filename}'")
            else:
                with open(local_path, "rb") as f:
                    field_file.save(filename, File(f), save=True)
                print(f"  - ID={obj.pk}: MIGRATED '{filename}' -> {field_file.url}")


if __name__ == "__main__":
    main()
