"""Shot choreography. Every function receives local time in seconds."""

from math import sin, cos, pi
import cairo
from art import (
    ROOT,
    PARTICLES,
    gradient,
    fill,
    line,
    rgb,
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


def leaf(c, x, y, size, angle):
    transform(c, x, y, size, angle)
    c.move_to(0, 0)
    c.curve_to(12, -34, 61, -26, 86, 0)
    c.curve_to(59, 29, 17, 28, 0, 0)
    fill(c, "398e74")
    c.move_to(0, 0)
    c.curve_to(12, -34, 61, -26, 86, 0)
    fill(c, "95d86d")
    line(c, 0, 0, 63, 0, 3, "236962")
    c.restore()


def twig(c, x, y, angle, size=1):
    transform(c, x, y, size, angle)
    c.translate(73, -10)
    for w, col in [(17, "543044"), (10, "c67a43")]:
        line(c, -106, 12, 122, -6, w, col)
        line(c, 68, -1, 96, -45, w, col)
    leaf(c, 118, -6, 0.86, 0.27)
    leaf(c, 95, -42, 0.7, -0.5)
    c.restore()


def morning(c, t):
    # A slow pan across three layers of hills, with dust in the sunlight.
    c.set_source(
        gradient(
            0, 1080, [(0, "397bb8"), (0.33, "ffd1a3"), (0.65, "ffefba"), (1, "fa9767")]
        )
    )
    c.paint()
    x = 1420 - t * 16
    glow(c, x, 419, 595, "fff8cb", 1)
    dot(c, x, 419, 119, "fff9d6")
    for u, v, z, k in PARTICLES[:10]:
        transform(c, u * 2100 - 120 - 9 * t, 180 + v * 360, 0.52 + z * 0.66)
        c.scale(1, 0.54)
        for dx, dy, r in [
            (-133, 0, 48),
            (-72, -18, 76),
            (0, -55, 114),
            (108, -16, 75),
            (174, 4, 43),
        ]:
            c.arc(dx, dy, r, 0, 2 * pi)
            c.new_sub_path()
        fill(c, "fffbed", 0.55)
        c.restore()
    for i, col in enumerate(["efa185", "c9827a", "61888c", "35767a"]):
        for u, v, z, k in PARTICLES[:33]:
            x = (u * 3400 - t * (16 + i * 9)) % 3400 - 720
            y = 945 + i * 115 - abs(x - 960) * 0.12 + v * 92
            dot(c, x, y, 300 + z * 117, col)
    for u, v, z, k in PARTICLES[:70]:
        dot(
            c,
            u * 1960 - 6 * t,
            980 - (v * 900 + t * 18) % 900,
            1 + 3 * k,
            "fffcd7",
            0.47 + 0.28 * sin(2 * t + 40 * z),
        )


def branch(c, x, y, flip=False):
    transform(c, x, y, 1)
    if flip:
        c.scale(-1, 1)
    for thickness, col in [(135, "492b42"), (112, "864742"), (76, "b86841")]:
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(-1450, 380)
        c.curve_to(-820, -130, -570, 130, 0, 0)
        c.set_line_width(thickness)
        c.set_source_rgb(*rgb(col))
        c.stroke()
    line(c, -214, 39, 125, -29, 42, "83403a")
    leaf(c, 109, -25, 1.34, 0.1)
    leaf(c, 81, -20, 1, -1.15)
    for i in range(6):
        leaf(c, -70 - 157 * i, 86 + (i % 2) * 18, 1.1 + 0.08 * i, 1.14 + i % 3 * 0.42)
    c.restore()


def intro(c, t):
    morning(c, t)
    # The beak reaches the loose sprig just as he pitches forward.
    transform(c, 960, 540, 1 + 0.046 * t)
    branch(c, 128, 222)
    branch(c, 902, 783)
    collect = smooth((t - 0.52) / 1.44)
    fly = smooth((t - 2.11) / 1.95)
    bend = smooth((t - 1.42) / 0.55) * (1 - smooth((t - 2.1) / 0.47))
    x = -652 + 452 * collect + 1420 * fly
    y = 28 + 61 * collect + 54 * bend - 315 * sin(fly * pi * 0.77) + 11 * sin(t * 4.8)
    angle = 0.58 * bend - 0.24 * sin(pi * fly)
    bird(c, x, y, 324, t * 0.69, angle=angle)
    # Rotate the grasp point with the bird so the twig stays in his beak.
    grip_x = x + 89 * cos(angle) - 10 * sin(angle)
    grip_y = y + 89 * sin(angle) + 10 * cos(angle)
    grip = smooth((t - 1.78) / 0.19)
    twig(
        c,
        mix(-144, grip_x, grip),
        mix(202, grip_y, grip),
        -0.03 + (0.3 + 0.10 * sin(6 * t)) * grip,
    )
    c.restore()
    vignette(c, 0.42)
    rect(c, 0, 0, 1920, 1080, "030817", 1 - smooth(t / 0.85))


def nest(c, t):
    morning(c, 3.6 + t)
    transform(c, 960, 540, 0.89 + 0.036 * t)
    branch(c, 10, 321, True)
    # The two sides of the woven rim sit on opposite sides of the young birds.
    transform(c, 248, 87, 1)
    c.scale(1, 0.245)
    dot(c, 0, 0, 511, "623442")
    dot(c, 0, 0, 470, "432639")
    c.restore()
    for i in range(5):
        rise = ease((t - 1.44 - i * 0.18) / 0.77)
        bird(
            c,
            -109 + i * 177,
            141 - 131 * rise + sin(7 * t + i) * 11,
            185,
            t * 0.64,
            i + 1,
            angle=0.12 * sin(i + t * 3),
            left=True,
        )
    for layer in range(6):
        width = 269 + 45 * layer
        y = 271 - 42 * layer
        box(c, 248 - width, y, 2 * width, 85, 42, "68323b")
        box(
            c,
            251 - width,
            y + 5,
            2 * width - 9,
            62,
            31,
            "c27a44" if layer % 2 else "b6643a",
        )
        for i in range(7):
            x = 248 - width + 55 + (2 * width - 134) * i / 7
            line(
                c,
                x,
                y + 34,
                x + width * 0.29,
                y + 27 + 17 * sin(i * 3 + layer),
                12,
                "f5af60",
            )
    # Interlace shorter sticks over the long supporting boughs.
    for i, (u, v, z, k) in enumerate(PARTICLES[:55]):
        y = 82 + v * 239
        x = 248 + (u - 0.5) * (915 - 1.6 * (y - 82))
        transform(c, x, y, 0.84 + z * 0.44, (k - 0.5) * 0.8)
        line(c, -91, 3, 95, -3, 25, "763b34")
        line(c, -91, 0, 95, -6, 16, ["ba6235", "e0974f", "cf7943"][i % 3])
        line(c, -90, -5, -4, -7, 4, "ffbd70")
        c.restore()
    leaf(c, 606, 165, 1.29, 0.17)
    leaf(c, 620, 139, 0.93, -0.62)
    leaf(c, -115, 167, 1.09, 2.52)
    # Set the twig down, then lift away to see the chicks peeking over the rim.
    arrive = ease(t / 1.82)
    leave = smooth((t - 2.07) / 0.86)
    x = -1340 + 1030 * arrive - 185 * leave
    y = -159 - 138 * sin(arrive * pi) + 180 * arrive - 79 * leave + 12 * sin(4 * t)
    angle = 0.5 * smooth((t - 1.35) / 0.48) - 0.57 * leave
    bird(c, x, y, 383, t * 0.64, angle=angle)
    release = smooth((t - 1.81) / 0.33)
    twig(
        c,
        mix(x + 103 * cos(angle) - 14 * sin(angle), -199, release),
        mix(y + 103 * sin(angle) + 14 * cos(angle), 131, release),
        0.1 + (0.22 + 0.09 * sin(t * 5)) * (1 - release),
    )
    # A tiny heart, then a shadow passes over the branch.
    if 2.67 < t < 4.2:
        age = t - 2.67
        transform(
            c,
            -206,
            -115 - 93 * age,
            0.84 * ease(age / 0.34) * (1 - smooth((age - 1.1) / 0.45)) + 0.001,
        )
        c.move_to(0, 47)
        c.curve_to(-115, -27, -29, -83, 0, -34)
        c.curve_to(29, -83, 115, -27, 0, 47)
        fill(c, "ff504e")
        c.restore()
    c.restore()
    vignette(c, 0.43)
    rect(c, 0, 0, 1920, 1080, "180f39", 0.86 * smooth((t - 4.03) / 0.87))


def missing(c, t):
    sky(c, t)
    glow(c, 960, 420, 940, "8131dd", 0.55)
    transform(c, 960, 410, 1.05 - 0.038 * t)
    for i in range(-2, 3):
        x = i * 322
        y = (
            abs(i) * 25
            + 17 * sin(i + t * 2)
            - 635 * smooth((t - 1.56 + 0.1 * abs(i)) / 0.86)
        )
        ghost(c, x, y - 64 - 370 * (1 - ease(t / 0.48)), 264, t + i)
        # Each captive is inside a moving bubble.
        capture = smooth((t - 0.2) / 0.4)
        glow(c, x, y + 80, 160, "bc7cff", capture * 0.85)
        dot(c, x, y + 80, 102, "170733", capture * 0.65)
        ring(c, x, y + 80, 103, 6, "e2adff", capture * 0.94)
        bird(c, x, y + 80, 167, t, i + 3, angle=0.1 * sin(i * 2 + t * 4), left=True)
    c.restore()
    vignette(c)
    title(
        c, "THEN THEY CAME FOR HIS KIDS.", 960, 795, 106 + 5 * t, METAL, 1590, depth=12
    )
    flare(c, 320 + t * 558, 874, 180, 0.7)


def serious(c, t):
    sky(c, t * 0.15)
    # Hold the gasp for a second. Only then change the expression and
    # swing the camera sideways to make room for the punch line.
    resolve = smooth((t - 1.02) / 0.58)
    hold = smooth(t / 1.12)
    impact = ease((t - 1.56) / 0.18)
    glow(c, 916, 491, 1080, "83deff", 0.6 * (1 - resolve))
    glow(c, 590, 500, 1180, "f34315", resolve * 0.94)
    rush(c, t * 0.06, 950, 530, 0.41 * (1 - resolve))
    rush(c, t, 420, 560, resolve * 0.9)
    w = 773 + 223 * hold + 175 * resolve + 171 * impact + 70 * max(t - 1.6, 0)
    x = 830 - 66 * hold - 462 * resolve
    y = 588 - 69 * hold + 51 * resolve
    bird(
        c,
        x,
        y,
        w,
        0.053 * t + 0.32 * max(0, t - 1.14),
        angle=-0.05 - 0.11 * hold + 0.26 * resolve,
        resolve=resolve,
    )
    for i in range(3):
        leaf(
            c,
            1340 + i * 202 - 108 * t,
            111 + i * 226 + 119 * t,
            (1.14 - 0.21 * i) * (1 - resolve) + 0.001,
            t * 1.03 + 2 * i,
        )
    if t > 1.6:
        flare(c, x + w * 0.24, y - w * 0.02, 280, 1 - smooth((t - 1.6) / 0.88))
    vignette(c, 0.86)
    if t >= 1.6:
        transform(c, 1370, 535, 1 + 0.20 * (1 - impact) + 0.03 * (t - 1.6), -0.055)
        title(c, "NO MORE", 0, -169, 126, SILVER, 802, depth=11)
        if t > 1.98:
            title(c, "MISTER", 0, -18, 142, SILVER, 806, depth=11)
        if t > 2.32:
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
