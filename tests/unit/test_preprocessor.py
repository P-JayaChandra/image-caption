"""
Unit Tests for Image Preprocessor
"""

from PIL import Image
from visionspeak.processing.preprocessor import ImagePreprocessor

def test_to_rgb_from_rgba():
    img_rgba = Image.new("RGBA", (50, 50), color=(255, 0, 0, 128))
    rgb = ImagePreprocessor.to_rgb(img_rgba)
    assert rgb.mode == "RGB"
    assert rgb.size == (50, 50)

def test_to_rgb_from_grayscale():
    img_l = Image.new("L", (40, 40), color=120)
    rgb = ImagePreprocessor.to_rgb(img_l)
    assert rgb.mode == "RGB"

def test_preprocess_for_model_resizing():
    large_img = Image.new("RGB", (2000, 1000), color=(100, 100, 100))
    processed = ImagePreprocessor.preprocess_for_model(large_img, target_max_side=500)
    assert max(processed.size) <= 500
    assert processed.mode == "RGB"

def test_generate_thumbnail():
    img = Image.new("RGB", (800, 600), color=(50, 100, 150))
    thumb = ImagePreprocessor.generate_thumbnail(img, size=(200, 200))
    assert thumb.size[0] <= 200
    assert thumb.size[1] <= 200
