import os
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
