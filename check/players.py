"""Scripted players: the same seed gives the same script. A line is: step, action, five arguments (engine/main.blood, `act`).

Half of the players build a city that can live (power, roads, rails, zones, services); all of them also do whatever comes to mind."""
import random

RES, COM, IND, FIRE, POLICE, QUERY, WIRE, DOZER, RAIL, ROAD, STADIUM, PARK, SEAPORT, COAL, NUCLEAR, AIRPORT = range(16)


def script(seed: int, steps: int) -> str:
    r = random.Random(seed)
    out = []

    def do(step, op, *a):
        out.append((step, op, *a, *[0] * (5 - len(a))))
    x, y = lambda: r.randint(-2, 121), lambda: r.randint(-2, 101)
    if r.random() < .5:
        do(0, 4, r.randint(0, 2))
    if r.random() < .8:
        do(0, 3, r.choice([1000, 50000, 500000, 2000000]))
    if r.random() < .4:
        do(0, 9, 0)
    t = 0
    if seed % 2:
        for _ in range(r.randint(1, 4)):
            cx, cy = r.randint(15, 100), r.randint(15, 80)
            do(t, 0, r.choice([COAL, COAL, NUCLEAR]), cx - 8, cy)
            do(t, 1, WIRE, cx - 6, cy, cx - 2, cy)
            for i in range(r.randint(2, 6)):
                yy = cy + i * 7
                do(t, 1, r.choice([ROAD, ROAD, ROAD, RAIL]), cx - 2, yy, cx + 22, yy)
                do(t, 1, WIRE, cx - 2, yy - 2, cx - 2, yy + 5)
                for j in range(8):
                    for side in (-2, 2):
                        do(t, 0, r.choice([RES, RES, RES, COM, IND, IND, FIRE, POLICE] if r.random() < .9 else [PARK, STADIUM]), cx + j * 3, yy + side)
                t += r.randint(0, 40)
            do(t, 1, ROAD, cx - 3, cy, cx - 3, cy + 40)
            do(t, 0, r.choice([SEAPORT, AIRPORT, STADIUM]), cx + 26, cy + 5)
    while t < steps:
        t += r.choice([1, 3, 10, 40, 160])
        k = r.random()
        if k < .45:
            do(t, 0, r.randint(0, 19), x(), y())
        elif k < .7:
            a, b = r.randint(0, 119), r.randint(0, 99)
            do(t, 1, r.choice([WIRE, DOZER, RAIL, ROAD, ROAD, PARK, RES, 17, 18, 19]), a, b, max(0, min(119, a + r.randint(-15, 15))), r.choice([b, max(0, min(99, b + r.randint(-15, 15)))]))
        elif k < .76:
            do(t, 2, r.randint(0, 20))
        elif k < .84:
            do(t, 5, r.randint(0, 2), r.choice([0, 10, 25, 50, 75, 90, 100]))
        elif k < .9:
            do(t, 6, r.randint(0, 6))
        elif k < .92:
            do(t, 7, r.choice([1, 2, 3, 3, 3]))
        elif k < .94:
            do(t, 8, r.randint(0, 1))
        elif k < .95:
            do(t, 9, r.randint(0, 1))
        elif k < .96:
            do(t, 10, r.randint(0, 1))
        elif k < .97:
            do(t, 11)
        elif k < .99:
            do(t, 3, r.choice([0, 3, 100, 20000, 300000]))
        else:
            do(t, 4, r.randint(0, 2))
    return "".join(" ".join(map(str, l)) + "\n" for l in out)
