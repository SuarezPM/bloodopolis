#!/usr/bin/env python3
"""Writes out/mayors/index.json from the mayors that were built: folder, name, who they are, and the model that wrote them (mayors/authors.json)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
authors = json.loads((ROOT / "mayors/authors.json").read_text())
out = []
for w in sorted((ROOT / "out/mayors").glob("*.wasm")):
    f = ROOT / "mayors" / w.stem
    text = next((t for t in (p.read_text() for p in sorted(f.glob("*.blood")) if p.name != "package.blood") if t.startswith("///")), "")
    if w.stem not in authors:
        continue
    name, _, who = re.sub(r"^///\s*", "", text.split("\n", 1)[0]).partition(":")
    out.append({"id": w.stem, "name": name.strip() or w.stem, "who": who.strip(), "by": authors[w.stem]})
(ROOT / "out/mayors/index.json").write_text(json.dumps(out, ensure_ascii=False))
print(len(out), "mayors")
