"""Unit tests for VisionSpeak singleton configuration."""

from pathlib import Path
import visionspeak.config as cfg_mod
from visionspeak.config import VisionSpeakConfig, get_config


def test_config_singleton_identity(isolated_env):
    c1 = get_config()
    c2 = get_config()
    assert c1 is c2
    assert isinstance(c1, VisionSpeakConfig)


def test_config_env_overrides(tmp_path: Path, monkeypatch):
    cfg_mod._config_instance = None
    monkeypatch.setenv("BLIP_MODEL_NAME", "Salesforce/blip-image-captioning-large")
    monkeypatch.setenv("AI_DEVICE", "cpu")
    monkeypatch.setenv("AI_SERVICE_PORT", "8085")
    monkeypatch.setenv("TORCH_NUM_THREADS", "8")
    monkeypatch.setenv("AI_OFFLINE_MODE", "true")
    monkeypatch.setenv("VISION_SPEAK_CACHE_DIR", str(tmp_path / "custom_cache"))

    cfg = get_config()
    assert cfg.model_name == "Salesforce/blip-image-captioning-large"
    assert cfg.device == "cpu"
    assert cfg.port == 8085
    assert cfg.torch_num_threads == 8
    assert cfg.offline_mode is True
    assert cfg.cache_dir == (tmp_path / "custom_cache").resolve()

    cfg_mod._config_instance = None


def test_config_sqlite_url_and_directories(tmp_path: Path):
    cfg = VisionSpeakConfig(
        cache_dir=tmp_path / "c",
        data_dir=tmp_path / "d",
        temp_dir=tmp_path / "t",
        db_filename="test.db",
    )
    cfg.ensure_directories()
    assert cfg.cache_dir.exists()
    assert cfg.data_dir.exists()
    assert cfg.temp_dir.exists()
    assert cfg.sqlite_url.startswith("sqlite:///")
    assert cfg.sqlite_url.endswith("test.db")
