"""
Unit Tests for Caption Exporter (JSON, CSV, TXT)
"""

import json
from visionspeak.storage.export import CaptionExporter, ExportFormat

SAMPLE_RECORDS = [
    {
        "id": 1,
        "filename": "test.jpg",
        "style": "Aesthetic",
        "effective_text": "Beautiful morning view ✨",
        "generated_text": "Beautiful morning view ✨",
        "edited_text": None,
        "is_edited": False,
        "hashtags": ["#aesthetic", "#morning"],
        "category": "Nature",
        "tone": "Aesthetic",
        "model_name": "Salesforce/blip-image-captioning-base",
        "device": "cpu",
        "created_at": "2026-10-12T10:00:00Z"
    }
]

def test_export_json():
    json_str = CaptionExporter.to_json(SAMPLE_RECORDS)
    parsed = json.loads(json_str)
    assert len(parsed) == 1
    assert parsed[0]["filename"] == "test.jpg"

def test_export_csv():
    csv_str = CaptionExporter.to_csv(SAMPLE_RECORDS)
    assert "test.jpg" in csv_str
    assert "Beautiful morning view" in csv_str
    assert "filename,style" in csv_str

def test_export_txt():
    txt_str = CaptionExporter.to_txt(SAMPLE_RECORDS)
    assert "VISIONSPEAK — EXPORTED CAPTION ARCHIVE" in txt_str
    assert "test.jpg" in txt_str
    assert "Caption: \"Beautiful morning view ✨\"" in txt_str
