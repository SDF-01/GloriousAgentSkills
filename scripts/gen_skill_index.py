#!/usr/bin/env python3
"""Regenerate the skill overview table and docs/SKILLS.md from packs/.

Counts are SKILL.md files on disk, not unique names. The runtime archive
and the SolidWorks Agent tree repeat many names that also live elsewhere.

    python3 scripts/gen_skill_index.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACKS = ROOT / "packs"
COMMANDS = ROOT / ".cursor" / "commands"
SKILLS_DOC = ROOT / "docs" / "SKILLS.md"
README = ROOT / "README.md"
TABLE_START = "<!-- SKILL_INDEX_TABLE_START -->"
TABLE_END = "<!-- SKILL_INDEX_TABLE_END -->"

# More specific roots first is unnecessary: these prefixes do not overlap.
GROUPS = [
    {
        "id": "platform",
        "title": "Platform",
        "root": "packs/canonical",
        "blurb": "Shared engineering standards for security, git, testing, and deployment.",
        "href": "packs/canonical",
        "equip": "`standard`, and every profile except `minimal`, copies eight of these. The rest are `--extra`.",
    },
    {
        "id": "aws",
        "title": "AWS",
        "root": "packs/domains/aws",
        "blurb": "CDK, IAM, compute, serverless, and Bedrock.",
        "href": "packs/domains/aws/ENGAGE.md",
        "equip": "`aws`",
    },
    {
        "id": "superpowers",
        "title": "Superpowers",
        "root": "packs/domains/superpowers",
        "blurb": "Planning, test-driven development, and debugging workflows.",
        "href": "packs/domains/superpowers/ENGAGE.md",
        "equip": "No profile. `/equip-inspect` may suggest extras.",
    },
    {
        "id": "ui-ux",
        "title": "UI/UX",
        "root": "packs/domains/ui-ux",
        "blurb": "Interface design, accessibility, and responsive layout.",
        "href": "packs/domains/ui-ux/ENGAGE.md",
        "equip": "`frontend` and `fullstack`",
    },
    {
        "id": "gamedev",
        "title": "Gamedev",
        "root": "packs/domains/gamedev",
        "blurb": "Unity, Unreal, Godot, Roblox, and web game skills.",
        "href": "packs/domains/gamedev/ENGAGE.md",
        "equip": "`gamedev`",
    },
    {
        "id": "coding",
        "title": "Coding",
        "root": "packs/domains/coding",
        "blurb": "Language choice, coding-loop speed, measure-first performance engineering, and research-grade methods.",
        "href": "packs/domains/coding/ENGAGE.md",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "robotics",
        "title": "Robotics",
        "root": "packs/domains/robotics",
        "blurb": "Adafruit, Arduino, Raspberry Pi, and general robot loops.",
        "href": "packs/domains/robotics/ENGAGE.md",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "algorithms",
        "title": "Algorithms",
        "root": "packs/domains/algorithms",
        "blurb": "Algorithm selection, pathfinding, dynamic programming, and estimation.",
        "href": "packs/domains/algorithms/ENGAGE.md",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "computer-vision",
        "title": "Computer vision",
        "root": "packs/domains/computer-vision",
        "blurb": "OpenCV, training, deployment, and frontier vision-model design.",
        "href": "packs/domains/computer-vision/ENGAGE.md",
        "equip": "`computer-vision`, or `-AllComputerVision` / `--all-computer-vision` for every skill.",
    },
    {
        "id": "design",
        "title": "Design",
        "root": "packs/domains/design",
        "blurb": "React, shadcn, Tailwind, visual and interaction design, Apple HIG, 3D web, art direction, architecture principles, human-centered design, and design systems.",
        "href": "packs/domains/design/ENGAGE.md",
        "equip": "No profile. Install a named skill with `--extra gas-design-<topic>`.",
        "highlight": "design",
    },
    {
        "id": "engineering",
        "title": "Engineering",
        "root": "packs/domains/engineering",
        "blurb": "Engineer developmental skills that run on every turn: prompt refinement into agentic-development terms, prompt engineering and agent briefs, and de-slop for every form factor.",
        "href": "packs/domains/engineering/ENGAGE.md",
        "equip": "`engineer`, or `--extra gas-eng-<topic>` for one skill.",
        "highlight": "engineering",
    },
    {
        "id": "claude-templates",
        "title": "Claude templates",
        "root": "packs/domains/claude-templates",
        "blurb": "Specialist catalog used from Cursor. The folder name is historical.",
        "href": "packs/domains/claude-templates/ENGAGE.md",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "cad",
        "title": "CAD router",
        "root": "packs/domains/cad",
        "blurb": "Router for SolidCraft, SolidWorks, and Fusion, plus the 31 /gas-cad-scifi sci-fi hard-surface design skills for CAD and Blender. The other skill files are the specialty rows below.",
        "href": "packs/domains/cad/ENGAGE.md",
        "equip": "`cad` writes a bridge rule and does not copy the specialty trees.",
    },
    {
        "id": "solidcraft",
        "title": "SolidCraft",
        "root": "packs/harvested/skills/SolidCraft",
        "blurb": "SolidCraft parametric CAD methodology.",
        "href": "packs/harvested/skills/SolidCraft",
        "equip": "Not copied by `/equip`. Open from the pack after sync.",
    },
    {
        "id": "solidworks",
        "title": "SolidWorks Agent",
        "root": "packs/harvested/skills/SolidWorks Agent",
        "blurb": "SolidWorks Agent methodology. Most names also exist in the SolidCraft tree.",
        "href": "packs/harvested/skills/SolidWorks Agent",
        "equip": "Not copied by `/equip`. Open from the pack after sync.",
    },
    {
        "id": "fritzing",
        "title": "Fritzing",
        "root": "packs/harvested/skills/Fritzing",
        "blurb": "Breadboard and electronics schematic harness.",
        "href": "packs/harvested/skills/Fritzing",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "rea",
        "title": "Reverse Engineer Anything",
        "root": "packs/harvested/skills/Reverse Engineer Anything",
        "blurb": "Local reverse-engineering workflows.",
        "href": "packs/harvested/skills/Reverse Engineer Anything",
        "equip": "No profile. Install a named skill with `--extra`.",
    },
    {
        "id": "runtimes",
        "title": "Runtime archive",
        "root": "packs/runtimes",
        "blurb": "Claude template archive for non-Cursor adapters. Most names also exist under Claude templates.",
        "href": "packs/runtimes",
        "equip": "Not installed by `/equip`.",
    },
]


def parse_frontmatter(text: str) -> dict[str, str]:
    text = text.lstrip("\ufeff")
    if not text.startswith("---"):
        return {}
    end = text.find("\n---", 3)
    if end < 0:
        return {}
    data: dict[str, str] = {}
    current = None
    buf: list[str] = []
    for line in text[4:end].splitlines():
        match = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if match and not line.startswith(" "):
            if current:
                data[current] = " ".join(buf).strip()
            current = match.group(1)
            buf = [match.group(2)]
        elif current and (line.startswith(" ") or line.startswith("\t")):
            buf.append(line.strip())
    if current:
        data[current] = " ".join(buf).strip()
    return data


def clean(value: str) -> str:
    value = value.strip().strip("\"'")
    value = value.replace("\u2014", ": ").replace("|", "/")
    value = re.sub(r"\s+", " ", value)
    return value


def purpose_from(text: str, meta: dict[str, str], name: str) -> str:
    raw = clean(meta.get("description", ""))
    prefix = f"Use for /{name}."
    if raw.startswith(prefix):
        raw = raw[len(prefix):].strip()
    if raw:
        sentence = re.split(r"(?<=[.!?])\s", raw, maxsplit=1)[0]
        return sentence[:240]
    body = text.lstrip("\ufeff")
    if body.startswith("---"):
        end = body.find("\n---", 3)
        body = body[end + 4:] if end >= 0 else body
    for line in body.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("```"):
            if line.startswith("#"):
                return clean(line.lstrip("#").strip())[:240]
            continue
        return clean(line)[:240]
    return "No description in the skill file."


def collect(group: dict) -> list[tuple[str, str, bool]]:
    base = ROOT / group["root"]
    rows = []
    if not base.exists():
        return rows
    commands = {p.stem for p in COMMANDS.glob("*.md")}
    for path in sorted(base.rglob("SKILL.md")):
        text = path.read_text(encoding="utf-8", errors="replace")
        meta = parse_frontmatter(text)
        name = clean(meta.get("name", "")) or path.parent.name
        rows.append((name, purpose_from(text, meta, name), name in commands))
    return rows


def skill_cell(name: str, has_command: bool) -> str:
    if has_command:
        return f"`/{name}`"
    return f"`{name}`"


def render_skills_md(grouped: list[tuple[dict, list]]) -> str:
    total = sum(len(rows) for _, rows in grouped)
    lines = [
        "# Skill index",
        "",
        '<p align="center"><img src="../assets/headers/overview.svg" alt="Skill overview" width="100%"></p>',
        "",
        "Generated by `scripts/gen_skill_index.py`. Do not edit this file by hand.",
        "",
        f"{total} `SKILL.md` files under `packs/`. The count is files, not unique names. The SolidWorks Agent tree repeats most SolidCraft names, and the runtime archive repeats most Claude template names.",
        "",
        "A slash command is shown only when `.cursor/commands/<name>.md` exists. Other skills are invoked by the name in their frontmatter.",
        "",
    ]
    for group, rows in grouped:
        lines.append(f'<p align="center"><img src="../assets/headers/pack-{group["id"]}.svg" alt="" width="100%"></p>')
        lines.append("")
        lines.append(f"## {group['title']}")
        lines.append("")
        lines.append(f"<a id=\"{group['id']}\"></a>")
        lines.append("")
        lines.append(f"{len(rows)} skills. {group['blurb']}")
        lines.append("")
        if not rows:
            lines.append("No `SKILL.md` files in this folder.")
            lines.append("")
            continue
        lines.append("<details>")
        lines.append(f"<summary>{group['title']} ({len(rows)})</summary>")
        lines.append("")
        lines.append("| Skill | Purpose |")
        lines.append("|---|---|")
        for name, purpose, has_command in rows:
            lines.append(f"| {skill_cell(name, has_command)} | {purpose} |")
        lines.append("")
        lines.append("</details>")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def render_table(grouped: list[tuple[dict, list]]) -> str:
    from gen_readme_art import PALETTE, shield
    total = sum(len(rows) for _, rows in grouped)
    lines = [
        '<p align="center"><img src="assets/headers/overview.svg" alt="Skill overview" width="100%"></p>',
        "",
        "## Skill overview",
        "",
        f"{total} `SKILL.md` files under `packs/`. Open a row's list in [`docs/SKILLS.md`](docs/SKILLS.md).",
        "",
        "> [!NOTE]",
        "> SolidWorks Agent repeats most SolidCraft names. The runtime archive repeats most Claude template names. The total counts files, so those copies are included twice.",
        "",
        "| | Pack | What it covers | Folder | Equip |",
        "|---|---|---|---|---|",
    ]
    for group, rows in grouped:
        color = PALETTE.get(group["id"], "#7C5CFF")
        badge = shield(group["title"], str(len(rows)), color)
        dot = f'<img src="assets/dots/{group["id"]}.svg" alt="" width="16" height="16">'
        link = f"[`{group['root']}`]({group['href']})"
        index = f"[list](docs/SKILLS.md#{group['id']})"
        if group.get("highlight"):
            index = f"[highlight](#{group['highlight']}) and [list](docs/SKILLS.md#{group['id']})"
        if group["id"] == "computer-vision":
            index = "[highlight](#computer-vision) and [list](docs/SKILLS.md#computer-vision)"
        if group["id"] == "coding":
            index = "[highlight](#coding-performance-and-research) and [list](docs/SKILLS.md#coding)"
        lines.append(
            f"| {dot} | <img alt=\"{group['title']} {len(rows)}\" src=\"{badge}\"> | {group['blurb']} {index} | {link} | {group['equip']} |"
        )
    lines.append("")
    lines.append('<p align="center"><img src="assets/stats.svg" alt="Skill counts by pack" width="100%"></p>')
    lines.append("")
    return "\n".join(lines)


def render_layout() -> str:
    return """## Repo layout

Source of truth is `packs/`. The live Cursor tree is `.cursor/` (generate it with `scripts/sync-cursor-live.ps1`, and do not pass `-SkipHarvested`). Engineer briefing: [`docs/GloriousAgentSkills-Engineer-Report.pdf`](docs/GloriousAgentSkills-Engineer-Report.pdf). License: MIT.

Open this repo, or an equipped app, in Cursor. The agent reads `.cursor/rules`, discovers skills, and follows routing.
"""


def splice_badges(total: int, cv: int, design: int = 0) -> None:
    from gen_readme_art import badge_row
    text = README.read_text(encoding="utf-8")
    start = "<!-- BADGES_START -->"
    end = "<!-- BADGES_END -->"
    if start not in text or end not in text:
        raise SystemExit("README is missing badge markers")
    block = f"{start}\n{badge_row(total, cv, design)}\n{end}"
    text = text[:text.index(start)] + block + text[text.index(end) + len(end):]
    README.write_text(text, encoding="utf-8")


def splice_readme(table: str, layout: str) -> None:
    readme = README.read_text(encoding="utf-8")
    block = TABLE_START + "\n" + table + "\n" + layout + "\n" + TABLE_END + "\n"
    if TABLE_START in readme and TABLE_END in readme:
        pre, rest = readme.split(TABLE_START, 1)
        _, post = rest.split(TABLE_END, 1)
        readme = pre + block + post.lstrip("\n")
    else:
        start = readme.find("# GloriousAgentSkills by SDF-01")
        end = readme.find("## Easy install (npx)")
        if start < 0 or end < 0:
            raise SystemExit("README markers for the old summary were not found")
        readme = readme[:start] + block + "\n" + readme[end:]
    if "\u2014" in block:
        raise SystemExit("generated overview contains an em dash")
    README.write_text(readme, encoding="utf-8")


def main() -> None:
    import sys
    sys.path.insert(0, str(ROOT / "scripts"))
    grouped = []
    seen = 0
    for group in GROUPS:
        rows = collect(group)
        grouped.append((group, rows))
        seen += len(rows)
    on_disk = list(PACKS.rglob("SKILL.md"))
    if seen != len(on_disk):
        covered = set()
        for group, _rows in grouped:
            covered.add(group["root"])
        missing = []
        for path in on_disk:
            rel = path.relative_to(ROOT).as_posix()
            if not any(rel.startswith(prefix + "/") or rel.startswith(prefix) for prefix in covered):
                missing.append(rel)
        raise SystemExit(
            f"counted {seen} skills in groups but found {len(on_disk)} files. "
            f"unassigned sample: {missing[:8]}"
        )
    import importlib.util
    art_spec = importlib.util.spec_from_file_location(
        "gen_readme_art", ROOT / "scripts" / "gen_readme_art.py"
    )
    art = importlib.util.module_from_spec(art_spec)
    art_spec.loader.exec_module(art)
    art.write_assets([
        (group["id"], group["title"], len(rows), art.PALETTE.get(group["id"], "#7C5CFF"))
        for group, rows in grouped
    ])
    SKILLS_DOC.parent.mkdir(parents=True, exist_ok=True)
    SKILLS_DOC.write_text(render_skills_md(grouped), encoding="utf-8")
    splice_readme(render_table(grouped), "")
    cv = next(len(rows) for group, rows in grouped if group["id"] == "computer-vision")
    design = next(len(rows) for group, rows in grouped if group["id"] == "design")
    splice_badges(seen, cv, design)
    print(f"wrote {SKILLS_DOC} and updated {README} ({seen} skills)")


if __name__ == "__main__":
    main()
