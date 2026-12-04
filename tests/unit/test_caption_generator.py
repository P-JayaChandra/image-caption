"""
Unit Tests for Multi-Style Caption Generator
"""

from PIL import Image
from visionspeak.generation.caption_generator import CaptionGenerator

def test_generate_all_styles(mock_caption_model):
    generator = CaptionGenerator(mock_caption_model)
    test_img = Image.new("RGB", (100, 100), color=(80, 120, 160))

    output = generator.generate_all_styles(test_img, category="Nature", tone="Aesthetic")

    assert output.isRealAi is True
    assert "detected:" in output.description.lower()
    assert len(output.tags) > 0
    assert len(output.captions) == 3

    # Check 3 distinct styles
    styles = [c["style"] for c in output.captions]
    assert "Aesthetic" in styles
    assert "Emotional" in styles
    assert "Creative / Trending" in styles

    # Check hashtags
    for c in output.captions:
        assert len(c["hashtags"]) >= 3
        assert all(h.startswith("#") for h in c["hashtags"])

    # Check alt-text
    assert output.alt_text.startswith("Photo capturing")
