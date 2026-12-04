"""
VisionSpeak Offline Inference & Fallback Benchmark Script
"""

import argparse
import statistics
import sys
import time
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from visionspeak.engines.fallback import FallbackCaptionEngine


def run_benchmark(iterations: int = 10) -> None:
    img = Image.new("RGB", (256, 256), color=(90, 140, 200))
    latencies_ms = []
    for _ in range(iterations):
        t0 = time.perf_counter()
        FallbackCaptionEngine.generate(img, filename="bench.jpg", category="Nature", tone="Aesthetic")
        latencies_ms.append((time.perf_counter() - t0) * 1000.0)

    p50 = statistics.median(latencies_ms)
    mean = statistics.mean(latencies_ms)
    print(f"Iterations: {iterations} | Mean: {mean:.2f} ms | p50: {p50:.2f} ms")


def main() -> None:
    parser = argparse.ArgumentParser(description="VisionSpeak Benchmark")
    parser.add_argument("--iterations", type=int, default=10)
    parser.add_argument("--mock", action="store_true", help="Run deterministic offline heuristic benchmark")
    args = parser.parse_args()
    run_benchmark(iterations=args.iterations)


if __name__ == "__main__":
    main()
