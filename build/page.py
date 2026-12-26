#!/usr/bin/env python3
"""Puts style, program, pictures and engine into one file: out/index.html, and the scenarios beside it."""
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CITIES = Path(os.environ.get("CITIES", ROOT.parent / "labdata/micropolis/core/content/micropolis/cities"))


def text_of(data: bytes) -> str:
    """Bytes as a string literal: every byte is the character of its number; the five that a page can't hold get 256 more."""
    return '"' + "".join(chr(b + 256) if b in (0, 10, 13, 34, 92) else chr(b) for b in data) + '"'


def main():
    page = (ROOT / "web/index.html").read_text()
    js = (ROOT / "web/game.js").read_text()
    layout = re.sub(r"^//.*\n", "", (ROOT / "out/layout.mjs").read_text()).replace("export ", "")
    js = re.sub(r"^import .*\n", "", js, flags=re.M)
    js = layout + re.sub(r"^\s*(//|/\*).*\n", "", js, flags=re.M)
    if shutil.which("bun"):  # smaller; the page works without it too
        (ROOT / "out/game.js").write_text(js)
        js = subprocess.run(["bun", "build", "--minify", str(ROOT / "out/game.js")], capture_output=True, check=True, text=True).stdout
    js = f'const SOURCE={json.dumps(os.environ.get("SOURCE", ""))},ART="{(ROOT / "web/art.txt").read_text()}",WASM={text_of((ROOT / "out/city.wasm").read_bytes())}\n{js}'
    assert "</script" not in js and "<!--" not in js
    css = re.sub(r"\n\s*", "", (ROOT / "web/style.css").read_text())
    page = page.replace("/*CSS*/", css).replace("<script>/*JS*/", '<script type="module">/*JS*/').replace("/*JS*/", js)
    (ROOT / "out/index.html").write_bytes(page.encode())
    (ROOT / "out/cities").mkdir(exist_ok=True)
    for f in CITIES.glob("scenario_*.cty"):
        shutil.copy(f, ROOT / "out/cities" / f.name.removeprefix("scenario_"))


if __name__ == "__main__":
    main()
