#!/usr/bin/env python3
"""build/wrap.py ENGINE OUT: a copy of the engine whose functions wrap instead of checking for overflow, which makes it smaller.

The native build keeps the checks. They never stopped a run in the comparisons with the original, and check/wasm.mjs compares the two builds."""
import re
import shutil
import sys
from pathlib import Path

source, out = map(Path, sys.argv[1:])
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(source, out, ignore=shutil.ignore_patterns(".blood", "*_tests.blood"))
for f in out.glob("*.blood"):
    lines = []
    for line in f.read_text().splitlines():
        if re.match(r"(pub )?fn ", line) and not (lines and "overflow" in lines[-1]):
            lines.append("@overflow(wrap)")
        lines.append(line)
    f.write_text("\n".join(lines) + "\n")
