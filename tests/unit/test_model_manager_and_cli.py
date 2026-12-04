"""
Unit Tests for ModelManager Lifecycle and CLI Subcommands
"""

import sys
import json
from unittest.mock import patch, MagicMock

from visionspeak.models.manager import ModelManager
from visionspeak.models.base import ModelStatus, CaptionResult
from visionspeak import cli


def test_model_manager_lifecycle_and_warmup(isolated_env):
    fake_model = MagicMock()
    fake_model.is_loaded.return_value = True
    fake_model.status.return_value = ModelStatus(
        model_name="Salesforce/blip-image-captioning-base",
        is_loaded=True,
        device="cpu",
        cached_locally=True,
        cache_dir=str(isolated_env.cache_dir),
    )
    fake_model.generate.return_value = CaptionResult(
        caption="warmup",
        style="general",
        generation_time_ms=1.0,
        model_name="Salesforce/blip-image-captioning-base",
        device="cpu",
    )

    with patch("visionspeak.models.manager.BlipCaptionModel", return_value=fake_model):
        mgr = ModelManager()
        m1 = mgr.get_model(auto_load=True)
        m2 = mgr.get_model(auto_load=True)
        assert m1 is m2
        fake_model.load.assert_called_once()

        mgr.warmup()
        fake_model.generate.assert_called_once()

        status = mgr.get_status()
        assert status["model"]["is_loaded"] is True

        mgr.unload_model()
        fake_model.unload.assert_called_once()


def test_cli_health_command(capsys, monkeypatch):
    fake_mgr = MagicMock()
    fake_mgr.get_status.return_value = {"model": {"is_loaded": False}, "device": {"active_device": "cpu"}}
    monkeypatch.setattr(sys, "argv", ["visionspeak", "health"])
    with patch("visionspeak.models.manager.get_model_manager", return_value=fake_mgr):
        cli.main()
    captured = capsys.readouterr()
    parsed = json.loads(captured.out)
    assert parsed["device"]["active_device"] == "cpu"
