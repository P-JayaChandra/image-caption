"""Unit tests for VisionSpeak DeviceManager."""

import sys
from types import SimpleNamespace
import pytest

from visionspeak.device import DeviceManager


def test_device_manager_cpu_resolution(monkeypatch):
    fake_cpu = SimpleNamespace(type="cpu")
    fake_torch = SimpleNamespace(
        device=lambda name: SimpleNamespace(type=name.split(":")[0]),
        cuda=SimpleNamespace(is_available=lambda: False, empty_cache=lambda: None),
        set_num_threads=lambda n: None,
        get_num_threads=lambda: 2,
        __version__="2.0.0-mock",
    )
    monkeypatch.setitem(sys.modules, "torch", fake_torch)

    mgr = DeviceManager(requested_device="cpu", num_threads=2)
    device = mgr.get_device()
    assert device.type == fake_cpu.type
    # Cached device returned on subsequent calls
    assert mgr.get_device() is device


def test_device_manager_auto_falls_back_to_cpu(monkeypatch):
    fake_torch = SimpleNamespace(
        device=lambda name: SimpleNamespace(type=name.split(":")[0]),
        cuda=SimpleNamespace(is_available=lambda: False, empty_cache=lambda: None),
        set_num_threads=lambda n: None,
        get_num_threads=lambda: 4,
        __version__="2.0.0-mock",
    )
    monkeypatch.setitem(sys.modules, "torch", fake_torch)

    mgr = DeviceManager(requested_device="auto", num_threads=0)
    assert mgr.num_threads == 1
    assert mgr.get_device().type == "cpu"


def test_device_manager_cuda_raises_when_unavailable(monkeypatch):
    fake_torch = SimpleNamespace(
        device=lambda name: SimpleNamespace(type=name.split(":")[0]),
        cuda=SimpleNamespace(is_available=lambda: False),
        set_num_threads=lambda n: None,
    )
    monkeypatch.setitem(sys.modules, "torch", fake_torch)

    mgr = DeviceManager(requested_device="cuda")
    with pytest.raises(RuntimeError, match="CUDA device was explicitly requested"):
        mgr.get_device()


def test_device_manager_diagnostics_contains_platform_keys():
    mgr = DeviceManager(requested_device="cpu")
    diag = mgr.get_diagnostics()
    assert "platform" in diag
    assert "python_version" in diag
    assert diag["requested_device"] == "cpu"
    mgr.clear_cache()
