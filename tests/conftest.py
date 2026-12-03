"""
Shared Pytest Fixtures for VisionSpeak QA Suite
==============================================
Provides deterministic synthetic images, isolated temporary SQLite databases,
and a mock vision caption model so tests run 100% offline with zero weights.
"""

import io
from pathlib import Path
from typing import Optional
import pytest
from PIL import Image, ImageDraw

from visionspeak.models.base import BaseCaptionModel, CaptionResult, ModelStatus
import visionspeak.config as cfg_mod
import visionspeak.storage.database as db_mod


class MockCaptionModel(BaseCaptionModel):
    """Deterministic offline mock model implementing BaseCaptionModel."""

    def __init__(self, model_name: str = "mock/blip-local", device: str = "cpu"):
        self.model_name = model_name
        self.device = device
        self._loaded = True

    def load(self) -> None:
        self._loaded = True

    def unload(self) -> None:
        self._loaded = False

    def is_loaded(self) -> bool:
        return self._loaded

    def generate(
        self,
        image: Image.Image,
        prompt: Optional[str] = None,
        max_new_tokens: int = 50,
        min_new_tokens: int = 8,
        num_beams: int = 3,
        temperature: float = 0.7,
        top_p: float = 0.9,
        repetition_penalty: float = 1.2,
        do_sample: bool = False,
        style: str = "general",
    ) -> CaptionResult:
        return CaptionResult(
            caption=f"a sunlit mountain lake framed by pine trees in {style} light",
            style=style,
            generation_time_ms=4.2,
            model_name=self.model_name,
            device=self.device,
            num_tokens=11,
            prompt=prompt,
        )

    def status(self) -> ModelStatus:
        return ModelStatus(
            model_name=self.model_name,
            is_loaded=self._loaded,
            device=self.device,
            cached_locally=True,
            cache_dir="/tmp/mock-cache",
        )


def make_image_bytes(
    fmt: str = "JPEG",
    size: tuple[int, int] = (128, 128),
    mode: str = "RGB",
    color: tuple[int, ...] = (64, 140, 210),
) -> bytes:
    """Create valid encoded image bytes for tests."""
    img = Image.new(mode, size, color)
    draw = ImageDraw.Draw(img)
    draw.rectangle([16, 16, size[0] - 16, size[1] - 16], outline=(240, 200, 90), width=4)
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()


@pytest.fixture
def sample_rgb_image() -> Image.Image:
    """Provide a deterministic RGB PIL image with geometric shapes."""
    img = Image.new("RGB", (256, 192), (35, 110, 185))
    draw = ImageDraw.Draw(img)
    draw.ellipse([48, 32, 208, 160], fill=(245, 175, 65))
    return img


@pytest.fixture
def sample_jpeg_bytes() -> bytes:
    """Provide valid JPEG image bytes."""
    return make_image_bytes("JPEG")


@pytest.fixture
def sample_png_bytes() -> bytes:
    """Provide valid PNG image bytes with alpha channel."""
    return make_image_bytes("PNG", mode="RGBA", color=(80, 160, 220, 200))


@pytest.fixture
def mock_caption_model() -> MockCaptionModel:
    """Provide a deterministic mock caption model instance."""
    return MockCaptionModel()


@pytest.fixture
def isolated_env(tmp_path: Path, monkeypatch):
    """Isolate VisionSpeak config and SQLite database into a temporary directory."""
    cfg_mod._config_instance = None
    if db_mod._engine is not None:
        db_mod._engine.dispose()
    db_mod._engine = None
    db_mod._SessionFactory = None

    monkeypatch.setenv("VISION_SPEAK_CACHE_DIR", str(tmp_path / "cache"))
    config = cfg_mod.get_config()
    config.data_dir = tmp_path / "data"
    config.temp_dir = tmp_path / "temp"
    config.ensure_directories()
    db_mod.init_db()

    yield config

    if db_mod._engine is not None:
        db_mod._engine.dispose()
    db_mod._engine = None
    db_mod._SessionFactory = None
    cfg_mod._config_instance = None
