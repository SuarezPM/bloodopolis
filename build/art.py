#!/usr/bin/env python3
"""Packs the pictures: one letter for each point, tile after tile and column after column, then the sprites frame after frame.

ART is a folder with classic.png and x11-sprite-*.png of MicropolisCore (NOTICE). Needs ImageMagick. Prints the palette and writes web/art.txt."""
import os
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ART = Path(os.environ.get("ART", ROOT.parent / "labdata/micropolis/art"))
TILES = 956  # behind them lie seven more churches; the page shows the one of 1989 for them
SPRITES = [("train", 32, 5), ("chopper", 32, 8), ("plane", 48, 11), ("ship", 48, 8), ("monster", 48, 16), ("tornado", 48, 3), ("explode", 48, 6)]


def pixels(name: str) -> tuple[list[bytes], int]:
    raw = subprocess.run(["magick", str(ART / name), "-depth", "8", "rgba:-"], capture_output=True, check=True).stdout
    width = int(subprocess.run(["magick", "identify", "-format", "%w", str(ART / name)], capture_output=True, check=True).stdout)
    return [raw[i:i + 3] if raw[i + 3] else b"" for i in range(0, len(raw), 4)], width


def main():
    sheet, width = pixels("classic.png")
    parts = [[sheet[(t // 32 * 16 + y) * width + t % 32 * 16 + x] for x in range(16) for y in range(16)] for t in range(TILES)]
    palette = [c for c, _ in Counter(p for t in parts for p in t).most_common()]
    for name, size, frames in SPRITES:
        px, width = pixels(f"x11-sprite-{name}.png")
        assert width == size * frames, name
        parts += [[px[y * width + f * size + x] for x in range(size) for y in range(size)] for f in range(frames)]
    assert len(palette) == 14
    letter = {c: chr(97 + i) for i, c in enumerate(palette)} | {b"": "o"}
    (ROOT / "web/art.txt").write_text("".join(letter[p] for t in parts for p in t))
    print("palette", "".join(c.hex() for c in palette))


if __name__ == "__main__":
    main()
