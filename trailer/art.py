"""Vector art, lighting and sprites for the trailer. Layout uses 1920 x 1080 units."""

import math
import random
from functools import lru_cache
from pathlib import Path
import cairo
import gi

gi.require_version("Rsvg", "2.0")
from gi.repository import Rsvg

ROOT = Path(__file__).resolve().parents[1]
PI = math.pi
TAU = math.tau
WHITE = "ffffff"
GOLD = "ffca41"
NAVY = "091732"
ICE = "6efbff"


def clamp(x):
    return min(1, max(0, x))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease(x):
    return 1 - (1 - clamp(x)) ** 3


def mix(a, b, x):
    return a + (b - a) * x


@lru_cache(None)
def rgb(h):
    return tuple(int(h[i : i + 2], 16) / 255 for i in [0, 2, 4])


def fill(c, col, a=1):
    c.set_source_rgba(*rgb(col), clamp(a))
    c.fill()


def rect(c, x, y, w, h, col, a=1):
    c.rectangle(x, y, w, h)
    fill(c, col, a)


def box(c, x, y, w, h, r, col, a=1):
    r = min(r, w / 2, h / 2)
    for i, (dx, dy) in enumerate([(w - r, h - r), (r, h - r), (r, r), (w - r, r)]):
        c.arc(x + dx, y + dy, r, i * PI / 2, (i + 1) * PI / 2)
    c.close_path()
    fill(c, col, a)


def dot(c, x, y, r, col, a=1):
    c.arc(x, y, r, 0, TAU)
    fill(c, col, a)


def line(c, x, y, X, Y, w, col, a=1):
    c.move_to(x, y)
    c.line_to(X, Y)
    c.set_line_width(w)
    c.set_source_rgba(*rgb(col), clamp(a))
    c.stroke()


def ring(c, x, y, r, w, col, a):
    c.arc(x, y, r, 0, TAU)
    c.set_line_width(w)
    c.set_source_rgba(*rgb(col), clamp(a))
    c.stroke()


def gradient(y, h, stops):
    g = cairo.LinearGradient(0, y, 0, y + h)
    for u, col in stops:
        g.add_color_stop_rgb(u, *rgb(col))
    return g


def glow(c, x, y, r, col, a=1, aspect=1):
    if a <= 0:
        return
    c.save()
    c.translate(x, y)
    c.scale(r, r * aspect)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
    for u, v in [(0, 1), (0.24, 0.56), (0.56, 0.15), (1, 0)]:
        g.add_color_stop_rgba(u, *rgb(col), clamp(a) * v)
    c.set_source(g)
    c.rectangle(-1, -1, 2, 2)
    c.fill()
    c.restore()


def flare(c, x, y, size, alpha=1):
    glow(c, x, y, size, "ffbc44", alpha * 0.8)
    glow(c, x, y, size * 3, WHITE, alpha, 0.022)
    glow(c, x, y, size * 0.48, WHITE, alpha * 1.1, 0.19)
    glow(c, x, y, size * 0.06, WHITE, alpha, 5)


def star(c, x, y, r, color=GOLD, angle=0):
    for i in range(10):
        theta = angle + i * PI / 5
        R = r if i % 2 == 0 else 0.5 * r
        c.line_to(x + R * math.sin(theta), y - R * math.cos(theta))
    c.close_path()
    fill(c, color)


def title(c, s, x, y, h, color=WHITE, width=1660, face="Impact", depth=0, alpha=1):
    # Fit the glyph outlines rather than estimating the cap height of a fallback font.
    c.save()
    c.translate(x, y)
    c.select_font_face(
        face,
        cairo.FONT_SLANT_NORMAL,
        cairo.FONT_WEIGHT_BOLD if face != "Impact" else cairo.FONT_WEIGHT_NORMAL,
    )
    c.set_font_size(160)
    left, top, w, H, *_ = c.text_extents(s)
    scale = min(h / H, width / w)
    c.scale(scale, scale)
    c.move_to(-w / 2 - left, -H / 2 - top)
    c.text_path(s)
    if depth:
        c.set_line_join(cairo.LINE_JOIN_ROUND)
        c.set_line_width(depth / scale)
        c.set_source_rgba(*rgb(NAVY), alpha)
        c.stroke_preserve()
    if isinstance(color, str):
        fill(c, color, alpha)
    else:
        c.set_source(gradient(-H / 2, H, color))
        c.fill()
    c.restore()


def label(c, s, x, y, h, color=WHITE, width=1660):
    title(c, s, x, y, h, color, width, "Lato")


def transform(c, x, y, scale, tilt=0):
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.scale(scale, scale)


def svg(source, size):
    handle = Rsvg.Handle.new_from_data(source.encode())
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    v = Rsvg.Rectangle()
    v.x = v.y = 0
    v.width = v.height = size
    handle.render_document(cairo.Context(s), v)
    return s


def draw(c, s, x, y, size):
    transform(c, x, y, size / s.get_width())
    c.set_source_surface(s, -s.get_width() / 2, -s.get_height() / 2)
    c.get_source().set_filter(cairo.FILTER_BILINEAR)
    c.paint()
    c.restore()


# Animate the original wing about its shoulder independently of the body.
PIP = (ROOT / "src/assets/pip.svg").read_text()
PALETTES = [
    "fff28a ffdc40 ffa722 fff499 f59a27",
    "caffa2 53eda3 0ab39d d1ffb3 07977e",
    "c7f5ff 64d4ff 3882e1 dffaff 2960b4",
    "ffd2fa ff82b7 dd4676 ffe9ff c82663",
    "f8caff c199ff 8653dd fcdfff 6839bf",
    "fff290 ff9940 eb4447 fffab4 bf403e",
]


@lru_cache(None)
def feathers(skin, res, angry, animate_face):
    body = PIP
    for a, b in zip(PALETTES[0].split(), PALETTES[skin].split()):
        body = body.replace("#" + a, "#" + b)
    if animate_face:
        # Keep the plumage and goggles. Draw eyes, brows and beak as moving
        # vector paths below the wing instead of caching a new SVG per frame.
        start = body.index('<ellipse cx="242"')
        body = body[:start] + body[body.index("<g>", start) :]
    elif angry:
        # Tilt both brows toward the beak and close the smile. The game SVG is untouched.
        start = body.index('<path d="M207 140')
        end = body.index("<g>", start)
        body = (
            body[:start]
            + """<path d="M165 92L204 114M230 108L254 87" stroke="#193650" stroke-width="13"/>
        <path d="M207 146Q228 118 265 145L224 156Z" fill="#ff9132" stroke-width="5"/>
        <path d="M208 146Q226 138 259 146" stroke-width="5" fill="none"/>"""
            + body[end:]
        )
    base, wing = body.rsplit("<g>", 1)
    return svg(base + "</g></svg>", res), svg(
        base[: base.index("<path")] + "<g>" + wing, res
    )


def reaction(c, resolve, squint=0, clench=0):
    """From wide-eyed shock (0) to the chase expression (1)."""
    ink = "193650"
    c.save()
    c.translate(-155, -117)
    c.translate(173, 119)
    c.rotate(math.radians(-8))
    c.translate(-173, -119)
    for x, y, w, h in [(188, 121, 13, 20), (242, 113, 11, 18)]:
        c.save()
        c.translate(x, y)
        c.rotate((0.23 if x == 188 else -0.23) * squint)
        c.scale(1, 1 - 0.62 * squint)
        c.translate(-x, -y)
        transform(c, x, y, 1)
        c.scale(mix(20, w, resolve), mix(24, h, resolve))
        dot(c, 0, 0, 1.14, ink)
        dot(c, 0, 0, 1, WHITE)
        c.restore()
        transform(c, x + 3 * (1 - resolve), y - 3 * (1 - resolve), 1)
        c.scale(mix(8, w + 2, resolve), mix(12, h + 2, resolve))
        dot(c, 0, 0, 1, ink)
        c.restore()
        dot(c, x + 4, y - 8 + 10 * squint, 3 + squint, WHITE)
        c.restore()
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.save()
    c.translate(0, 7 * squint)
    line(c, 165, mix(99, 92, resolve), 204, mix(89, 114, resolve), 7 + 6 * resolve, ink)
    line(c, 230, mix(85, 108, resolve), 254, mix(93, 87, resolve), 7 + 6 * resolve, ink)
    c.restore()
    for x, y in [(163, 146), (263, 138)]:
        transform(c, x, y, 1)
        c.scale(12, 7)
        dot(c, 0, 0, 1, "ff9170")
        c.restore()
    # The beak closes and flattens as his brows come down.
    gape = (1 - resolve) * (1 - clench)
    c.translate(0, -4 * clench)
    c.move_to(207, 146)
    c.curve_to(214, 126, 245, 122, 260, 143)
    c.curve_to(246, 157 + 29 * gape, 218, 162 + 30 * gape, 207, 146)
    c.close_path()
    c.set_line_width(5)
    c.set_source_rgb(*rgb(ink))
    c.stroke_preserve()
    fill(c, "ff9132")
    c.move_to(210, 145)
    c.curve_to(224, 137 - 7 * clench, 242, 138 - 7 * clench, 257, 144)
    c.curve_to(
        240, 144 + 35 * gape - 4 * clench, 222, 144 + 35 * gape - 4 * clench, 210, 145
    )
    fill(c, ink)
    c.restore()


def bird(
    c,
    x,
    y,
    w,
    t,
    skin=0,
    angle=0,
    left=False,
    angry=False,
    resolve=None,
    squint=0,
    clench=0,
    chirp=0,
):
    transform(c, x, y, w / 310, angle)
    if left:
        c.scale(-1, 1)
    body, wing = feathers(skin, 1440 if w > 440 else 480, angry, resolve is not None)
    draw(c, body, 0, 0, 310)
    if chirp:
        # Open the lower beak under the original smiling upper bill.
        transform(c, 74, 11, 1, -0.14)
        c.move_to(-20, 0)
        c.curve_to(-12, 12 + 30 * chirp, 12, 12 + 30 * chirp, 22, 0)
        c.set_line_width(5)
        c.set_source_rgb(*rgb("193650"))
        c.stroke_preserve()
        fill(c, "ff8d34")
        c.move_to(-18, 0)
        c.curve_to(-10, 4 + 24 * chirp, 10, 4 + 24 * chirp, 20, 0)
        fill(c, NAVY, chirp)
        c.restore()
    if resolve is not None:
        reaction(c, resolve, squint, clench)
    c.translate(-20, 21)
    c.rotate(0.17 - 0.37 * math.cos(t * 23 + skin))
    draw(c, wing, 20, -21, 310)
    c.restore()


COLORS = {
    "STRT": ("fff2b0", "ffad29", "854407"),
    "FINI": ("58e5a5", "18a580", "104e4d"),
    "BLCK": ("537897", "345677", "e0edff"),
    "JMP1": ("ffcab1", "ff946a", "993622"),
    "READ": ("ffcab1", "ff946a", "993622"),
    "PLUS": ("d5c1ff", "9764dd", "452578"),
}
for op in ["CALL", "PICK", "YOLO", "SWCH", "DOOR"]:
    COLORS[op] = ("e5d7ff", "9874da", "543694")
ICONS = dict(
    FINI="flag-fill",
    BLCK="bricks",
    CALL="telephone-outbound-fill",
    PICK="telephone-inbound-fill",
    UPWD="arrow-up",
    DOWN="arrow-down",
    LEFT="arrow-left",
    RGHT="arrow-right",
    READ="hexagon",
    PLUS="plus-circle",
)


@lru_cache(None)
def icon(name, col):
    file = ROOT / "node_modules/bootstrap-icons/icons" / (name + ".svg")
    return svg(file.read_text().replace("currentColor", "#" + col), 400)


@lru_cache(None)
def block(code):
    s = cairo.ImageSurface(0, 600, 600)
    c = cairo.Context(s)
    c.scale(6, 6)
    tile, edge, ink = COLORS.get(code, ("285dce", "163f9c", WHITE))
    box(c, 2, 2, 96, 98, 22, edge)
    box(c, 2, 0, 96, 94, 22, tile)
    box(c, 5, 2, 90, 90, 20, WHITE, 0.35)
    box(c, 5, 5, 90, 87, 20, tile)
    if code == "JMP1":
        c.set_line_width(4)
        c.set_source_rgba(*rgb(ink), 1)
        c.move_to(21, 51)
        c.curve_to(30, 8, 66, 8, 78, 50)
        c.stroke()
        line(c, 62, 43, 79, 51, 4, ink)
        line(c, 79, 51, 82, 33, 4, ink)
        dot(c, 49, 46, 6, ink)
    elif code in ICONS:
        draw(c, icon(ICONS[code], ink), 50, 36, 47)
    elif code == "YOLO":
        for a in range(4):
            u = a * PI / 2
            dot(c, 50 + 18 * math.cos(u), 36 + 18 * math.sin(u), 3.7, ink)
        for sign in (-1, 1):
            line(c, 32, 36 + 18 * sign, 68, 36 - 18 * sign, 3, ink)
    elif code == "STRT":
        bird(c, 50, 37, 77, 0)
    label(c, code, 50, 74, 14, ink, 78)
    return s


def cell(c, code, x, y, w, active=0):
    if active > 0:
        glow(c, x, y, w * 1.42, "ffeb65", active)
        ring(c, x, y, w * (0.9 - 0.38 * active), w * 0.023, WHITE, active)
    draw(c, block(code), x, y, w * (1 + 0.1 * active))


def board(c, tiles, cols=7, rows=7, active=None):
    # Coordinates are one-based, in units of one square.
    box(c, 0.36, 0.38, cols + 0.28, rows + 0.32, 0.37, "224777")
    box(c, 0.36, 0.34, cols + 0.28, rows + 0.28, 0.37, "deffff")
    box(c, 0.39, 0.37, cols + 0.22, rows + 0.22, 0.34, "73b7da")
    for x in range(1, cols + 1):
        for y in range(1, rows + 1):
            box(c, x - 0.46, y - 0.46, 0.92, 0.92, 0.19, "589ecb")
            box(c, x - 0.46, y - 0.43, 0.92, 0.90, 0.19, "dff6ff")
    for (x, y), op in tiles.items():
        cell(c, op, x, y, 0.955, (active or {}).get((x, y), 0))


def trail(c, points, color="2776b2"):
    for x, y in points:
        dot(c, x, y, 0.084, color, 0.8)


def camera(c, x, y, scale, tilt=0, cx=960, cy=540):
    transform(c, cx, cy, scale, tilt)
    c.translate(-x, -y)


# Fixed seeds keep all particles identical when rendering a single frame or a full cut.
rng = random.Random(27)
PARTICLES = [
    (rng.random(), rng.random(), rng.random(), rng.random()) for _ in range(160)
]


def sky(c, t, dawn=False):
    stops = (
        [
            (0, "02091c"),
            (0.35, "112953"),
            (0.6, "765070"),
            (0.76, "ffac60"),
            (1, "331c44"),
        ]
        if dawn
        else [(0, "03081b"), (0.5, "133f69"), (1, "060d25")]
    )
    c.set_source(gradient(0, 1080, stops))
    c.paint()
    if dawn:
        glow(c, 960, 760, 810, "ffac5c", 0.67, 0.66)
        dot(c, 960, 787, 127, "ffe3ab")
        for layer, col in enumerate(["715277", "46375b", "272345", "101930"]):
            for i, (u, v, z, k) in enumerate(PARTICLES[:48]):
                x = (u * 2500 + t * (10 + layer * 11)) % 2500 - 280
                y = 807 + layer * 75 + v * 60 - (0.35 + z * 0.55) * abs(x - 960) * 0.28
                dot(c, x, y, 70 + 85 * k, col)
    for a, b, z, k in PARTICLES:
        dot(
            c,
            (a * 1940 + t * 9 * z) % 1940,
            1080 - (1080 * b + t * (5 + 14 * k)) % 1080,
            1 + 2 * z,
            GOLD if k > 0.5 else WHITE,
            0.36 + 0.28 * math.sin(4 * t + 40 * b),
        )


def vignette(c, amount=0.65):
    c.save()
    c.translate(960, 540)
    c.scale(1210, 750)
    g = cairo.RadialGradient(0, 0, 0.2, 0, 0, 1)
    g.add_color_stop_rgba(0, 0.01, 0.015, 0.07, 0)
    g.add_color_stop_rgba(0.6, 0.01, 0.02, 0.08, 0.14 * amount)
    g.add_color_stop_rgba(1, 0.01, 0.018, 0.07, amount)
    c.set_source(g)
    c.paint()
    c.restore()


def rush(c, t, x=960, y=540, strength=1):
    for a, b, z, k in PARTICLES[:96]:
        theta = a * TAU
        r = 0.38 + ((b + t * 1.6) % 1) * 0.92
        dx, dy = math.cos(theta) * 1130, math.sin(theta) * 620
        line(
            c,
            x + dx * r,
            y + dy * r,
            x + dx * (r + 0.09 + 0.18 * z),
            y + dy * (r + 0.09 + 0.18 * z),
            1 + 6 * k,
            WHITE,
            0.37 * z * strength,
        )


def burst(c, x, y, r, t):
    if t < 0:
        return
    for a, b, z, k in PARTICLES[:114]:
        d = r * (0.25 + b) * ease(t * 0.75)
        transform(
            c,
            x + math.cos(a * TAU) * d,
            y + math.sin(a * TAU) * d + r * (0.7 * t * t - 0.45 * t),
            r / 600,
            a + 10 * t * k,
        )
        rect(
            c,
            -6,
            -12,
            12,
            24,
            [GOLD, WHITE, "ff623d", ICE, "c383ff"][int(z * 5)],
            1 - smooth(t - 0.5),
        )
        c.restore()
    ring(c, x, y, r * ease(t * 1.9), 8, WHITE, 1 - clamp(t * 2))
