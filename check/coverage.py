#!/usr/bin/env python3
"""Plants one fault after another in a copy of the port and tells which the comparison notices.   check/coverage.py [N]"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOOD = Path(shutil.which(os.environ.get("BLOOD", "blood")))
CITIES = ROOT / "out/original/core/content/micropolis/cities"
CASES = [f"gen:{i}+{i}" for i in range(1, 7)] + [f"{f}+{i}" for i, f in enumerate(sorted(CITIES.glob("*.cty")), 101)]
SKIP = {"main.blood", "state.blood", "web.blood", "package.blood", "tiles.blood", "city.blood"}


def faults() -> list[tuple[str, int, str, str]]:
    """Every number, comparison and sign of the code, changed by a little; one per place."""
    out = []
    for f in sorted((ROOT / "engine").glob("*.blood")):
        if f.name in SKIP:
            continue
        for i, line in enumerate(f.read_text().splitlines()):
            if line.strip().startswith(("//", "namespace", "pub const", "@")) or "c.tell(" in line or "message" in line:
                continue
            for m in re.finditer(r"(?<![\w.#x])\d+(?![\w.x])| [<>]=? | [+-] ", line):
                a = m[0]
                b = str(int(a) + 1) if a.strip().isdigit() else {" < ": " <= ", " <= ": " < ", " > ": " >= ", " >= ": " > ", " + ": " - ", " - ": " + "}[a]
                out.append((f.name, i, line, line[:m.start()] + b + line[m.end():]))
    return out


def attempt(job) -> tuple[str, str]:
    file, i, old, new = job
    with tempfile.TemporaryDirectory() as d:
        shutil.copytree(ROOT / "engine", f"{d}/e", ignore=shutil.ignore_patterns(".blood"))
        p = Path(d, "e", file)
        lines = p.read_text().splitlines()
        lines[i] = new
        p.write_text("\n".join(lines) + "\n")
        b = subprocess.run([BLOOD.resolve(), "build", "-o", f"{d}/port"], cwd=f"{d}/e", capture_output=True, text=True)
        what = f"{file}:{i + 1}: {new.strip()[:110]}"
        if b.returncode:
            return "refused", what
        r = subprocess.run([sys.executable, ROOT / "check/lockstep.py", "--port", f"{d}/port", "--animate", "--years", "5", "--workers", "2", *CASES], capture_output=True, text=True)
        return ("unnoticed" if r.returncode == 0 else "noticed"), what


if __name__ == "__main__":
    import random
    every = faults()
    jobs = random.Random(1).sample(every, int(sys.argv[1]) if len(sys.argv) > 1 else 60)
    count = {}
    with ThreadPoolExecutor(4) as ex:
        for verdict, what in ex.map(attempt, jobs):
            count[verdict] = count.get(verdict, 0) + 1
            if verdict == "unnoticed":
                print(verdict, what, flush=True)
    print(f"{len(every)} possible faults, {len(jobs)} tried: {count}")
