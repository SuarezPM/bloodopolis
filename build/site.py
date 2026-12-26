#!/usr/bin/env python3
"""build/site.py FOLDER: the page in two files for Vercel, which packs with Brotli at level 3 only (103,628 bytes for the
one file). The program goes apart, packed by us at level 11, and as it is for who can't read Brotli (build/vercel.json)."""
import re
import subprocess
import sys
from pathlib import Path

ROOT, OUT = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
head, js, tail = re.fullmatch(r'(.*)<script type="module">(.*)</script>(.*)', (ROOT / "out/index.html").read_bytes().decode(), re.S).groups()
(OUT / "packed").mkdir(exist_ok=True)
(OUT / "packed/game.txt").write_bytes(js.encode())
packed = subprocess.run(["brotli", "-q", "11", "-w", "24", "-c"], input=js.encode(), capture_output=True, check=True).stdout
(OUT / "packed/game.br").write_bytes(packed)
(OUT / "index.html").write_bytes((head + '<script type="module" src="game.js"></script>' + tail).encode())
print("page", len((OUT / "index.html").read_bytes()), "program", len(packed))
