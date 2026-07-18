from django.conf import settings
from django.core.exceptions import ValidationError

ALLOWED_DOCUMENT_CONTENT_TYPES = {"image/jpeg", "image/png", "application/pdf"}
ALLOWED_IMAGE_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _validate_upload(file, allowed_content_types):
    if file.size > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)
        raise ValidationError(f"File too large — maximum size is {max_mb:.0f}MB.")
    content_type = getattr(file, "content_type", None)
    if content_type and content_type not in allowed_content_types:
        raise ValidationError(f"Unsupported file type: {content_type}.")


def validate_document_upload(file):
    _validate_upload(file, ALLOWED_DOCUMENT_CONTENT_TYPES)


def validate_image_upload(file):
    _validate_upload(file, ALLOWED_IMAGE_CONTENT_TYPES)
