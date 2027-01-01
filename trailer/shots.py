"""Shot choreography. Every function receives local time in seconds."""

from math import sin, cos, pi
from art import (
    ROOT,
    WHITE,
    GOLD,
    NAVY,
    ICE,
    box,
    rect,
    glow,
    flare,
    sky,
    burst,
    rush,
    title,
    label,
    star,
    dot,
    ring,
    mix,
    ease,
    smooth,
    clamp,
    transform,
    camera,
    bird,
    board,
    cell,
    svg,
    draw,
    trail,
    vignette,
)

GHOST = svg((ROOT / "public/ghost.svg").read_text(), 640)
METAL = [
    (0, "ffffed"),
    (0.34, "fff4ac"),
    (0.53, "ffdf55"),
    (0.56, "ffbd25"),
    (1, "ff8c17"),
]
SILVER = [(0, "ffffff"), (0.5, "ffffff"), (1, "a2ddff")]


def ghost(c, x, y, size, t):
    y += size * 0.056 * sin(t * 9 + x)
    glow(c, x, y, size, "bb52ff", 0.6)
    draw(c, GHOST, x, y, size)


def intro(c, t):
    sky(c, t, True)
    # The only figure on the horizon is the parent.
    z = 1 + 0.25 * t + 0.4 * smooth((t - 1.6) / 0.4)
    transform(c, 960, 680, z)
    glow(c, 0, 20, 325, "ffe197", 0.76)
    box(c, -90, 0, 180, 360, 34, "132345")
    box(c, -90, -8, 180, 45, 19, "ffc042")
    box(c, -90, -8, 180, 30, 18, "fff6c1")
    bird(c, 0, -58 + sin(t * 3) * 4, 166, t * 0.32)
    c.restore()
    vignette(c, 0.92)
    title(c, "ONE LONELY BIRD.", 960, 300, 108 + t * 7, SILVER, 1350)
    rect(c, 0, 0, 1920, 1080, "030817", 1 - smooth(t / 0.65))
    rect(c, 0, 0, 1920, 1080, "030817", smooth((t - 1.82) / 0.18))


def missing(c, t):
    sky(c, t)
    glow(c, 960, 420, 940, "8131dd", 0.55)
    transform(c, 960, 410, 1.08 - t * 0.075)
    for i in range(-2, 3):
        x = i * 322
        y = (
            abs(i) * 25
            + 20 * sin(i + t * 2)
            - 470 * smooth((t - 1.14 + 0.09 * abs(i)) / 0.48)
        )
        ghost(c, x, y - 64, 264, t + i)
        # Each captive is inside a moving bubble.
        glow(c, x, y + 80, 160, "bc7cff", 0.85)
        dot(c, x, y + 80, 102, "170733", 0.65)
        ring(c, x, y + 80, 103, 6, "e2adff", 0.94)
        bird(c, x, y + 80, 167, t, i + 3, angle=0.1 * sin(i * 2 + t * 4))
    c.restore()
    vignette(c)
    title(c, "FIVE MISSING KIDS.", 960, 795, 137 + 5 * t, METAL, 1540, depth=12)
    flare(c, 320 + t * 740, 881, 180, 0.7)


def serious(c, t):
    sky(c, t)
    hit = ease((t - 0.38) / 0.18)
    glow(c, 590, 500, 1180, "f34315", hit * 0.94)
    rush(c, t, 420, 560, hit * 0.9)
    w = 820 + 215 * t + 252 * hit
    # Snap from a worried close-up to a scowl on the hit.
    x = 403 - 95 * hit
    bird(c, x, 578, w, t * 0.4, angle=-0.08 + 0.18 * hit, angry=t > 0.41)
    if t > 0.42:
        flare(c, x + w * 0.24, 578 - w * 0.02, 280, (1 - smooth((t - 0.42) / 0.88)))
    vignette(c, 0.86)
    if t > 0.4:
        transform(
            c, 1370, 535, 1 + 0.28 * (1 - ease((t - 0.4) / 0.22)) + 0.03 * t, -0.055
        )
        title(c, "NO MORE", 0, -169, 126, SILVER, 802, depth=11)
        if t > 0.78:
            title(c, "MISTER", 0, -18, 142, SILVER, 806, depth=11)
        if t > 1.12:
            title(c, "NICE BIRD.", 0, 160, 169, METAL, 850, depth=11)
        c.restore()


def chase(c, t):
    sky(c, t)
    # Start tight, pull back as the bird vaults a wall of ghosts.
    u = clamp(t / 1.53)
    x = 1 + 5.9 * u
    a = clamp((x - 3) / 2)
    jump = sin(pi * a)
    camera(c, x + 0.55, 4 - 0.63 * jump, 440 - 145 * sin(pi * u), -0.13 + 0.2 * u)
    board(c, {(1, 4): "STRT", (3, 4): "JMP1", **{(4, y): "BLCK" for y in range(1, 8)}})
    for y in [2, 3, 4, 5, 6]:
        ghost(c, 4, y, 0.88, t + y)
    trail(c, [(i, 4) for i in (2, 3, 5, 6) if i < x - 0.4])
    bird(
        c,
        x,
        4 - jump * 0.96,
        1.11 + jump * 0.35,
        t,
        angle=-0.12 - 0.26 * cos(pi * a),
        angry=True,
    )
    c.restore()
    rush(c, t, 920, 540, 0.9)
    vignette(c, 0.8)


def yolo(c, t):
    sky(c, t)
    # Level 0010: YOLO bounces the bird into the upper arrow, then to the right.
    path = [
        (1, 4),
        (2, 4),
        (3, 4),
        (4, 4),
        (4, 3),
        (4, 2),
        (4, 3),
        (4, 4),
        (5, 4),
        (6, 4),
    ]
    times = [0, 0.17, 0.34, 0.55, 1.14, 1.4, 1.63, 1.84, 2.21, 2.52]
    i = sum(t >= s for s in times[1:-1])
    u = smooth((t - times[i]) / (times[i + 1] - times[i]))
    x, y = [mix(a, b, u) for a, b in zip(path[i], path[i + 1])]
    hit = max(0, 1 - abs(t - 0.64) * 4, 1 - abs(t - 1.84) * 5)
    z = (
        215
        + 152 * smooth(t / 0.6)
        - 143 * smooth((t - 0.85) / 0.46)
        + 66 * smooth((t - 1.5) / 0.4)
    )
    camera(c, 4 + 0.33 * (x - 4), 4 + 0.67 * (y - 4), z, 0.23 * sin(t * 4.6))
    board(
        c,
        {
            (1, 4): "STRT",
            (4, 4): "YOLO",
            (2, 4): "RGHT",
            (6, 4): "LEFT",
            (4, 6): "UPWD",
            (4, 2): "DOWN",
            (7, 4): "FINI",
        },
        active={(4, 4): hit},
    )
    trail(c, path[2:i])
    # Bank the bird out of the way so the block stays legible.
    bird(
        c,
        x,
        y - 0.54,
        1.08,
        t,
        angle=-0.32 if i in (3, 4) else 0.24 if i in (5, 6) else 0,
        angry=True,
    )
    c.restore()
    vignette(c, 0.91)
    rush(c, t, strength=0.6 * hit)
    if t > 0.49:
        transform(c, 378, 773, 1 + 0.27 * (1 - ease((t - 0.49) / 0.19)), -0.12)
        title(c, "YOLO!", 0, 0, 169, METAL, 570, depth=21)
        c.restore()


def token(c, x, y):
    glow(c, x, y, 0.69, GOLD, 0.9)
    box(c, x - 0.27, y - 0.28, 0.54, 0.56, 0.11, NAVY)
    box(c, x - 0.24, y - 0.26, 0.48, 0.48, 0.09, GOLD)
    label(c, "3", x, y - 0.025, 0.29, NAVY)


def phone(c, t):
    sky(c, t)
    # The Call Me layout, test input 3. Stage an inset of the stack beside it.
    focus = smooth((t - 1.17) / 0.94)
    z = 270 - 134 * focus + 80 * smooth((t - 3.18) / 0.83)
    camera(
        c,
        2.83 + 1.12 * focus,
        2.12 + 1.88 * focus + 1.54 * smooth((t - 3.18) / 0.83),
        z,
        0.04 - 0.09 * focus,
        1250,
        540,
    )
    tx = 1 + 3 * smooth(t / 1.46)
    pulse = clamp((t - 1.5) / 1.45)
    ty = 2 + 4 * smooth(pulse)
    bx = 1 + 2 * smooth(t / 0.96) + 3.6 * smooth((t - 3) / 1.08)
    tiles = {
        (1, 2): "STRT",
        (2, 2): "READ",
        (4, 2): "CALL",
        (5, 2): "UPWD",
        (5, 1): "FINI",
        (1, 6): "STRT",
        (3, 6): "PICK",
        (7, 6): "UPWD",
        (7, 5): "FINI",
        **{(i, 4): "BLCK" for i in range(1, 8)},
    }
    board(
        c,
        tiles,
        active={
            (4, 2): max(0, 1 - abs(t - 1.5) * 3),
            (3, 6): max(0, 1 - abs(t - 2.95) * 3),
        },
    )
    if t > 1.25:
        for i in range(26):
            a = i / 25
            if a < pulse:
                dot(c, 4 - a + 0.66 * sin(pi * a), 2 + 4 * a, 0.065, ICE)
        for i in range(3):
            a = ((t - 1.25) * 1.3 + i / 3) % 1
            ring(c, 4, 2, 0.52 + a * 0.78, 0.042, "9e46ff", (1 - a) * 0.84)
    bird(c, tx, 1.42, 1.03, t, angry=True)
    bird(c, bx, 5.49, 0.86, t, 1)
    if t > 0.57:
        if t < 1.5:
            token(c, tx + 0.59, 1.03)
        elif t < 2.95:
            token(c, 4 - smooth(pulse) + 0.66 * sin(pi * pulse), ty)
        else:
            token(c, bx + 0.4, 5.11)
    c.restore()
    vignette(c)
    # A left-hand title matte grows into a close-up of both phones.
    box(c, -70, 38, 714, 1004, 72, "060e28", 0.96)
    title(c, "ONE", 315, 307, 119, SILVER, 510)
    title(c, "CALL", 315, 478, 170, METAL, 524)
    title(c, "STACK.", 315, 674, 166, SILVER, 514)
    for k, op in enumerate(("READ", "CALL", "PICK")):
        onset = (0.57, 1.5, 2.95)[k]
        glow(c, 155 + 160 * k, 869, 141, GOLD, clamp(1 - abs(t - onset) * 2))
        cell(c, op, 155 + 160 * k, 869, 126, max(0, 1 - abs(t - onset) * 2))


def flock(c, t):
    sky(c, t)
    u = clamp(t / 3.5)
    z = 125 + 110 * (1 - ease(t / 0.7)) + 60 * smooth((t - 2.60) / 0.90)
    wide = smooth(t / 0.66) - smooth((t - 2.43) / 0.6)
    camera(
        c, mix(3.8 + 2.56 * u, 5.5, wide), 3.5, z, -0.11 + 0.18 * u, 960 + 210 * wide
    )
    # A single six-lane board. No start sprites behind the flying cast.
    board(
        c,
        {
            **{(10, y): "FINI" for y in range(1, 7)},
            **{(2, y): "RGHT" for y in range(1, 7)},
            **{(8, y): "JMP1" for y in range(1, 7)},
            **{(9, y): "BLCK" for y in range(1, 7)},
        },
        10,
        6,
    )
    for k, row in enumerate([3, 4, 2, 5, 1, 6]):
        lead = (2.0 - 0.33 * k) * (0.75 + 0.25 * sin(5 * u))
        x = 1.55 + 5.1 * u + lead
        trail(c, [(i, row) for i in range(3, 10) if i < x - 0.45])
        glow(c, x - 0.11, row, 0.88, "ffb446", 0.8)
        bird(
            c,
            x,
            row + 0.06 * sin(9 * t + k),
            1.25 if k == 0 else 0.99,
            t,
            k,
            angle=-0.13,
            angry=k == 0,
        )
    c.restore()
    rush(c, t, 1140, 540, 0.36 + 0.6 * smooth((t - 2.52) / 0.75))
    vignette(c, 0.75)
    for i, word in enumerate(["BRING", "THEM", "HOME."]):
        slide = ease((t - 0.4 - i * 0.23) / 0.24) - smooth((t - 2.36) / 0.36)
        if slide > 0:
            title(
                c,
                word,
                -230 + slide * 480,
                408 + i * 132,
                112,
                METAL if i == 2 else SILVER,
                380,
                depth=10,
            )


def jump(c, t):
    # A hard brake at takeoff, then a continuous push toward the flag.
    sky(c, t)
    launch = 0.5
    u = clamp((t - launch) / 2.56)
    phase = 0.5 * (1 + (2 * u - 1) ** 3) * 0.65 + u * 0.35
    x = 7 + min(t / launch, 1) + 2 * phase
    height = sin(phase * pi)
    y = 3 - height * 1.07
    z = 300 + 220 * smooth(t / 3.2)
    camera(c, x + 0.88 - 0.55 * u, 3 - 0.76 * height, z, -0.11 + 0.14 * u, 933, 545)
    board(
        c,
        {(8, 3): "JMP1", (9, 3): "BLCK", (10, 3): "FINI"},
        10,
        5,
        active={(8, 3): max(0, 1 - abs(t - launch) * 3)},
    )
    glow(c, 10, 3, 1.7, "ffe595", u * 0.73)
    trail(c, [(6, 3), (7, 3)])
    for i in range(1, 11):
        p = phase - i * 0.023
        if p > 0:
            dot(
                c,
                8 + 2 * p,
                3 - 1.07 * sin(pi * p),
                0.06 - i * 0.004,
                GOLD,
                0.86 - i * 0.06,
            )
    bird(
        c,
        x,
        y - 0.16,
        1.03 + 0.25 * height,
        min(t, 0.5) + 0.19 * max(0, t - 0.5),
        angle=-0.40 * cos(phase * pi),
        angry=t < 3.12,
    )
    c.restore()
    rush(c, t, 1210, 600, 0.28 + 0.7 * abs(2 * u - 1))
    vignette(c, 0.81)
    if t >= 3.06:
        burst(c, 783, 520, 746, (t - 3.06) * 1.65)
        flare(c, 830, 500, 445, 1 - smooth((t - 3.06) / 0.64))
        for i in range(3):
            size = ease((t - 3.11 - i * 0.1) / 0.16)
            if size > 0:
                x, y = 629 + i * 159, 266 if i != 1 else 215
                radius = (83 if i == 1 else 65) * size
                star(c, x, y + 6, radius + 8, "ad550e")
                star(c, x, y, radius + 5, WHITE)
                star(c, x, y, radius, GOLD)


def home(c, t):
    sky(c, t, True)
    glow(c, 960, 611, 990, "ffe898", 0.46)
    u = ease(t / 1.2)
    transform(c, 960, 530, 1.65 - 0.74 * u + 0.04 * t)
    for k, (x, y) in enumerate(
        [(0, 20), (-420, -158), (428, -161), (-639, 156), (644, 167), (-229, 247)]
    ):
        scale = 1 if k == 0 else 0.56
        bird(
            c,
            x - 560 * (1 - u) * scale,
            y + 24 * sin(5 * t + k),
            505 * scale,
            t,
            k,
            angle=-0.18,
        )
    c.restore()
    rush(c, t, strength=0.41)
    burst(c, 960, 518, 1130, t * 0.84)
    vignette(c, 0.63)


def year(c, t):
    sky(c, t)
    glow(c, 960, 510, 1190, "173c76", 0.9, 0.52)
    vignette(c)
    transform(c, 960, 512, 1 + 0.036 * t + 0.4 * (1 - ease(t / 0.37)))
    title(c, "2027,", 0, -122, 224, METAL, 1430, depth=8)
    if t > 0.48:
        title(c, "THE YEAR OF THE BIRD", 0, 139, 145, SILVER, 1530, depth=8)
        flare(c, -876 + 1800 * smooth((t - 0.48) / 2.5), 39, 303, 0.92)
    c.restore()


def play(c, t):
    sky(c, t)
    glow(c, 960, 407, 1250, "1a76c2", 0.74, 0.65)
    transform(c, 960, 519, 1 + 0.24 * (1 - ease(t / 0.23)) + 0.02 * t)
    bird(c, 0, -213 + 10 * sin(t * 5), 373, t * 0.62, angle=-0.1)
    title(c, "STACKY", -219, 33, 151, SILVER, 825, depth=11)
    title(c, "BIRD", 331, 33, 151, METAL, 536, depth=11)
    box(c, -299, 177, 598, 116, 54, "c93b26")
    box(c, -299, 168, 598, 116, 54, "ff6640")
    label(c, "PLAY IT NOW", 0, 225, 55, WHITE, 487)
    label(c, "stackybird.com", 0, 351, 36, "c0e8ff")
    c.restore()
    vignette(c, 0.64)
    rect(c, 0, 0, 1920, 1080, "020512", smooth((t - 2.68) / 0.31))
