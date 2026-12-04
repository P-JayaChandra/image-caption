# VisionSpeak Testing Guide

## Running Tests Locally

### Python Unit & Offline Integration Tests
```bash
pytest tests/unit tests/integration/test_mock_pipeline.py -v
```

### Node.js Gateway & Frontend Service Tests
```bash
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
```

### Suite Coverage
- `tests/unit/test_device.py`: Hardware device resolution and diagnostics.
- `tests/unit/test_config.py`: Singleton configuration and environment overrides.
- `tests/unit/test_image_validator.py`: Format validation, size limits, and decompression bomb checks.
- `tests/unit/test_preprocessor.py`: Channel normalization, resizing, and thumbnails.
- `tests/unit/test_caption_generator.py`: Multi-style caption generation.
- `tests/unit/test_database_and_repository.py`: SQLite persistence and edit tracking.
- `tests/unit/test_exporter.py`: JSON, CSV, and TXT export formatting.
- `tests/unit/test_api_endpoints.py`: FastAPI REST endpoints and error handling.
- `tests/unit/test_vision_analyzers.py`: Color palette, composition, and complexity heuristics.
- `tests/unit/test_hashing_and_duplicates.py`: Perceptual dHash and duplicate indexing.
- `tests/unit/test_fallback_and_evaluator.py`: Fallback caption engine, evaluator, hashtags, and tones.
- `tests/unit/test_social_and_i18n.py`: Platform adapters and multilingual dictionaries.
- `tests/unit/test_storage_utils.py`: SQLite backup, vacuum, migrations, query builder, and Markdown export.
- `tests/unit/test_model_manager_and_cli.py`: ModelManager lifecycle, warmup, and CLI health command.
- `tests/integration/test_mock_pipeline.py`: End-to-end validation, generation, persistence, and export.
- `backend/tests/app.test.js`: Express gateway health, options, and caption upload routes.
- `frontend/tests/services.test.js`: Client-side export formatters and offline cache helpers.
