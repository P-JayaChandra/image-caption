"""
Unit Tests for Perceptual Hashing and Duplicate Detection
"""

from PIL import Image, ImageDraw
from visionspeak.engines.hashing import PerceptualHasher
from visionspeak.engines.duplicate_detector import DuplicateDetector


def test_perceptual_dhash_stability_and_distance():
    img1 = Image.new("RGB", (128, 128), color=(40, 80, 120))
    draw = ImageDraw.Draw(img1)
    draw.rectangle([10, 10, 80, 100], fill=(220, 200, 60))

    h1 = PerceptualHasher.compute_dhash(img1)
    h1_resized = PerceptualHasher.compute_dhash(img1.resize((64, 64)))
    assert len(h1) == 16
    assert PerceptualHasher.hamming_distance(h1, h1) == 0
    assert PerceptualHasher.hamming_distance(h1, h1_resized) <= 4
    assert PerceptualHasher.hamming_distance("abc", "abcd") == 999


def test_duplicate_detector_matches():
    detector = DuplicateDetector(threshold=3)
    detector.register("img_01", "0123456789abcdef")

    exact = detector.find_match("0123456789abcdef")
    assert exact["match"] is True
    assert exact["image_id"] == "img_01"
    assert exact["distance"] == 0

    near = detector.find_match("0123456789abcde0")
    assert near["match"] is True
    assert near["distance"] == 1

    far = detector.find_match("ffffffffffffffff")
    assert far["match"] is False
