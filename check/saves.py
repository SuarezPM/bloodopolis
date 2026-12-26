#!/usr/bin/env python3
"""Compares the file that the port saves with the one that the original saves, byte by byte.   check/saves.py [CASE...]  (a case as in lockstep.py)

Without cases: the 32 city files and 6 new lands with a player, and the 8 scenarios, each after three lengths of time."""
import argparse
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import lockstep

ROOT = Path(__file__).resolve().parent.parent
CITIES = ROOT / "out/original/core/content/micropolis/cities"
SIZE, MISC = 27120, 2880
SCENARIOS = "dullsville san_francisco hamburg bern tokyo detroit boston rio_de_janeiro".split()
OURS = {54, 55}  # "auto goto" and "sound": settings of the original's window, not of the city; the port always writes 1


def place(i: int) -> str:
    return f"history {i // 480} at {i % 480 // 2}" if i < MISC else f"number {(i - MISC) // 2}" if i < MISC + 240 else f"map cell {(i - MISC - 240) // 2}"


def compare(job) -> tuple[str, list[str]]:
    name, years, scripts, port = job
    steps = int(years * 768)
    c = lockstep.Case(argparse.Namespace(years=years, seed=42, animate=True, port=port, scripts=scripts), name)
    cmd = c.original(steps, {"SAVE": "1"})
    old = subprocess.run([*cmd[:1], "--tmpfs", "/tmp", *cmd[1:]], capture_output=True).stdout
    at = old.rindex(b"\n%d " % (steps - 1)) + 1
    old = old[old.index(b"\n", at) + 1:][:SIZE]
    with tempfile.NamedTemporaryFile() as f:
        subprocess.run(**c.port(steps, {"SAVE": f.name}), capture_output=True, check=True)
        new = Path(f.name).read_bytes()
    assert len(old) == len(new) == SIZE, (len(old), len(new))
    bad = sorted({i // 2 for i in range(SIZE) if old[i] != new[i]} - {MISC // 2 + k for k in OURS})
    show = lambda b, i: int.from_bytes(b[i * 2:i * 2 + 2], "big", signed=True)
    return f"{c.name} after {years} years", [f"{place(i * 2)}: original {show(old, i)}, port {show(new, i)}" for i in bad]


if __name__ == "__main__":
    names = sys.argv[1:] or [f"gen:{i}+{i}" for i in range(1, 7)] + [f"{f}+{i}" for i, f in enumerate(sorted(CITIES.glob("*.cty")), 101)] + [f"{CITIES}/scenario_{s}.cty@{i}+{i + 300}" for i, s in enumerate(SCENARIOS, 1)]
    wrong = total = 0
    with tempfile.TemporaryDirectory() as d, ThreadPoolExecutor(os.cpu_count() // 2) as ex:
        jobs = []
        for y in (.3, 2, 11):  # each length writes scripts of its own
            os.mkdir(f"{d}/{y}")
            jobs += [(n, y, f"{d}/{y}", str(ROOT / "out/bloodopolis")) for n in names]
        for name, lines in ex.map(compare, jobs):
            total += 1
            wrong += bool(lines)
            if lines and wrong <= 6:
                print(f"{name}: DIFFERENT", *["  " + x for x in lines[:8]], f"  {len(lines)} numbers in all", sep="\n")
    print(f"{total - wrong} of {total} saved files equal")
    sys.exit(wrong > 0)
