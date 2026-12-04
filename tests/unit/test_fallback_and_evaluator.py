"""
Unit Tests for Fallback Caption Engine, Evaluator, Hashtags, and Tones
"""

from visionspeak.engines.fallback import FallbackCaptionEngine
from visionspeak.engines.evaluator import CaptionEvaluator
from visionspeak.engines.hashtags import HashtagOptimizer
from visionspeak.engines.tones import TONES, get_tone_phrases


def test_fallback_caption_engine(sample_rgb_image):
    result = FallbackCaptionEngine.generate(
        sample_rgb_image,
        filename="sunset.jpg",
        category="Nature",
        tone="Aesthetic",
    )
    assert result["mode"] == "deterministic_fallback"
    assert len(result["captions"]) == 3
    assert len(result["dhash"]) == 16
    assert len(result["dominant_colors"]) >= 1
    assert "orientation" in result["composition"]


def test_caption_evaluator_limits_and_score():
    res = CaptionEvaluator.evaluate(
        "Golden evening light drifting across quiet mountain ridges before nightfall.",
        hashtags=["#Nature", "#Sunset", "#Explore"],
    )
    assert res["engagement_score"] == 100
    assert res["fits_x_limit"] is True
    assert res["fits_instagram_limit"] is True


def test_hashtag_optimizer_and_tones():
    tags = HashtagOptimizer.generate_tags("Nature!", "Warm Sunset", custom_keywords=["Road Trip", "!!!"])
    assert "#Nature" in tags
    assert "#WarmSunset" in tags
    assert "#RoadTrip" in tags
    assert len(tags) <= 10

    assert len(TONES) == 12
    assert len(get_tone_phrases("Cozy")) >= 2
    assert get_tone_phrases("NonExistentTone") == TONES["Aesthetic"]
