#!/usr/bin/env python3
"""Render the GAS README banner as SVG and PNG.

    python3 scripts/gen_banner.py

The wordmark is a character grid, not a font outline. GitHub strips
color from fenced code, so the README embeds the SVG.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "assets"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

WIDTH = 1200
HEIGHT = 760
# Terminal window
WIN = (48, 36, 1152, 724)

# 6 by 7 bitmaps. 1 is ink.
GLYPHS = {
    "G": [
        "011110",
        "100001",
        "100000",
        "101110",
        "100001",
        "100001",
        "011110",
    ],
    "A": [
        "011110",
        "100001",
        "100001",
        "111111",
        "100001",
        "100001",
        "100001",
    ],
    "S": [
        "011111",
        "100000",
        "100000",
        "011110",
        "000001",
        "000001",
        "111110",
    ],
}


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def gradient(t: float) -> tuple[int, int, int]:
    """Violet, then magenta, then orange."""
    stops = (
        (0.0, (124, 92, 255)),
        (0.45, (224, 64, 251)),
        (1.0, (255, 138, 61)),
    )
    t = max(0.0, min(1.0, t))
    for i in range(len(stops) - 1):
        t0, c0 = stops[i]
        t1, c1 = stops[i + 1]
        if t <= t1 or i == len(stops) - 2:
            span = max(1e-6, t1 - t0)
            u = (t - t0) / span
            return tuple(int(lerp(c0[k], c1[k], u)) for k in range(3))
    return stops[-1][1]


def hex_color(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(*rgb)


def rounded_rect(draw: ImageDraw.ImageDraw, box, radius: int, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGBA", (WIDTH, HEIGHT), (8, 8, 14, 255))
    draw = ImageDraw.Draw(img)

    # Soft vignette
    vignette = Image.new("L", (WIDTH, HEIGHT), 0)
    vd = ImageDraw.Draw(vignette)
    vd.ellipse((-80, -120, WIDTH + 80, HEIGHT + 200), fill=180)
    vignette = vignette.filter(ImageFilter.GaussianBlur(80))
    shade = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    shade.putalpha(Image.eval(vignette, lambda p: int((255 - p) * 0.55)))
    img.alpha_composite(shade)
    draw = ImageDraw.Draw(img)

    # Window
    rounded_rect(draw, WIN, 22, (16, 16, 24, 255), outline=(58, 52, 78, 255), width=2)
    title_h = 52
    draw.rounded_rectangle(
        (WIN[0], WIN[1], WIN[2], WIN[1] + title_h + 16),
        radius=22,
        fill=(22, 22, 32, 255),
    )
    draw.rectangle((WIN[0], WIN[1] + title_h, WIN[2], WIN[1] + title_h + 20), fill=(22, 22, 32, 255))
    draw.line((WIN[0], WIN[1] + title_h, WIN[2], WIN[1] + title_h), fill=(48, 42, 68, 255), width=1)

    dots = ((78, 62, (255, 95, 87)), (102, 62, (254, 188, 46)), (126, 62, (40, 200, 64)))
    for x, y, color in dots:
        draw.ellipse((x - 7, y - 7, x + 7, y + 7), fill=color + (255,))

    title_font = ImageFont.truetype(FONT_REG, 18)
    title = "gas · glorious agent skills"
    tb = draw.textbbox((0, 0), title, font=title_font)
    tw = tb[2] - tb[0]
    draw.text(((WIDTH - tw) / 2, 50), title, font=title_font, fill=(168, 164, 186, 255))

    # Emblem: camera aperture in a dot matrix
    cx, cy = WIDTH / 2, 210
    emblem = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    ed = ImageDraw.Draw(emblem)
    dot_font = ImageFont.truetype(FONT_BOLD, 13)
    for ring, radius, ch, alpha in (
        (0, 16, "●", 240),
        (1, 32, "●", 220),
        (2, 50, "•", 200),
        (3, 68, "·", 170),
        (4, 86, "+", 130),
        (5, 104, "·", 100),
    ):
        count = 8 + ring * 10
        for i in range(count):
            ang = (i / count) * math.tau - math.pi / 2
            # Six aperture blades: skip a wedge so it reads as an iris, not a target.
            blade = (ang + math.pi) % (math.tau / 6)
            if ring > 0 and blade < 0.18:
                continue
            x = cx + math.cos(ang) * radius
            y = cy + math.sin(ang) * radius * 0.82
            t = (x - (cx - 100)) / 200
            color = gradient(t)
            ed.text((x, y), ch, font=dot_font, fill=color + (alpha,), anchor="mm")
    # Pupil
    ed.text((cx, cy), "●", font=ImageFont.truetype(FONT_BOLD, 22), fill=(20, 12, 32, 255), anchor="mm")
    glow = emblem.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(glow)
    img.alpha_composite(emblem)

    # Wordmark grid
    cell = 22
    gap = 40
    cols = 6
    rows = 7
    letter_w = cols * cell
    word_w = 3 * letter_w + 2 * gap
    origin_x = (WIDTH - word_w) / 2
    origin_y = 292
    glyph_font = ImageFont.truetype(FONT_BOLD, 30)

    def paint_word(target: Image.Image, dx: int, dy: int, shadow: bool) -> None:
        pen = ImageDraw.Draw(target)
        for li, ch in enumerate("GAS"):
            bitmap = GLYPHS[ch]
            lx = origin_x + li * (letter_w + gap)
            for r, row in enumerate(bitmap):
                for c, bit in enumerate(row):
                    if bit != "1":
                        continue
                    x = lx + c * cell + cell / 2
                    y = origin_y + r * cell + cell / 2
                    color = (18, 10, 28, 210) if shadow else gradient((x - origin_x) / word_w) + (255,)
                    pen.text((x + dx, y + dy), "█", font=glyph_font, fill=color, anchor="mm")

    shadow_layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    paint_word(shadow_layer, 0, 0, True)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(8))
    img.alpha_composite(shadow_layer, (4, 6))

    glow_layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    paint_word(glow_layer, 0, 0, False)
    soft = glow_layer.filter(ImageFilter.GaussianBlur(10))
    # Tint the blur toward the gradient by leaving the colored glyphs in the blur.
    img.alpha_composite(soft)
    img.alpha_composite(glow_layer)

    draw = ImageDraw.Draw(img)
    tag_font = ImageFont.truetype(FONT_REG, 18)
    tag = "◆  GLORIOUS AGENT SKILLS  ◆"
    # Manual tracking
    tracking = 3
    widths = [draw.textlength(ch, font=tag_font) for ch in tag]
    total = sum(widths) + tracking * (len(tag) - 1)
    x = (WIDTH - total) / 2
    y = 560
    for ch, w in zip(tag, widths):
        fill = (232, 214, 255, 255) if ch == "◆" else (196, 190, 214, 255)
        draw.text((x, y), ch, font=tag_font, fill=fill)
        x += w + tracking

    # Footer rule and status
    draw.line((120, 640, 1080, 640), fill=(64, 52, 88, 255), width=1)
    status_font = ImageFont.truetype(FONT_REG, 16)
    status = "skills online  ·  3,645 loaded  ·  ready to equip"
    sw = draw.textlength(status, font=status_font)
    draw.text(((WIDTH - sw) / 2, 662), status, font=status_font, fill=(120, 210, 170, 255))

    png_path = OUT_DIR / "gas-banner.png"
    img.convert("RGB").save(png_path, "PNG", optimize=True)
    svg_path = OUT_DIR / "gas-banner.svg"
    svg_path.write_text(build_svg(), encoding="utf-8")
    print(f"wrote {png_path} and {svg_path}")


def build_svg() -> str:
    """Crisp vector twin of the PNG layout, using the same grid."""
    cell = 22
    gap = 40
    cols = 6
    letter_w = cols * cell
    word_w = 3 * letter_w + 2 * gap
    origin_x = (WIDTH - word_w) / 2
    origin_y = 292
    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-label="GAS, Glorious Agent Skills">',
        "<defs>",
        '<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">',
        '<feGaussianBlur stdDeviation="6" result="b"/>',
        "<feMerge><feMergeNode in=\"b\"/><feMergeNode in=\"SourceGraphic\"/></feMerge>",
        "</filter>",
        '<linearGradient id="word" x1="0" y1="0" x2="1" y2="0">',
        '<stop offset="0" stop-color="#7c5cff"/>',
        '<stop offset="0.45" stop-color="#e040fb"/>',
        '<stop offset="1" stop-color="#ff8a3d"/>',
        "</linearGradient>",
        "</defs>",
        f'<rect width="{WIDTH}" height="{HEIGHT}" fill="#08080e"/>',
        f'<rect x="48" y="36" width="1104" height="688" rx="22" fill="#101018" stroke="#3a344e" stroke-width="2"/>',
        '<rect x="48" y="36" width="1104" height="52" rx="22" fill="#161620"/>',
        '<rect x="48" y="72" width="1104" height="16" fill="#161620"/>',
        '<line x1="48" y1="88" x2="1152" y2="88" stroke="#302844"/>',
        '<circle cx="78" cy="62" r="7" fill="#ff5f57"/>',
        '<circle cx="102" cy="62" r="7" fill="#febc2e"/>',
        '<circle cx="126" cy="62" r="7" fill="#28c840"/>',
        '<text x="600" y="68" text-anchor="middle" fill="#a8a4ba" font-family="DejaVu Sans Mono, ui-monospace, monospace" font-size="18">gas · glorious agent skills</text>',
    ]
    # Emblem rings
    cx, cy = 600, 210
    for ring, radius, ch, opacity in (
        (0, 16, "●", 0.95),
        (1, 32, "●", 0.9),
        (2, 50, "•", 0.8),
        (3, 68, "·", 0.65),
        (4, 86, "+", 0.5),
        (5, 104, "·", 0.38),
    ):
        count = 8 + ring * 10
        for i in range(count):
            ang = (i / count) * math.tau - math.pi / 2
            blade = (ang + math.pi) % (math.tau / 6)
            if ring > 0 and blade < 0.18:
                continue
            x = cx + math.cos(ang) * radius
            y = cy + math.sin(ang) * radius * 0.82
            color = hex_color(gradient((x - (cx - 100)) / 200))
            parts.append(
                f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" dominant-baseline="central" '
                f'fill="{color}" fill-opacity="{opacity}" font-family="DejaVu Sans Mono, monospace" font-size="13" font-weight="700">{ch}</text>'
            )
    parts.append(
        '<text x="600" y="210" text-anchor="middle" dominant-baseline="central" fill="#140c20" font-family="DejaVu Sans Mono, monospace" font-size="22" font-weight="700">●</text>'
    )
    parts.append('<g filter="url(#glow)">')
    for li, ch in enumerate("GAS"):
        lx = origin_x + li * (letter_w + gap)
        for r, row in enumerate(GLYPHS[ch]):
            for c, bit in enumerate(row):
                if bit != "1":
                    continue
                x = lx + c * cell + cell / 2
                y = origin_y + r * cell + cell / 2 + 8
                parts.append(
                    f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" fill="url(#word)" '
                    f'font-family="DejaVu Sans Mono, monospace" font-size="30" font-weight="700">█</text>'
                )
    parts.append("</g>")
    parts.append(
        '<text x="600" y="590" text-anchor="middle" fill="#c4bed6" font-family="DejaVu Sans Mono, monospace" font-size="18" letter-spacing="3">◆  GLORIOUS AGENT SKILLS  ◆</text>'
    )
    parts.append('<line x1="120" y1="640" x2="1080" y2="640" stroke="#403458"/>')
    parts.append(
        '<text x="600" y="678" text-anchor="middle" fill="#78d2aa" font-family="DejaVu Sans Mono, monospace" font-size="16">skills online  ·  3,645 loaded  ·  ready to equip</text>'
    )
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


if __name__ == "__main__":
    main()
