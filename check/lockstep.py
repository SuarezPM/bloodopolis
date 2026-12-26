#!/usr/bin/env python3
"""Runs the port and the original engine side by side and compares the whole state after every step.

    check/lockstep.py --years 20 [--animate] [--seed 42] [--port ./out/bloodopolis] CASE...

A case is CITY[@SCENARIO][+PLAYER]: a file, `new` or `gen:SEED`; a scenario's number; the seed of a scripted player.
For the first step that differs it prints the parts of the state that differ. The original runs in a sandbox without a network."""
import argparse
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import players

HERE = Path(__file__).resolve().parent
REFERENCE = Path(os.environ.get("REFERENCE", HERE.parent / "out/original/reference"))


class Case:
    """CITY[@SCENARIO][+PLAYER]: a file, `new` or `gen:SEED`; a scenario's number; the seed of a player (check/players.py)."""

    def __init__(self, a, name: str):
        self.a, self.name = a, Path(name).name
        name, _, player = name.partition("+")
        name, _, self.scenario = name.partition("@")
        self.city = name
        self.script = None
        if player:
            self.script = Path(a.scripts) / f"{Path(name).name.replace(':', '')}-{player}.txt"
            self.script.write_text(players.script(int(player), int(a.years * 768)))

    def args(self, steps: int) -> list[str]:
        return [str(steps), str(self.a.seed), str(int(self.a.animate))]

    def original(self, steps: int, env: dict) -> list[str]:
        env = {**env, **({"SCENARIO": self.scenario} if self.scenario else {})}
        real = Path(self.city).is_file()
        files = (["--ro-bind", str(Path(self.city).resolve()), "/city.cty"] if real else []) + (["--ro-bind", str(self.script), "/script"] if self.script else [])
        return ["bwrap", "--unshare-all", "--die-with-parent", "--clearenv", "--ro-bind", "/usr", "/usr", "--symlink", "usr/lib", "/lib",
                "--symlink", "usr/lib64", "/lib64", "--dev", "/dev", *files, "--ro-bind", str(REFERENCE), "/reference",
                *(x for k, v in env.items() for x in ("--setenv", k, v)), "--", "/reference", *self.args(steps),
                "/city.cty" if real else self.city, *(["/script"] if self.script else [])]

    def port(self, steps: int, env: dict) -> dict:
        env = {**os.environ, **env, **({"SCENARIO": self.scenario} if self.scenario else {})}
        return {"args": [self.a.port, *self.args(steps), self.city, *([str(self.script)] if self.script else [])], "env": env}

    def dump(self, step: int) -> list[str]:
        env = {"DUMP": str(step)}
        old = subprocess.run(self.original(step + 1, env), capture_output=True, text=True).stdout.splitlines()
        new = subprocess.run(**self.port(step + 1, env), capture_output=True, text=True).stdout.splitlines()
        out = [f"    original: {x:32} port: {y}" for x, y in zip(old, new) if x != y]
        return out[:25] + ([f"    {len(old)} parts and {len(new)} parts"] if len(old) != len(new) else [])

    def compare(self) -> tuple[str, int, list[str]]:
        steps = int(self.a.years * 768)
        p = subprocess.Popen(self.original(steps, {}), stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        q = subprocess.Popen(**self.port(steps, {}), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        n, bad = 0, None
        for x in p.stdout:
            y = q.stdout.readline()
            if x != y:
                bad = x, y or "the port ended: " + q.stderr.read()[-600:]
                break
            n += 1
        p.kill(), q.kill(), p.wait(), q.wait()
        if bad:
            step = int(bad[0].split()[0])
            return self.name, n, [f"  first difference: original {bad[0].strip()} | port {bad[1].strip()}", *self.dump(step)]
        return self.name, n, [] if n > steps else [f"  only {n} lines of the original"]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("city", nargs="+")
    ap.add_argument("--years", type=float, default=1)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--animate", action="store_true")
    ap.add_argument("--port", default=str(HERE.parent / "out/bloodopolis"))
    ap.add_argument("--workers", type=int, default=6)
    a = ap.parse_args()
    wrong = states = 0
    with tempfile.TemporaryDirectory() as a.scripts, ThreadPoolExecutor(a.workers) as ex:
        for name, n, lines in ex.map(lambda c: Case(a, c).compare(), a.city):
            states += n
            wrong += bool(lines)
            if lines and wrong <= 5:
                print(f"{name}: DIFFERENT, {n} states equal", *lines, sep="\n")
    print(f"{len(a.city) - wrong} of {len(a.city)} cities equal, {states} states compared")
    return wrong > 0


if __name__ == "__main__":
    sys.exit(main())
