"""
Unit Tests for Social Platform Adapters and Multilingual Dictionaries
"""

from visionspeak.engines.templates import PlatformTemplateManager
from visionspeak.engines.twitter_adapter import TwitterThreadAdapter
from visionspeak.engines.linkedin_adapter import LinkedInAdapter
from visionspeak.engines.pinterest_adapter import PinterestAdapter
from visionspeak.engines.tiktok_adapter import TikTokAdapter
from visionspeak.engines.multilingual import MultilingualCaptionAdapter
import visionspeak.engines.i18n_spanish  # noqa: F401
import visionspeak.engines.i18n_french  # noqa: F401
import visionspeak.engines.i18n_german  # noqa: F401
import visionspeak.engines.i18n_hindi_japanese  # noqa: F401


def test_platform_template_manager():
    ig = PlatformTemplateManager.format_instagram("Quiet morning", ["#coffee", "#calm"])
    assert "Double tap" in ig and "#coffee" in ig

    tw = PlatformTemplateManager.format_twitter("A" * 300, ["#long"])
    assert len(tw) <= 280

    li = PlatformTemplateManager.format_linkedin("Focus", ["Clarity", "Design"], ["#UX"])
    assert "Key Perspectives:" in li and "Clarity" in li

    tt = PlatformTemplateManager.format_tiktok("Sunset frame", ["#nature"])
    assert "#fyp" in tt


def test_social_adapters():
    long_text = " ".join(["horizon"] * 60)
    thread = TwitterThreadAdapter.split_into_thread(long_text, hashtags=["#travel"])
    assert len(thread) >= 2
    assert thread[-1].endswith(f"({len(thread)}/{len(thread)})")

    li_post = LinkedInAdapter.format("Architecture", "Built offline.", takeaways=["Zero keys"], hashtags=["AI"])
    assert "Zero keys" in li_post and "#AI" in li_post

    pin = PinterestAdapter.format_pin("  Minimal Desk  ", "Clean workspace setup", ["desk", "minimal"])
    assert pin["pin_title"] == "Minimal Desk"
    assert "desk | minimal" in pin["pin_description"]

    tt_post = TikTokAdapter.format_post("Morning mist")
    assert "cover_hook" in tt_post and "#visuals" in tt_post["caption"]


def test_multilingual_translations():
    phrase = "Chasing quiet moments in full color"
    assert MultilingualCaptionAdapter.translate(phrase, "es") != phrase
    assert MultilingualCaptionAdapter.translate(phrase, "fr") != phrase
    assert MultilingualCaptionAdapter.translate(phrase, "de") != phrase
    assert MultilingualCaptionAdapter.translate("Untranslated phrase", "es") == "Untranslated phrase"
