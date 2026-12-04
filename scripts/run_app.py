"""
VisionSpeak Cross-Platform Application Runner
"""

import argparse


def main() -> None:
    parser = argparse.ArgumentParser(description="VisionSpeak AI Runner")
    parser.add_argument("--mode", choices=["server", "cli"], default="server", help="Run mode")
    args = parser.parse_args()
    print(f"VisionSpeak AI Runner: mode={args.mode}")


if __name__ == "__main__":
    main()
