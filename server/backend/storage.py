import os
import re
from urllib.parse import urlparse
import requests
from django.core.exceptions import ImproperlyConfigured
from django.core.files.storage import FileSystemStorage


def is_cloudinary_configured():
    """Return True only when all required Cloudinary credentials are present."""
    return all(
        bool(os.getenv(var, "").strip())
        for var in ("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET")
    )


def get_raw_media_storage():
    """
    Return RawMediaCloudinaryStorage for non-image ProjectFile uploads when
    Cloudinary is configured, or FileSystemStorage in local development.
    Raises ImproperlyConfigured if running on Render without Cloudinary keys.
    """
    if is_cloudinary_configured():
        from cloudinary_storage.storage import RawMediaCloudinaryStorage
        return RawMediaCloudinaryStorage()

    if "RENDER" in os.environ:
        raise ImproperlyConfigured(
            "Cloudinary credentials must be configured in production for ProjectFile storage."
        )

    return FileSystemStorage()


def ensure_https_url(url):
    """Upgrade non-localhost http:// media URLs to https:// for mixed-content safety."""
    if not url or not isinstance(url, str):
        return url
    if url.startswith("http://") and "localhost" not in url and "127.0.0.1" not in url:
        return url.replace("http://", "https://", 1)
    return url


def resolve_cloudinary_asset_identity(field_name, resource_type="image"):
    """
    Resolve the expected Cloudinary resource_type and ordered candidate public_ids
    from a Django storage name or an existing Cloudinary delivery URL.
    """
    if not field_name or not isinstance(field_name, str):
        return resource_type, []

    normalized = field_name.strip().replace("\\", "/")
    if not normalized:
        return resource_type, []

    effective_type = resource_type
    candidate_path = normalized

    if "cloudinary.com" in normalized and (
        normalized.startswith("http://") or normalized.startswith("https://")
    ):
        parsed = urlparse(normalized)
        match = re.search(r"/(image|raw|video)/(?:upload|authenticated|private)/(?:v\d+/)?(.+)$", parsed.path)
        if match:
            effective_type = match.group(1)
            candidate_path = match.group(2).lstrip("/")
    else:
        candidate_path = candidate_path.lstrip("/")
        if candidate_path.startswith("media/"):
            pass
        else:
            candidate_path = f"media/{candidate_path}"

    if effective_type == "raw":
        return effective_type, [candidate_path]

    stem, ext = os.path.splitext(candidate_path)
    candidates = [stem] if stem else []
    if ext and candidate_path not in candidates:
        candidates.append(candidate_path)
    return effective_type, candidates


def verify_cloudinary_asset(field_name, resource_type="image", check_delivery=True, timeout=10):
    """
    Verify actual asset existence in Cloudinary via Admin API (`cloudinary.api.resource`)
    and optional HTTP delivery HEAD check.

    Returns a dict with:
      - status: "exists" | "missing" | "error"
      - exists: True | False | None (None on config/auth/api/network errors)
      - error_kind: None | "config" | "auth" | "network" | "api"
      - public_id, resource_type, delivery_status, secure_url, detail
    """
    effective_type, candidates = resolve_cloudinary_asset_identity(field_name, resource_type=resource_type)
    if not candidates:
        return {
            "status": "missing",
            "exists": False,
            "error_kind": None,
            "public_id": None,
            "resource_type": effective_type,
            "delivery_status": None,
            "secure_url": None,
            "detail": "Empty media path",
        }

    if not is_cloudinary_configured():
        return {
            "status": "error",
            "exists": None,
            "error_kind": "config",
            "public_id": candidates[0],
            "resource_type": effective_type,
            "delivery_status": None,
            "secure_url": None,
            "detail": "Cloudinary credentials are not configured.",
        }

    import cloudinary
    import cloudinary.api
    import cloudinary.exceptions

    cloudinary.config(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME", "").strip(),
        api_key=os.getenv("CLOUDINARY_API_KEY", "").strip(),
        api_secret=os.getenv("CLOUDINARY_API_SECRET", "").strip(),
        secure=True,
    )

    resource = None
    matched_public_id = candidates[0]

    for idx, candidate in enumerate(candidates):
        try:
            resource = cloudinary.api.resource(candidate, resource_type=effective_type)
            matched_public_id = resource.get("public_id") or candidate
            break
        except cloudinary.exceptions.NotFound:
            if idx == len(candidates) - 1:
                return {
                    "status": "missing",
                    "exists": False,
                    "error_kind": None,
                    "public_id": candidates[0],
                    "resource_type": effective_type,
                    "delivery_status": None,
                    "secure_url": None,
                    "detail": f"Asset not found in Cloudinary ({effective_type}: {candidates[0]}).",
                }
        except (cloudinary.exceptions.AuthorizationRequired, cloudinary.exceptions.NotAllowed) as exc:
            return {
                "status": "error",
                "exists": None,
                "error_kind": "auth",
                "public_id": candidate,
                "resource_type": effective_type,
                "delivery_status": None,
                "secure_url": None,
                "detail": f"Cloudinary authentication failed ({exc.__class__.__name__}).",
            }
        except cloudinary.exceptions.GeneralError as exc:
            msg = str(exc)
            is_network = "Socket Error" in msg or "Unexpected error" in msg or "Max retries" in msg
            return {
                "status": "error",
                "exists": None,
                "error_kind": "network" if is_network else "api",
                "public_id": candidate,
                "resource_type": effective_type,
                "delivery_status": None,
                "secure_url": None,
                "detail": f"Cloudinary {'network' if is_network else 'API'} failure ({exc.__class__.__name__}).",
            }
        except cloudinary.exceptions.Error as exc:
            return {
                "status": "error",
                "exists": None,
                "error_kind": "api",
                "public_id": candidate,
                "resource_type": effective_type,
                "delivery_status": None,
                "secure_url": None,
                "detail": f"Cloudinary API error ({exc.__class__.__name__}).",
            }
        except (requests.RequestException, TimeoutError, ConnectionError, OSError) as exc:
            return {
                "status": "error",
                "exists": None,
                "error_kind": "network",
                "public_id": candidate,
                "resource_type": effective_type,
                "delivery_status": None,
                "secure_url": None,
                "detail": f"Cloudinary network error ({exc.__class__.__name__}).",
            }

    secure_url = ensure_https_url(resource.get("secure_url") or resource.get("url"))
    resolved_type = resource.get("resource_type") or effective_type

    if not check_delivery or not secure_url:
        return {
            "status": "exists",
            "exists": True,
            "error_kind": None,
            "public_id": matched_public_id,
            "resource_type": resolved_type,
            "delivery_status": None,
            "secure_url": secure_url,
            "detail": "Verified via Cloudinary Admin API.",
        }

    try:
        resp = requests.head(secure_url, allow_redirects=True, timeout=timeout)
        if resp.status_code == 405:
            resp = requests.get(secure_url, allow_redirects=True, stream=True, timeout=timeout)
        if 200 <= resp.status_code < 400:
            return {
                "status": "exists",
                "exists": True,
                "error_kind": None,
                "public_id": matched_public_id,
                "resource_type": resolved_type,
                "delivery_status": resp.status_code,
                "secure_url": secure_url,
                "detail": f"Verified in Cloudinary ({resolved_type}) with HTTP {resp.status_code}.",
            }
        if resp.status_code in (401, 403):
            return {
                "status": "error",
                "exists": None,
                "error_kind": "auth",
                "public_id": matched_public_id,
                "resource_type": resolved_type,
                "delivery_status": resp.status_code,
                "secure_url": secure_url,
                "detail": f"Cloudinary delivery URL returned HTTP {resp.status_code}.",
            }
        if resp.status_code == 404:
            return {
                "status": "missing",
                "exists": False,
                "error_kind": None,
                "public_id": matched_public_id,
                "resource_type": resolved_type,
                "delivery_status": 404,
                "secure_url": secure_url,
                "detail": "Cloudinary delivery URL returned HTTP 404.",
            }
        return {
            "status": "error",
            "exists": None,
            "error_kind": "api",
            "public_id": matched_public_id,
            "resource_type": resolved_type,
            "delivery_status": resp.status_code,
            "secure_url": secure_url,
            "detail": f"Cloudinary delivery check returned HTTP {resp.status_code}.",
        }
    except (requests.RequestException, TimeoutError, ConnectionError, OSError) as exc:
        return {
            "status": "error",
            "exists": None,
            "error_kind": "network",
            "public_id": matched_public_id,
            "resource_type": resolved_type,
            "delivery_status": None,
            "secure_url": secure_url,
            "detail": f"Cloudinary delivery network error ({exc.__class__.__name__}).",
        }
