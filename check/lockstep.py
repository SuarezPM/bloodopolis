#!/usr/bin/env python3
"""Runs the port and the original engine side by side and compares the whole state after every step.

    check/lockstep.py --years 20 [--animate] [--seed 42] [--port ./out/bloodcity] CITY...

For the first step that differs it prints the parts of the state that differ. The original runs in a sandbox without a network."""
import argparse
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
REFERENCE = Path(os.environ.get("REFERENCE", HERE.parent.parent / "labdata/micropolis/reference"))


def reference(args: list[str], city: str, env: dict) -> list[str]:
    c = [] if city == "new" else ["--ro-bind", city, "/city.cty"]
    return ["bwrap", "--unshare-all", "--die-with-parent", "--clearenv", "--ro-bind", "/usr", "/usr", "--symlink", "usr/lib", "/lib",
            "--symlink", "usr/lib64", "/lib64", "--dev", "/dev", *c, "--ro-bind", str(REFERENCE), "/reference",
            *(x for k, v in env.items() for x in ("--setenv", k, v)), "--", "/reference", *args, "new" if city == "new" else "/city.cty"]


def dump(a, city: str, step: int) -> list[str]:
    args, env = [str(step + 1), str(a.seed), str(int(a.animate))], {"DUMP": str(step)}
    old = subprocess.run(reference(args, city, env), capture_output=True, text=True).stdout.splitlines()
    new = subprocess.run([a.port, *args, city], capture_output=True, text=True, env={**os.environ, **env}).stdout.splitlines()
    out = [f"    original: {x:32} port: {y}" for x, y in zip(old, new) if x != y]
    return out[:25] + ([f"    {len(old)} parts and {len(new)} parts"] if len(old) != len(new) else [])


def compare(a, city: str) -> tuple[str, int, list[str]]:
    steps = int(a.years * 768)
    args = [str(steps), str(a.seed), str(int(a.animate))]
    p = subprocess.Popen(reference(args, city, {}), stdout=subprocess.PIPE, text=True)
    q = subprocess.Popen([a.port, *args, city], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    n, bad = 0, None
    for x in p.stdout:
        y = q.stdout.readline()
        if x != y:
            bad = (int(x.split()[0]), "" if y else "the port ended: " + q.stderr.read()[-600:])
            break
        n += 1
    p.kill(), q.kill(), p.wait(), q.wait()
    if bad:
        return city, n, [f"  first difference after step {bad[0]} {bad[1]}", *dump(a, city, bad[0])]
    return city, n, [] if n == steps + 1 else [f"  only {n} lines of the original"]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("city", nargs="+")
    ap.add_argument("--years", type=float, default=1)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--animate", action="store_true")
    ap.add_argument("--port", default=str(HERE.parent / "out/bloodcity"))
    ap.add_argument("--workers", type=int, default=6)
    a = ap.parse_args()
    wrong = states = 0
    with ThreadPoolExecutor(a.workers) as ex:
        for city, n, lines in ex.map(lambda c: compare(a, c), a.city):
            states += n
            wrong += bool(lines)
            print(f"{Path(city).name}: " + ("equal" if not lines else "DIFFERENT") + f", {n} states equal", *lines, sep="\n" if lines else "")
    print(f"{len(a.city) - wrong} of {len(a.city)} cities equal, {states} states compared")
    return wrong > 0


if __name__ == "__main__":
    sys.exit(main())
