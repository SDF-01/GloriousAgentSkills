#!/usr/bin/env python3
"""Palette and README art. Regenerate with:

    python3 scripts/gen_readme_art.py

gen_skill_index.py calls this after it counts SKILL.md files.
"""
from __future__ import annotations

import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]


def _font_dir() -> str:
    """DejaVu Sans Mono: system path on Linux, else the copy bundled with matplotlib."""
    linux = "/usr/share/fonts/truetype/dejavu"
    if os.path.exists(os.path.join(linux, "DejaVuSansMono.ttf")):
        return linux
    try:
        import matplotlib
        return os.path.join(os.path.dirname(matplotlib.__file__), "mpl-data", "fonts", "ttf")
    except ImportError:
        return linux


FONT = os.path.join(_font_dir(), "DejaVuSansMono-Bold.ttf")
FONT_REG = os.path.join(_font_dir(), "DejaVuSansMono.ttf")

# Violet, magenta, orange from the banner, plus teal, green, and gold.
PALETTE = {
    "platform": "#7C5CFF",
    "aws": "#F5A524",
    "superpowers": "#E8C547",
    "ui-ux": "#FF6B9D",
    "gamedev": "#A855F7",
    "coding": "#E040FB",
    "robotics": "#3DD68C",
    "algorithms": "#2DD4BF",
    "computer-vision": "#22D3EE",
    "design": "#F0ABFC",
    "engineering": "#E2E8F0",
    "claude-templates": "#60A5FA",
    "cad": "#FF8A3D",
    "solidcraft": "#FF7A45",
    "solidworks": "#F0B429",
    "fritzing": "#A3E635",
    "rea": "#FB7185",
    "runtimes": "#818CF8",
    "welcome": "#C084FC",
    "quick-start": "#22D3EE",
    "overview": "#E040FB",
    "equip": "#F5A524",
    "repo-layout": "#A78BFA",
    "contributing": "#3DD68C",
    "license": "#E8C547",
    "coding-research": "#E040FB",
}

SECTIONS = [
    ("welcome", "WELCOME"),
    ("quick-start", "QUICK START"),
    ("overview", "SKILL OVERVIEW"),
    ("equip", "EQUIP"),
    ("design", "DESIGN"),
    ("engineering", "ENGINEERING"),
    ("computer-vision", "COMPUTER VISION"),
    ("coding-research", "CODING: SPEED AND RESEARCH"),
    ("repo-layout", "REPO LAYOUT"),
    ("contributing", "CONTRIBUTING"),
    ("license", "LICENSE"),
]

# Sub-pack chips stay inside the teal family.
CV_GROUPS = [
    "applied", "improve", "foundation", "tasks", "data", "geometry",
    "recipes", "generative", "effects", "evals", "video", "training",
    "ocr", "runtimes", "verticals", "adapters", "deploy", "spatial",
    "governance", "frontier",
]


def hex_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def shield(label: str, message: str, color: str, style: str = "flat-square") -> str:
    def enc(text: str) -> str:
        return (
            str(text)
            .replace("/", "%2F")
            .replace("-", "--")
            .replace("_", "__")
            .replace(" ", "_")
        )
    paint = color.lstrip("#")
    return (
        f"https://img.shields.io/badge/{enc(label)}-{enc(message)}-{paint}"
        f"?style={style}&labelColor=16141f"
    )


def badge_row(total: int, cv: int, design: int = 0) -> str:
    items = [
        (shield("skills", str(total), PALETTE["platform"], "for-the-badge"), f"{total} skills"),
        (shield("computer vision", str(cv), PALETTE["computer-vision"], "for-the-badge"), f"{cv} computer vision skills"),
        *([(shield("design", str(design), PALETTE["design"], "for-the-badge"), f"{design} design skills")] if design else []),
        (shield("license", "MIT", PALETTE["license"], "for-the-badge"), "MIT license"),
        ("https://img.shields.io/badge/node-%3E%3D18-3DD68C?style=for-the-badge&labelColor=16141f", "Node 18 or newer"),
        (shield("Cursor", "first", PALETTE["gamedev"], "for-the-badge"), "Cursor first"),
        (shield("profiles", "8", PALETTE["aws"], "for-the-badge"), "8 profiles"),
    ]
    imgs = "\n".join(
        f'  <img alt="{alt}" src="{url}">'
        for url, alt in items
    )
    return f'<p align="center">\n{imgs}\n</p>'


def _header_svg(title: str, color: str, width: int = 1200, height: int = 120) -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{title}">
  <rect width="{width}" height="{height}" fill="#08080e"/>
  <rect x="8" y="10" width="{width - 16}" height="{height - 20}" rx="18" fill="#101018" stroke="#3a344e"/>
  <rect x="8" y="10" width="10" height="{height - 20}" rx="5" fill="{color}"/>
  <g fill="{color}">
    <circle cx="58" cy="36" r="3"/><circle cx="72" cy="36" r="3"/><circle cx="86" cy="36" r="3"/>
    <circle cx="58" cy="50" r="3"/><circle cx="72" cy="50" r="4"/><circle cx="86" cy="50" r="3"/>
    <circle cx="58" cy="64" r="3"/><circle cx="72" cy="64" r="3"/><circle cx="86" cy="64" r="3"/>
    <circle cx="58" cy="84" r="2"/><circle cx="86" cy="84" r="2"/>
  </g>
  <text x="112" y="74" fill="{color}" font-family="DejaVu Sans Mono, ui-monospace, monospace" font-size="36" font-weight="700">{title}</text>
</svg>
'''


def _header_png(title: str, color: str, width: int = 1200, height: int = 120) -> Image.Image:
    img = Image.new("RGB", (width, height), (8, 8, 14))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((8, 10, width - 8, height - 10), radius=18, fill=(16, 16, 24), outline=(58, 52, 78), width=2)
    rgb = hex_rgb(color)
    draw.rounded_rectangle((8, 10, 18, height - 10), radius=5, fill=rgb)
    for x, y, r in (
        (58, 36, 3), (72, 36, 3), (86, 36, 3),
        (58, 50, 3), (72, 50, 4), (86, 50, 3),
        (58, 64, 3), (72, 64, 3), (86, 64, 3),
        (58, 84, 2), (86, 84, 2),
    ):
        draw.ellipse((x - r, y - r, x + r, y + r), fill=rgb)
    font = ImageFont.truetype(FONT, 36)
    draw.text((112, 42), title, font=font, fill=rgb)
    return img


def _stats_svg(rows: list[tuple[str, str, int]]) -> str:
    width, row_h, top = 1200, 36, 78
    height = top + row_h * len(rows) + 36
    peak = max((count for _, _, count in rows), default=1)
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="Skill counts by pack">',
        f'<rect width="{width}" height="{height}" rx="22" fill="#101018" stroke="#3a344e"/>',
        '<circle cx="36" cy="32" r="6" fill="#ff5f57"/>',
        '<circle cx="56" cy="32" r="6" fill="#febc2e"/>',
        '<circle cx="76" cy="32" r="6" fill="#28c840"/>',
        '<text x="600" y="38" text-anchor="middle" fill="#a8a4ba" font-family="DejaVu Sans Mono, ui-monospace, monospace" font-size="16">skills online</text>',
    ]
    for i, (title, color, count) in enumerate(rows):
        y = top + i * row_h
        bar = int(640 * (count / peak)) if peak else 0
        parts.append(f'<text x="24" y="{y + 18}" fill="#c4bed6" font-family="DejaVu Sans Mono, monospace" font-size="14">{title}</text>')
        parts.append(f'<rect x="300" y="{y + 6}" width="{bar}" height="16" rx="4" fill="{color}"/>')
        parts.append(f'<text x="980" y="{y + 18}" fill="{color}" font-family="DejaVu Sans Mono, monospace" font-size="14">{count}</text>')
    total = sum(count for _, _, count in rows)
    parts.append(f'<text x="600" y="{height - 16}" text-anchor="middle" fill="#78d2aa" font-family="DejaVu Sans Mono, monospace" font-size="16">{total} SKILL.md files</text>')
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def _stats_png(rows: list[tuple[str, str, int]]) -> Image.Image:
    width, row_h, top = 1200, 36, 78
    height = top + row_h * len(rows) + 36
    img = Image.new("RGB", (width, height), (16, 16, 24))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((0, 0, width - 1, height - 1), radius=22, outline=(58, 52, 78), width=2)
    for x, color in ((36, (255, 95, 87)), (56, (254, 188, 46)), (76, (40, 200, 64))):
        draw.ellipse((x - 6, 26, x + 6, 38), fill=color)
    font = ImageFont.truetype(FONT_REG, 14)
    title_font = ImageFont.truetype(FONT_REG, 16)
    draw.text((520, 24), "skills online", font=title_font, fill=(168, 164, 186))
    peak = max((count for _, _, count in rows), default=1)
    for i, (title, color, count) in enumerate(rows):
        y = top + i * row_h
        bar = int(640 * (count / peak)) if peak else 0
        draw.text((24, y + 4), title, font=font, fill=(196, 190, 214))
        draw.rounded_rectangle((300, y + 6, 300 + max(bar, 2), y + 22), radius=4, fill=hex_rgb(color))
        draw.text((980, y + 4), str(count), font=font, fill=hex_rgb(color))
    total = sum(count for _, _, count in rows)
    draw.text((470, height - 28), f"{total} SKILL.md files", font=title_font, fill=(120, 210, 170))
    return img


def write_assets(rows: list[tuple[str, str, int, str]]) -> None:
    """rows: id, title, count, color."""
    header_dir = ROOT / "assets" / "headers"
    header_dir.mkdir(parents=True, exist_ok=True)
    for key, title in SECTIONS:
        color = PALETTE[key]
        svg = _header_svg(title, color)
        (header_dir / f"{key}.svg").write_text(svg, encoding="utf-8")
        _header_png(title, color).save(header_dir / f"{key}.png", "PNG")
    for pack_id, title, _count, color in rows:
        (header_dir / f"pack-{pack_id}.svg").write_text(
            _header_svg(title.upper(), color, height=96),
            encoding="utf-8",
        )
        _header_png(title.upper(), color, height=96).save(header_dir / f"pack-{pack_id}.png", "PNG")
    for name in CV_GROUPS:
        color = PALETTE["computer-vision"]
        label = name.upper()
        svg = _header_svg(label, color, height=88)
        (header_dir / f"cv-{name}.svg").write_text(svg, encoding="utf-8")
    dot_dir = ROOT / "assets" / "dots"
    dot_dir.mkdir(parents=True, exist_ok=True)
    pack_ids = {row[0] for row in rows}
    for key, color in PALETTE.items():
        if key not in pack_ids:
            continue
        rgb = hex_rgb(color)
        dot = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        ImageDraw.Draw(dot).ellipse((1, 1, 14, 14), fill=rgb + (255,))
        dot.save(dot_dir / f"{key}.png", "PNG")
        (dot_dir / f"{key}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><circle cx="8" cy="8" r="7" fill="{color}"/></svg>\n',
            encoding="utf-8",
        )
    stats_rows = [(title, color, count) for _i, title, count, color in rows]
    (ROOT / "assets" / "stats.svg").write_text(_stats_svg(stats_rows), encoding="utf-8")
    _stats_png(stats_rows).save(ROOT / "assets" / "stats.png", "PNG")


def main() -> None:
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        "gen_skill_index", ROOT / "scripts" / "gen_skill_index.py"
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    rows = []
    for group in mod.GROUPS:
        count = len(mod.collect(group))
        color = PALETTE.get(group["id"], "#7C5CFF")
        rows.append((group["id"], group["title"], count, color))
    write_assets(rows)
    print(f"wrote headers and stats for {len(rows)} packs")


if __name__ == "__main__":
    main()
