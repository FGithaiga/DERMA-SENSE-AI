
from io import BytesIO

from PIL import Image, UnidentifiedImageError


MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 MB

ALLOWED_FORMATS = {
    "JPEG",
    "PNG",
    "WEBP"
}


def validate_image(contents: bytes):
    if not contents:
        raise ValueError("The uploaded image is empty.")

    if len(contents) > MAX_IMAGE_SIZE:
        raise ValueError("Image size must not exceed 10 MB.")

    try:
        image = Image.open(BytesIO(contents))

        if image.format not in ALLOWED_FORMATS:
            raise ValueError(
                "Only JPEG, PNG and WEBP images are supported."
            )

        image.verify()

        image = Image.open(BytesIO(contents))

        width, height = image.size

        if width < 64 or height < 64:
            raise ValueError(
                "Image dimensions must be at least 64 x 64 pixels."
            )

        if width > 6000 or height > 6000:
            raise ValueError(
                "Image dimensions must not exceed 6000 x 6000 pixels."
            )

        return True

    except (UnidentifiedImageError, OSError):
        raise ValueError("The uploaded file is not a valid image.")
