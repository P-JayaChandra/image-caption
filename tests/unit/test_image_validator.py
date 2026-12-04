"""
Unit Tests for Image Validation and Security Sanitization
"""

import pytest
from tests.conftest import make_image_bytes
from visionspeak.processing.image_validator import (
    ImageValidator,
    ImageValidationError,
    FileSizeExceededError,
    UnsupportedFormatError,
    DecompressionBombError,
    CorruptedImageError,
)


def test_validate_valid_jpeg(sample_jpeg_bytes):
    validator = ImageValidator()
    img, meta = validator.validate(sample_jpeg_bytes)
    assert meta.mime_type == "image/jpeg"
    assert meta.width == 128
    assert meta.height == 128
    assert meta.size_bytes == len(sample_jpeg_bytes)
    assert img.size == (128, 128)


def test_validate_valid_png(sample_png_bytes):
    validator = ImageValidator()
    img, meta = validator.validate(sample_png_bytes)
    assert meta.mime_type == "image/png"
    assert meta.width == 128
    assert meta.height == 128
    assert meta.has_alpha is True


def test_validate_valid_webp():
    webp_bytes = make_image_bytes("WEBP", size=(80, 80))
    validator = ImageValidator()
    img, meta = validator.validate(webp_bytes)
    assert meta.mime_type == "image/webp"
    assert meta.width == 80
    assert meta.height == 80


def test_reject_unsupported_file():
    validator = ImageValidator()
    with pytest.raises(UnsupportedFormatError):
        validator.validate(b"Hello, this is plain text, not an image.")


def test_reject_empty_payload():
    validator = ImageValidator()
    with pytest.raises(ImageValidationError):
        validator.validate(b"")


def test_reject_oversized_file(sample_jpeg_bytes):
    validator = ImageValidator(max_size_bytes=50)
    with pytest.raises(FileSizeExceededError):
        validator.validate(sample_jpeg_bytes)


def test_reject_corrupted_image():
    corrupted = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01CORRUPT"
    validator = ImageValidator()
    with pytest.raises(CorruptedImageError):
        validator.validate(corrupted)


def test_decompression_bomb_dimension_check(sample_jpeg_bytes):
    validator = ImageValidator(max_dimension=64)
    with pytest.raises(DecompressionBombError):
        validator.validate(sample_jpeg_bytes)
