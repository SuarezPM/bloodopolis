#!/usr/bin/env python3
"""Where each field of City and Sprite lies: prints a JavaScript module. The struct is @repr(C) with parts of 1, 2 and 4 bytes."""
import json
import re
from pathlib import Path

SIZE = {"u8": 1, "bool": 1, "u16": 2, "i16": 2, "i32": 4, "u32": 4, "f32": 4}


def layout(text: str, name: str, sizes: dict) -> tuple[dict, int]:
    body = text[text.index(f"pub struct {name} {{"):]
    body = body[:body.index("\n}")]
    at, out = 0, {}
    for field, kind in re.findall(r"^    pub (\w+): (\[\w+; \d+\]|\w+)", body, re.M):
        m = re.match(r"\[(\w+); (\d+)\]", kind)
        base, count = (m[1], int(m[2])) if m else (kind, 1)
        align = min(sizes[base], 4)
        assert at % align == 0, f"padding before {name}.{field}: the comparison of raw memory needs a struct without holes"
        out[field] = [at, base, count]
        at += sizes[base] * count
    assert at % 4 == 0
    return out, at


def both() -> tuple[dict, dict, int]:
    text = (Path(__file__).parent.parent / "engine/city.blood").read_text()
    sprite, n = layout(text, "Sprite", SIZE)
    city, size = layout(text, "City", {**SIZE, "Sprite": n})
    return city, sprite, size


if __name__ == "__main__":
    city, sprite, size = both()
    print("// made by build/layout.py")
    print(f"export const SIZE = {size}, SPRITE = {json.dumps({k: v[0] for k, v in sprite.items()})}, SPRITE_SIZE = {sprite['flag'][0] + 4};")
    print(f"export const AT = {json.dumps({k: v[0] for k, v in city.items()})};")
