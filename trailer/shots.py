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
    y += size * 0.056 * sin(t * 9)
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


def bubble(c, x, y, radius, strength):
    glow(c, x, y, radius * 1.65, "bc7cff", strength * 0.85)
    dot(c, x, y, radius, "170733", strength * 0.65)
    ring(c, x, y, radius, radius * 0.055, "e2adff", strength)
    c.arc(x, y, radius * 0.86, 3.63, 4.38)
    c.set_line_width(radius * 0.046)
    c.set_source_rgba(1, 1, 1, strength * 0.8)
    c.stroke()


GREETING = 2.61


def nest(c, t):
    # Stay on this branch for the whole raid. Follow Dad out and back with
    # the camera while the chicks stay anchored to the same five spots.
    morning(c, 3.6 + t)
    away = smooth((t - 4.27) / 1.84) - smooth((t - 9.18) / 1.73)
    dusk = smooth((t - 5) / 2.45)
    rect(c, 0, 0, 1920, 1080, "180f39", 0.8 * dusk)
    transform(
        c,
        960 - 270 * away,
        540 + 90 * away,
        0.89 + 0.036 * min(t, 4.3) + 0.11 * away + 0.12 * smooth((t - 10.5) / 1.5),
    )
    branch(c, 10, 321, True)
    # The two sides of the woven rim sit on opposite sides of the young birds.
    transform(c, 248, 87, 1)
    c.scale(1, 0.245)
    dot(c, 0, 0, 511, "623442")
    dot(c, 0, 0, 470, "432639")
    c.restore()
    # First the shadows appear above the chicks, then the bubbles close
    # around them. The youngest is the last one Dad sees being swept away.
    for i in range(5):
        rise = ease((t - 1.44 - i * 0.18) / 0.77)
        alarm = smooth((t - 6 - 0.11 * (4 - i)) / 0.5)
        raid = t - 8 - i * 0.12
        catch = smooth((raid + 0.25) / 0.47)
        lift = smooth((raid - 0.12) / 1.17)
        escape = smooth((raid - 1.23 - 0.15 * i) / 1.46)
        x = -109 + i * 177 + (i - 2) * 29 * lift + 410 * escape
        y = 141 - 131 * rise + sin(7 * t + i) * 11 - 128 * lift - 652 * escape
        if t > 5.3:
            dive = smooth((t - 5.34 - (4 - i) * 0.12) / 2.34)
            ghost(c, x + 180 * (1 - dive), y - 146 - 510 * (1 - dive), 180, t + i)
        if catch:
            bubble(c, x, y, 85 + 9 * lift, catch)
        syllable = t - GREETING - 0.024 * i
        chirp = max(
            0,
            sin(pi * clamp(syllable / 0.19)),
            sin(pi * clamp((syllable - 0.16) / 0.59)),
        )
        y -= 42 * chirp
        bird(
            c,
            x,
            y,
            185 - 26 * catch,
            t * 0.64,
            i + 1,
            angle=0.12 * sin(i + t * 3) + 0.43 * alarm,
            left=True,
            resolve=0 if alarm > 0.5 else None,
            chirp=chirp,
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
    # He slips away for one more twig.
    depart = smooth((t - 4.06) / 1.34)
    turn = smooth((t - 3.91) / 0.29)
    x -= 920 * depart
    y -= 198 * depart
    transform(c, x, y, 1)
    c.scale(1 - 0.46 * sin(pi * turn), 1)
    bird(c, 0, 0, 383, t * 0.64, angle=angle - 0.24 * sin(pi * depart), left=turn > 0.5)
    c.restore()
    release = smooth((t - 1.81) / 0.33)
    twig(
        c,
        mix(x + 103 * cos(angle) - 14 * sin(angle), -199, release),
        mix(y + 103 * sin(angle) + 14 * cos(angle), 131, release),
        0.1 + (0.22 + 0.09 * sin(t * 5)) * (1 - release),
    )
    # One shared speech bubble, with a different rhythm for each chick.
    age = t - GREETING
    scale = ease((age + 0.16) / 0.3) - smooth((age - 1.12) / 0.27)
    if scale > 0:
        transform(c, 268, -257 - 9 * sin(5 * age), scale, -0.035)
        for col, inset in [(NAVY, 0), (WHITE, 7)]:
            box(c, -335 + inset, -77 + inset, 670 - 2 * inset, 154 - 2 * inset, 65, col)
            c.move_to(-50 + inset, 61)
            c.line_to(-16, 120 - 2 * inset)
            c.line_to(29 - inset, 61)
            fill(c, col)
        title(c, "Hello, world!", 0, -1, 69, NAVY, 566, "DejaVu Sans Mono")
        c.restore()
    # A goodbye before the trip.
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
    if t >= 9.26:
        arrive = ease((t - 9.26) / 1.56)
        shock = smooth((t - 10.17) / 0.72)
        drop = max(0, t - 10.51)
        x = -1410 + 1012 * arrive - 97 * shock
        y = -40 - 85 * sin(pi * arrive) - 25 * shock
        bird(
            c,
            x,
            y,
            395,
            0.65 * min(t, 10.17) + 0.19 * max(0, t - 10.17),
            angle=-0.08 - 0.27 * shock,
            resolve=0 if shock else None,
        )
        twig(
            c,
            x + 110 + 94 * drop,
            y + 6 - 28 * shock + 540 * drop**2,
            0.17 + 1.96 * drop,
            0.86,
        )
    c.restore()
    vignette(c, 0.43 + 0.53 * dusk)
    # Let the audience see the danger before the caption names it.
    caption = smooth((t - 7.03) / 0.67) - smooth((t - 9.49) / 0.62)
    if caption:
        c.push_group()
        title(
            c,
            "THEN THEY CAME FOR HIS KIDS.",
            960,
            841 + 32 * (1 - caption),
            103 + 4 * (t - 7),
            METAL,
            1580,
            depth=14,
        )
        flare(c, 248 + (t - 7) * 535, 919, 180, 0.7)
        c.pop_group_to_source()
        c.paint_with_alpha(caption)


TITLE_BEATS = (1.6, 2.4, 3.2)


def serious(c, t):
    sky(c, t * 0.15)
    # Hold the gasp for a second. Only then change the expression and
    # swing the camera sideways to make room for the punch line.
    resolve = smooth((t - 1.02) / 0.58)
    hold = smooth(t / 1.12)
    impact = ease((t - 1.56) / 0.18)
    # Wind up before each word lands, then let the face settle into a new pose.
    narrow, clench, glare = [smooth((t - beat + 0.12) / 0.18) for beat in TITLE_BEATS]
    recoil = sum(
        smooth((t - beat + 0.15) / 0.14) - smooth((t - beat) / 0.26)
        for beat in TITLE_BEATS
    )
    glow(c, 916, 491, 1080, "83deff", 0.6 * (1 - resolve))
    glow(c, 590, 500, 1180, "f34315", resolve * 0.94)
    rush(c, t * 0.06, 950, 530, 0.41 * (1 - resolve))
    rush(c, t, 420, 560, resolve * 0.9)
    w = 773 + 223 * hold + 175 * resolve + 171 * impact + 42 * max(t - 1.6, 0)
    x = 830 - 66 * hold - 462 * resolve
    y = 588 - 69 * hold + 51 * resolve - 31 * recoil
    bird(
        c,
        x,
        y,
        w,
        0.053 * t + 0.32 * max(0, t - 1.14),
        angle=-0.05
        - 0.11 * hold
        + 0.17 * narrow
        - 0.12 * clench
        + 0.23 * glare
        + 0.08 * recoil,
        resolve=0.16 * resolve + 0.32 * narrow + 0.24 * clench + 0.28 * glare,
        squint=0.44 * narrow - 0.24 * clench + 0.39 * glare + 0.37 * recoil,
        clench=clench,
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
    # Each phrase hits at center, then moves up to make room for the next.
    lines = [
        ("NO MORE", 126, SILVER, 802),
        ("MISTER", 142, SILVER, 806),
        ("NICE BIRD.", 169, METAL, 850),
    ]
    transform(c, 1370, 535, 1 + 0.014 * max(0, t - TITLE_BEATS[0]), -0.055)
    second, third = [smooth((t - beat + 0.26) / 0.24) for beat in TITLE_BEATS[1:]]
    positions = [-86 * second - 92 * third, 83 - 92 * third, 164]
    for i, (start, (words, h, color, width)) in enumerate(zip(TITLE_BEATS, lines)):
        age = t - start
        if age < -0.1:
            break
        y = positions[i]
        slam = 1 - smooth((age + 0.1) / 0.1)
        kick = sin(pi * clamp(age / 0.23)) * (0.055 + i * 0.02)
        transform(c, 0, y, 1 + 0.56 * slam + kick)
        c.push_group()
        title(c, words, 0, 0, h, color, width, depth=12)
        c.pop_group_to_source()
        c.paint_with_alpha(1 - slam)
        c.restore()
        if age >= 0:
            flare(c, 0, y + h * 0.47, 190 + i * 49, 1 - smooth(age / 0.39))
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
    pop = ease((t - 2.95) / 0.36)
    if pop < 1:
        bubble(c, bx, 5.49, 0.45 + 0.46 * pop, 1 - pop)
    bird(c, bx, 5.49, 0.86, t, 1, resolve=0 if not pop else None)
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


# Both shots share one board, one clock and one trajectory per bird.
LANES = (3, 4, 2, 5, 1, 6)
RUN_UP = 3.5
LAUNCH = RUN_UP + 0.5
LAND = LAUNCH + 2.56


def rescue(c, t):
    sky(c, t)
    run = clamp(t / LAUNCH)
    flight = clamp((t - LAUNCH) / (LAND - LAUNCH))
    wide = smooth(t / 0.66) - smooth((t - 2.25) / 0.82)
    # Take off in a wide shot. Track the middle lanes in slow motion,
    # then pull back in time to see all six flags light up.
    close = smooth((flight - 0.13) / 0.35) - smooth((flight - 0.52) / 0.34)
    scale = 123 + 8 * run + 119 * close
    tilt = -0.075 * (1 - run) - 0.14 * close
    cx = mix(5.5, 8.44, smooth((t - 2.24) / 1.76)) + 1.31 * flight
    camera(c, cx, 3.5 - 0.54 * sin(pi * flight), scale, tilt, 960 + 210 * wide)
    tiles = {
        (x, row): op
        for row in LANES
        for x, op in [(2, "RGHT"), (8, "JMP1"), (9, "BLCK"), (10, "FINI")]
    }
    active = {}
    for row in LANES:
        active[8, row] = max(0, 1 - abs(t - LAUNCH) * 3)
        active[10, row] = max(0, 1 - abs(t - LAND) * 2)
    board(c, tiles, 10, 6, active=active)
    # The signal from PICK breaks the same bubbles the ghosts used at the nest.
    if 0.24 < t < 1.28:
        ring(
            c, 2.88, 3, 4.9 * (t - 0.24), 0.08, "9225ef", 1 - smooth((t - 0.87) / 0.41)
        )
    phase = 0.5 * (1 + (2 * flight - 1) ** 3) * 0.65 + flight * 0.35
    height = sin(phase * pi)
    for k, row in enumerate(LANES):
        # The green chick was already freed at PICK.
        release = 0.24 + ((row - 3) ** 2 + (k * 0.31) ** 2) ** 0.5 / 4.9 if k > 1 else 0
        progress = clamp((t - release) / (LAUNCH - release))
        start = 2.88 - k * 0.31
        x = mix(start, 8, progress) + 2 * phase
        y = row + 0.06 * sin(9 * t + k) * (1 - run) - 0.68 * height
        trail(c, [(i, row) for i in range(3, 8) if i < x - 0.45])
        if release and t < release + 0.36:
            pop = ease((t - release) / 0.36)
            bubble(c, start, row, 0.47 + 0.42 * pop, 1 - pop)
        glow(c, x - 0.11, y, 0.82, "ffb446", 0.78)
        # A shadow stays on the board as the bird lifts away from it.
        transform(c, x, row + 0.28, 1)
        c.scale(1, 0.31)
        dot(c, 0, 0, 0.35 - height * 0.1, NAVY, 0.32)
        c.restore()
        # Trace the arc back to the instruction even in the slowest frames.
        if 0 < phase and t < LAND + 0.3:
            for i in range(1, 19):
                p = phase - i / 18
                if p <= 0:
                    break
                a = (1 - i * 0.035) * (1 - smooth((t - LAND) / 0.3))
                ty = row - 0.68 * sin(pi * p)
                dot(c, 8 + 2 * p, ty, 0.059, "ce6119", a)
                dot(c, 8 + 2 * p, ty, 0.045, GOLD, a)
        bird(
            c,
            x,
            y,
            (1.14 if not k else 0.96) + 0.09 * height,
            min(t, LAUNCH) + 0.19 * max(0, t - LAUNCH),
            k,
            angle=-0.13 - 0.26 * sin(phase * 2 * pi),
            angry=not k and t < LAND,
            resolve=0 if t < release else None,
        )
    c.restore()
    rush(
        c, t, 1140, 540, (0.36 + 0.54 * smooth((t - 2.52) / 0.75)) * (1 - 0.83 * height)
    )
    vignette(c, 0.75)


def flock(c, t):
    rescue(c, t)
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
    t += RUN_UP
    rescue(c, t)
    if t >= LAND:
        age = t - LAND
        burst(c, 991, 540, 920, age * 1.6)
        flare(c, 991, 540, 445, 1 - smooth(age / 0.49))
        for i in range(3):
            size = ease((age - 0.05 - i * 0.1) / 0.16)
            if size > 0:
                x, y = 1240 + i * 182, 561 if i != 1 else 469
                radius = (105 if i == 1 else 78) * size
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


STACK_BEATS = (0.46, 1.65, 2.8, 4.0)


def challenge(c, t):
    """Two READs push 2 and 3. PLUS pops both, then pushes the five."""
    sky(c, t)
    glow(c, 1460, 575, 975, "455ce5", 0.6)
    vignette(c, 0.9)
    first, second, add, result = STACK_BEATS
    transform(c, 555, 521, 0.95 + 0.024 * t, -0.035)
    title(c, "IT’S UP TO YOU TO", 0, -246, 78, SILVER, 823, depth=10)
    if t >= first:
        zoom = 1 + 0.17 * (1 - ease((t - first) / 0.28))
        transform(c, 0, -51, zoom)
        title(c, "SAVE THE WORLD", 0, 0, 163, METAL, 954, depth=13)
        c.restore()
        flare(
            c,
            -477 + 954 * smooth((t - first) / 1.12),
            39,
            193,
            0.87 * (1 - smooth((t - first - 0.96) / 0.42)),
        )
    if t >= second:
        transform(c, 0, 187, ease((t - second) / 0.18) + 0.001)
        title(c, "WITH STACK-BASED", 0, -56, 83, SILVER, 859, depth=9)
        title(c, "PROGRAMMING.", 0, 63, 102, SILVER, 858, depth=9)
        c.restore()
    c.restore()

    # Fly along the instructions. Each input arcs into an open stack.
    x = (
        1190
        + 92 * ease(t / first)
        + 208 * smooth((t - first - 0.44) / (second - first - 0.44))
        + 208 * smooth((t - second - 0.48) / (add - second - 0.48))
    )
    for i, op in enumerate(("READ", "READ", "PLUS")):
        cell(c, op, 1282 + i * 208, 812, 181, max(0, 1 - abs(t - STACK_BEATS[i]) * 3))
    bird(c, x, 646 + 12 * sin(6 * t), 192, t, angle=-0.16)
    transform(c, 1490, 482, 1)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for side in (-1, 1):
        line(c, 177 * side, -259, 177 * side, 0, 10, "a9eaff")
    line(c, -177, 0, 177, 0, 10, "a9eaff")
    label(c, "STACK", 0, 36, 29, "c7ecff")

    def value(x, y, num, col, scale):
        transform(c, x, y, scale)
        glow(c, 0, 0, 242, col, 0.5)
        box(c, -144, -54, 288, 114, 25, NAVY)
        box(c, -140, -50, 280, 100, 23, col)
        title(c, str(num), 0, -3, 68, NAVY, 170, "DejaVu Sans Mono")
        c.restore()

    if t < result:
        for i, (start, num, color) in enumerate([(first, 2, ICE), (second, 3, GOLD)]):
            if t <= start:
                continue
            push = clamp((t - start) / 0.82)
            pop = smooth((t - add - 0.16 * (1 - i)) / 0.37)
            combine = smooth((t - result + 0.21) / 0.21)
            # Sweep around the outside of the stack and enter from the top.
            side = 2 * i - 1
            arc = mix(-208 + i * 208, side * 302, smooth(push / 0.18))
            px = arc * (1 - smooth((push - 0.4) / 0.3)) + side * 153 * pop * (
                1 - combine
            )
            py = 125 - 440 * smooth((push - 0.13) / 0.39)
            py = mix(py, -69 - 117 * i, smooth((push - 0.7) / 0.3))
            py = mix(py, -304, pop) + 191 * combine
            value(
                px,
                py,
                num,
                color,
                (0.22 + 0.78 * push) * (1 - 0.28 * pop - 0.69 * combine),
            )
        if add + 0.39 < t < result - 0.14:
            title(c, "+", 0, -304, 58, WHITE, 80, "DejaVu Sans Mono")
    else:
        age = t - result
        value(
            0,
            -69 - 48 * (1 - ease(age / 0.26)),
            5,
            "75ffaf",
            1 + 0.2 * (1 - ease(age / 0.24)),
        )
        burst(c, 0, -105, 329, age * 1.6)
        for i in range(5):
            reveal = ease((age - i * 0.08) / 0.26)
            if reveal:
                bird(
                    c,
                    (i - 2) * 106,
                    -200 - 46 * reveal + 11 * sin(t * 6 + i),
                    121 * reveal,
                    t,
                    i + 1,
                )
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
