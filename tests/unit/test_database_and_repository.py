"""
Unit Tests for Database Persistence and Repository Layer
"""

from visionspeak.storage.repository import CaptionRepository
from visionspeak.processing.image_validator import ValidatedImageMetadata
from visionspeak.generation.caption_generator import MultiStyleCaptionOutput


def test_save_retrieve_and_edit_captions(isolated_env):
    repo = CaptionRepository()

    image_meta = ValidatedImageMetadata(
        format="JPEG",
        mime_type="image/jpeg",
        width=800,
        height=600,
        size_bytes=45000,
        mode="RGB",
        has_alpha=False,
    )

    output = MultiStyleCaptionOutput(
        description="A serene lake at sunrise",
        tags=["Lake", "Sunrise", "Nature"],
        captions=[
            {"id": 1, "style": "Aesthetic", "text": "Golden ripples", "hashtags": ["#lake", "#sunrise"]},
            {"id": 2, "style": "Emotional", "text": "A breath of peace", "hashtags": ["#peace", "#nature"]},
            {"id": 3, "style": "Creative / Trending", "text": "Sunrise energy", "hashtags": ["#vibes", "#mood"]},
        ],
        alt_text="A serene lake at sunrise",
        isRealAi=True,
        device="cpu",
        total_latency_ms=120.5,
        model_name="mock/blip-local",
    )

    img_rec = repo.save_generation(
        image_meta=image_meta,
        filename="lake.jpg",
        output=output,
        category="Nature",
        tone="Aesthetic",
    )
    assert img_rec.id is not None

    records, total = repo.get_history(page=1, per_page=10, category="Nature")
    assert total == 4
    assert all(r["filename"] == "lake.jpg" for r in records)

    target_id = records[0]["id"]
    original_text = records[0]["generated_text"]
    updated = repo.update_caption(target_id, "My personally polished caption")
    assert updated is not None
    assert updated["is_edited"] is True
    assert updated["edited_text"] == "My personally polished caption"
    assert updated["generated_text"] == original_text
    assert updated["effective_text"] == "My personally polished caption"
