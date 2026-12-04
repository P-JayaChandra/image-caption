"""
Workspace Size Compliance Checker
"""

import os
from pathlib import Path

MAX_MB = 500.0
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".pytest_cache"}


def get_dir_size_mb(root: Path) -> float:
    total_bytes = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in filenames:
            fp = Path(dirpath) / fname
            try:
                total_bytes += fp.stat().st_size
            except OSError:
                pass
    return total_bytes / (1024 * 1024)


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    size_mb = get_dir_size_mb(root)
    print(f"Workspace size (excl. node_modules/.git): {size_mb:.2f} MB")
    assert size_mb < MAX_MB, f"Size {size_mb:.2f} MB exceeds {MAX_MB} MB limit"
    print("PASSED: Workspace size is within budget.")
