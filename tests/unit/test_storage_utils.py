"""
Unit Tests for Database Backup, Migrations, Query Builder, and Markdown Exporter
"""

import sqlite3
from visionspeak.storage.backup import DatabaseBackup
from visionspeak.storage.migrations import MigrationEngine
from visionspeak.storage.queries import QueryBuilder
from visionspeak.storage.export_markdown import MarkdownExporter


def test_database_backup_and_vacuum(tmp_path):
    src_db = tmp_path / "src.db"
    dst_db = tmp_path / "backups" / "copy.db"

    with sqlite3.connect(src_db) as conn:
        conn.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT)")
        conn.execute("INSERT INTO items (name) VALUES ('sunset')")
        conn.commit()

    DatabaseBackup.backup(str(src_db), str(dst_db))
    assert dst_db.exists()

    with sqlite3.connect(dst_db) as conn:
        rows = conn.execute("SELECT name FROM items").fetchall()
    assert rows == [("sunset",)]

    DatabaseBackup.vacuum(str(dst_db))


def test_migration_engine_idempotent(tmp_path):
    db_path = tmp_path / "mig.db"
    engine = MigrationEngine(str(db_path))
    engine.run_migrations()
    engine.run_migrations()

    with sqlite3.connect(db_path) as conn:
        versions = conn.execute("SELECT version FROM schema_migrations").fetchall()
    assert versions == [(1,)]


def test_query_builder_and_markdown_exporter():
    sql, params = QueryBuilder.build(style="Aesthetic", search="lake", limit=20, offset=5)
    assert "style = ?" in sql
    assert "LIKE ?" in sql
    assert params == ("Aesthetic", "%lake%", "%lake%", 20, 5)

    md = MarkdownExporter.export([
        {"image_name": "lake.jpg", "style": "Aesthetic", "caption_text": "Still water", "hashtags": ["#lake"]}
    ])
    assert "## 1. lake.jpg" in md
    assert "> Still water" in md
    assert "`#lake`" in md
