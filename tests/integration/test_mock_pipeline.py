"""
End-to-End Offline Integration Test (Validation -> Preprocessing -> Mock Model -> DB -> Export)
"""

import json
from visionspeak.processing.image_validator import ImageValidator
from visionspeak.processing.preprocessor import ImagePreprocessor
from visionspeak.generation.caption_generator import CaptionGenerator
from visionspeak.storage.repository import CaptionRepository
from visionspeak.storage.export import CaptionExporter


def test_end_to_end_mock_pipeline(isolated_env, sample_png_bytes, mock_caption_model):
    validator = ImageValidator()
    pil_img, meta = validator.validate(sample_png_bytes)
    assert meta.has_alpha is True

    rgb_img = ImagePreprocessor.preprocess_for_model(pil_img)
    assert rgb_img.mode == "RGB"

    generator = CaptionGenerator(model=mock_caption_model)
    output = generator.generate_all_styles(rgb_img, category="Nature", tone="Aesthetic")
    assert len(output.captions) == 3

    repo = CaptionRepository()
    repo.save_generation(
        image_meta=meta,
        filename="pipeline_test.png",
        output=output,
        category="Nature",
        tone="Aesthetic",
    )

    records, total = repo.get_history(page=1, per_page=10)
    assert total == 4

    exported = json.loads(CaptionExporter.to_json(records))
    assert len(exported) == 4
    assert all(r["filename"] == "pipeline_test.png" for r in exported)
