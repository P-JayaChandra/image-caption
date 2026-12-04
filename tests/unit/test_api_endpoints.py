"""
Unit Tests for FastAPI REST Endpoints
"""

from unittest.mock import patch
from fastapi.testclient import TestClient

from visionspeak.api.app import app

client = TestClient(app)


def test_api_health_endpoint(isolated_env):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "model" in data
    assert "device" in data
    assert data["cloud_keys_required"] is False


def test_generate_captions_endpoint(isolated_env, sample_jpeg_bytes, mock_caption_model):
    with patch("visionspeak.api.routes.get_model_manager") as mock_mgr_getter:
        mock_mgr = mock_mgr_getter.return_value
        mock_mgr.get_model.return_value = mock_caption_model

        files = {"image": ("test.jpg", sample_jpeg_bytes, "image/jpeg")}
        data = {"category": "Nature", "tone": "Aesthetic"}

        response = client.post("/api/generate-captions", files=files, data=data)
        assert response.status_code == 200
        res_json = response.json()
        assert res_json["success"] is True
        assert res_json["filename"] == "test.jpg"
        assert len(res_json["captions"]) == 3
        assert res_json["isRealAi"] is True


def test_generate_captions_rejects_corrupted(isolated_env):
    corrupted = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01CORRUPT"
    files = {"image": ("corrupted.jpg", corrupted, "image/jpeg")}
    response = client.post("/api/generate-captions", files=files)
    assert response.status_code == 400
    assert "Corrupted or invalid" in response.json()["detail"]


def test_history_and_export_endpoints(isolated_env, sample_jpeg_bytes, mock_caption_model):
    with patch("visionspeak.api.routes.get_model_manager") as mock_mgr_getter:
        mock_mgr_getter.return_value.get_model.return_value = mock_caption_model
        files = {"image": ("lake.jpg", sample_jpeg_bytes, "image/jpeg")}
        client.post("/api/generate-captions", files=files, data={"category": "Nature", "tone": "Aesthetic"})

    hist_res = client.get("/api/history?page=1&per_page=10")
    assert hist_res.status_code == 200
    assert hist_res.json()["success"] is True
    assert len(hist_res.json()["items"]) == 4

    json_res = client.get("/api/export?format=json")
    assert json_res.status_code == 200
    assert json_res.headers["content-type"].startswith("application/json")

    csv_res = client.get("/api/export?format=csv")
    assert csv_res.status_code == 200
    assert csv_res.headers["content-type"].startswith("text/csv")
