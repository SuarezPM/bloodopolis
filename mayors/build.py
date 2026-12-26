#!/usr/bin/env python3
"""mayors/build.py NAME...: checks each mayor in mayors/NAME/ and builds out/mayors/NAME.wasm.

A mayor is `govern` in namespace `mayor`, in a package without any capability. It is built together with two packages of ours:
`game`, what it sees and may order, and `gate`, the one function that the page calls, with a budget of steps."""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOOD = Path(shutil.which(os.environ.get("BLOOD", "blood")) or sys.exit("blood 0.0.23 is not in PATH; or set BLOOD")).resolve()
OUT = ROOT / "out/mayors"
STEPS = 20_000_000
GATE = f'''namespace gate

@export("mayor")
@budget(max_steps: {STEPS}, max_heap_allocs: 1000)
pub fn mayor_turn(city: game.City, mut orders: game.Orders, mut notes: [i32]) {{ mayor.govern(city, mut orders, mut notes) }}
'''


def build(name: str) -> tuple[str, str]:
    source = ROOT / "mayors" / name if not Path(name).is_dir() else Path(name)
    name = source.name
    with tempfile.TemporaryDirectory() as d:
        home = Path(d, "home")
        home.mkdir()
        top, d = Path(d), Path(d, "w")
        d.mkdir()
        for p in ("game", "gate", "mayor"):
            (d / p).mkdir()
        (d / "workspace.blood").write_text('Workspace { members: ["game", "mayor", "gate"] }\n')
        (d / "game/package.blood").write_text('Package { name: "game", caps: [] }\n')
        for f in ("city", "tiles", "orders"):
            text = (ROOT / f"engine/{f}.blood").read_text().replace("namespace bloodopolis", "namespace game").replace("@inline\n", "")
            text = re.sub(r"^(pub fn (City\.(cell|tile)|on_map|Orders|at[28]))", r"@inline(never)\n\1", text, flags=re.M)
            (d / f"game/{f}.blood").write_text(re.sub(r"^(fn|const|struct) ", r"pub \1 ", text, flags=re.M))
        # the manifest is ours: a mayor can't ask for more than nothing
        (d / "mayor/package.blood").write_text('Package { name: "mayor", caps: [], deps: [Dep { name: "game", caps: [] }] }\n')
        for f in source.glob("*.blood"):
            if f.name != "package.blood":
                shutil.copy(f, d / "mayor")
        (d / "gate/package.blood").write_text('Package { name: "gate", caps: [], deps: [Dep { name: "game", caps: [] }, Dep { name: "mayor", caps: [] }], ffi: Ffi { symbols: ["mayor"] } }\n')
        (d / "gate/gate.blood").write_text(GATE)
        env = {**os.environ, "BLOOD_CPU": "-mno-simd128", "BLOOD_TOOLCHAIN": "local", "HOME": str(home), "TMPDIR": str(home)}
        wasm = d / "m.wasm"
        # somebody else's source is only touched without a network, and with this one folder to write to
        cage = ["bwrap", "--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc", "--bind", str(top), str(top), "--unshare-net", "--unshare-pid", "--die-with-parent", "--chdir", str(d)]
        r = subprocess.run([*(cage if shutil.which("bwrap") else []), BLOOD, "build", "gate.mayor_turn", "--target", "wasm32-unknown-unknown", "--emit", "cdylib", "--opt", "z", "-o", wasm], cwd=d, env=env, capture_output=True, text=True, timeout=120)
        if r.returncode:
            return name, "REFUSED\n" + (r.stdout + r.stderr)[-2500:]
        OUT.mkdir(parents=True, exist_ok=True)
        r = subprocess.run(["wasm-opt", "-Oz", "--all-features", "--strip-debug", "--strip-producers", wasm, "-o", OUT / f"{name}.wasm"], capture_output=True, text=True)
        return name, f"{(OUT / f'{name}.wasm').stat().st_size} bytes" if not r.returncode else "wasm-opt: " + r.stderr[-500:]


if __name__ == "__main__":
    bad = 0
    with ThreadPoolExecutor(3) as ex:
        for name, said in ex.map(build, sys.argv[1:]):
            bad += not said.endswith("bytes")
            print(f"{name}: {said}")
    sys.exit(bad > 0)
