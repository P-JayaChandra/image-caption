"""
Unit Tests for Color, Composition, and Visual Complexity Analyzers
"""

from PIL import Image, ImageDraw
from visionspeak.engines.color_analysis import ColorAnalyzer
from visionspeak.engines.composition import CompositionClassifier
from visionspeak.engines.complexity import VisualComplexityEstimator


def test_color_analyzer_palette_and_temperature():
    warm_img = Image.new("RGB", (60, 60), color=(230, 80, 30))
    palette = ColorAnalyzer.extract_palette(warm_img, num_colors=3)
    assert len(palette) >= 1
    assert palette[0].startswith("#")
    assert ColorAnalyzer.classify_temperature(warm_img) == "Warm"

    cool_img = Image.new("RGB", (60, 60), color=(30, 90, 230))
    assert ColorAnalyzer.classify_temperature(cool_img) == "Cool"

    neutral_img = Image.new("RGB", (60, 60), color=(128, 128, 128))
    assert ColorAnalyzer.classify_temperature(neutral_img) == "Neutral"


def test_composition_classifier_orientations():
    sq = CompositionClassifier.classify(500, 500)
    assert "Square" in sq["orientation"]

    portrait = CompositionClassifier.classify(600, 1000)
    assert "Portrait" in portrait["orientation"]

    landscape = CompositionClassifier.classify(1920, 1080)
    assert "Landscape" in landscape["orientation"]


def test_visual_complexity_estimator():
    flat = Image.new("RGB", (100, 100), color=(200, 200, 200))
    res_flat = VisualComplexityEstimator.estimate(flat)
    assert res_flat["scene_style"] == "Minimalist"

    detailed = Image.new("RGB", (100, 100), color=(0, 0, 0))
    draw = ImageDraw.Draw(detailed)
    for x in range(0, 100, 4):
        draw.line([(x, 0), (x, 99)], fill=(255, 255, 255), width=2)
    for y in range(0, 100, 4):
        draw.line([(0, y), (99, y)], fill=(255, 255, 255), width=2)
    res_det = VisualComplexityEstimator.estimate(detailed)
    assert res_det["complexity_score"] > res_flat["complexity_score"]
    assert res_det["scene_style"] == "Intricate / Detailed"
