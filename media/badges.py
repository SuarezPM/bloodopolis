#!/usr/bin/env python3
"""The badges: dark at the left, Blood's red at the right, text as outlines. Numbers come from the build (SIZES.md) and the sources.

Needs rsvg-convert and the font Nimbus Sans Narrow. Writes docs/badge-*.svg."""
import re
import subprocess
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RED, DARK = "#dc1f3a", "#1a1210"


def outline(text: str) -> tuple[str, float]:
    """The text as one path at 15.5 points, and its width."""
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="40"><text x="0" y="20.4" font-family="Nimbus Sans Narrow" font-weight="bold" font-size="15.5">{escape(text)}</text></svg>'
    out = subprocess.run(["rsvg-convert", "-f", "svg"], input=svg.encode(), capture_output=True, check=True).stdout.decode()
    parts = re.findall(r'<path [^>]*d="([^"]*)"', out)
    path = re.sub(r"-?\d+\.\d+", lambda m: f"{float(m[0]):.1f}", "".join(parts))
    path = re.sub(r"\s*([MLCZ])\s*", r"\1", path)
    width = max(float(x) for x in re.findall(r"[MLC ](-?[\d.]+) -?[\d.]+", path)) if parts else 0
    assert parts, "no outlines: is the font there?"
    return path, width


def badge(name: str, left: str, right: str):
    (a, wa), (b, wb) = outline(left), outline(right)
    x, w = wa + 22, wa + wb + 44
    (ROOT / f"docs/badge-{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.1f}" height="30" role="img"><title>{escape(left)}: {escape(right)}</title><rect width="{x:.1f}" height="30" fill="{DARK}"/>'
        f'<rect x="{x:.1f}" width="{wb + 22:.1f}" height="30" fill="{RED}"/><rect x="1" y="1" width="{w - 2:.1f}" height="28" fill="none" stroke="{RED}" stroke-width="2"/>'
        f'<path fill="#fff" transform="translate(11 0)" d="{a}"/><path fill="#fff" transform="translate({x + 11:.1f} 0)" d="{b}"/></svg>\n')


if __name__ == "__main__":
    size = int(re.search(r"index\.html` \| \d+ \| (\d+)", (ROOT / "SIZES.md").read_text())[1])
    mayors = len(re.findall(r'": "', (ROOT / "mayors/authors.json").read_text()))
    badge("size", "the whole game", f"{-(-size // 1000)} KB")
    badge("blood", "built with", "Blood 0.0.23")
    badge("oracle", "compared with", "Micropolis 7fc3e6f")
    badge("mayors", "mayors", f"{mayors} AIs, {100 - mayors} free seats")
