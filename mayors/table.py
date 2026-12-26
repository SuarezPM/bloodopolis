#!/usr/bin/env python3
"""Puts the mayors' table into README.md, measured now by mayors/try.mjs: six lands, thirty years."""
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
who = {m["id"]: m for m in json.loads((ROOT / "out/mayors/index.json").read_text())}


def people(name: str) -> int:
    out = subprocess.run(["node", "mayors/try.mjs", name], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return int(re.search(rf"'{name}'\s*│\s*(\d+)", out)[1])


with ThreadPoolExecutor(4) as ex:
    rank = sorted(zip(ex.map(people, who), who), reverse=True)
rows = [f"| [**{who[i]['name']}**](mayors/{i}): {who[i]['who']} | {who[i]['by']} | {n:,} |" for n, i in rank]
p = ROOT / "README.md"
p.write_text(re.sub(r"(\|---\|---\|---:\|\n).*?<!--MAYORS-->", lambda m: m[1] + "\n".join(rows) + "\n<!--MAYORS-->", p.read_text(), flags=re.S))
print(len(rows), "mayors")
