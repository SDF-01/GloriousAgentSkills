#!/usr/bin/env python3
"""Fail if a /gas-eng- skill drifts from the engineering pack contract.

Checks every SKILL.md under packs/domains/engineering/: frontmatter name equals the
folder, description starts with "Use for /<name>.", a matching
.cursor/commands/<name>.md points at the skill, backtick links to gas-eng-*
names resolve, each skill is listed in its router (sub-pack ENGAGE.md, or the
parent ENGAGE.md for top-level skills), a Checklist and a Sources section with
at least one URL exist, and no em dash appears. docs/ENGINEERING.md must match the
generated text.

Run from anywhere:

    python3 packs/domains/engineering/validate_pack.py
    python3 packs/domains/engineering/validate_pack.py --docs   # also rewrite docs/ENGINEERING.md
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PACK = ROOT / "packs" / "domains" / "engineering"
COMMANDS = ROOT / ".cursor" / "commands"
DOCS = ROOT / "docs" / "ENGINEERING.md"
LINK = re.compile(r"`(gas-eng-[a-z0-9-]+)`")
NAME = re.compile(r"^name:\s*(\S+)\s*$", re.M)
DESC = re.compile(r"^description:\s*(.+)\s*$", re.M)
URL = re.compile(r"https?://\S+")
TOP = "skills"
SUBPACKS = [
    (TOP, "Always-on entry"),
    ("prompt", "Prompt engineering and prompt support"),
    ("de-slop", "De-slop: every form factor"),
]


def sub_of(path: Path) -> str:
    return path.relative_to(PACK).parts[0]


def collect() -> tuple[dict[str, Path], dict[str, str], list[str]]:
    errors: list[str] = []
    skills: dict[str, Path] = {}
    bodies: dict[str, str] = {}
    descs: dict[str, str] = {}
    for path in sorted(PACK.rglob("SKILL.md")):
        text = path.read_text(encoding="utf-8")
        name_match = NAME.search(text)
        desc_match = DESC.search(text)
        if not name_match or not desc_match:
            errors.append(f"{path}: missing name or description")
            continue
        name = name_match.group(1)
        desc = desc_match.group(1).strip()
        if not name.startswith("gas-eng-"):
            errors.append(f"{path}: name {name} must start with gas-eng-")
        if name in skills:
            errors.append(f"{name}: duplicate skill name")
        if path.parent.name != name:
            errors.append(f"{path}: folder {path.parent.name} != name {name}")
        if not desc.startswith(f"Use for /{name}."):
            errors.append(f"{name}: description must start with Use for /{name}.")
        if desc in descs.values():
            errors.append(f"{name}: duplicate description")
        if "\u2014" in text:
            errors.append(f"{name}: em dash in body")
        if "## Checklist" not in text:
            errors.append(f"{name}: no Checklist section")
        if "## Sources" not in text:
            errors.append(f"{name}: no Sources section")
        elif not URL.search(text.split("## Sources", 1)[1]):
            errors.append(f"{name}: Sources section has no URL")
        command = COMMANDS / f"{name}.md"
        rel = path.relative_to(ROOT).as_posix()
        if not command.exists():
            errors.append(f"{name}: missing command file")
        else:
            command_text = command.read_text(encoding="utf-8")
            if desc not in command_text:
                errors.append(f"{name}: command description does not match the skill")
            if rel not in command_text:
                errors.append(f"{name}: command does not point at {rel}")
        skills[name] = path
        bodies[name] = text
        descs[name] = desc
    return skills, bodies, errors


def main() -> int:
    skills, bodies, errors = collect()
    parent = (PACK / "ENGAGE.md").read_text(encoding="utf-8")
    known = {sub for sub, _ in SUBPACKS}
    for name, path in skills.items():
        for link in LINK.findall(bodies[name]):
            if link not in skills:
                errors.append(f"{name}: unknown skill link {link}")
        sub = sub_of(path)
        if sub not in known:
            errors.append(f"{name}: sub-pack {sub} is not in SUBPACKS")
            continue
        engage_path = PACK / "ENGAGE.md" if sub == TOP else PACK / sub / "ENGAGE.md"
        engage = engage_path.read_text(encoding="utf-8") if engage_path.exists() else ""
        if f"`{name}`" not in engage:
            errors.append(f"{name}: not listed in {engage_path.relative_to(PACK)}")
    for sub, _title in SUBPACKS:
        if sub == TOP:
            continue
        if f"`{sub}/ENGAGE.md`" not in parent:
            errors.append(f"engineering ENGAGE.md does not list `{sub}/ENGAGE.md`")
        engage_path = PACK / sub / "ENGAGE.md"
        if not engage_path.exists():
            errors.append(f"{sub}/ENGAGE.md is missing")
            continue
        for link in LINK.findall(engage_path.read_text(encoding="utf-8")):
            if link not in skills:
                errors.append(f"{sub}/ENGAGE.md: unknown skill link {link}")
    for extra in ("ENGAGE.md", "GETTING-STARTED.md", "rules/engineering-domain.mdc", "rules/gas-eng-prompt-refiner.mdc", "rules/gas-eng-de-slop.mdc", "agents/engineer-specialist.md"):
        target = PACK / extra
        if not target.exists():
            errors.append(f"{extra} is missing")
            continue
        for link in LINK.findall(target.read_text(encoding="utf-8")):
            if link not in skills:
                errors.append(f"{extra}: unknown skill link {link}")

    if "--docs" in sys.argv and not errors:
        DOCS.write_text(render_docs(skills, bodies), encoding="utf-8")
        print(f"wrote {DOCS.relative_to(ROOT)}")
    elif not DOCS.exists():
        errors.append("docs/ENGINEERING.md is missing; rerun with --docs")
    elif DOCS.read_text(encoding="utf-8") != render_docs(skills, bodies):
        errors.append("docs/ENGINEERING.md is stale; rerun with --docs")

    if errors:
        print(f"{len(errors)} engineering pack error(s):", file=sys.stderr)
        for line in errors:
            print(line, file=sys.stderr)
        return 1
    print(f"ok {len(skills)} gas-eng skills")
    return 0


def purpose(desc: str, name: str) -> str:
    return desc[len(f"Use for /{name}."):].strip().replace("|", "/")


def render_docs(skills: dict[str, Path], bodies: dict[str, str]) -> str:
    lines = [
        "# Engineering: prompt refinement and de-slop skills",
        "",
        "Generated by `python3 packs/domains/engineering/validate_pack.py --docs`. Do not edit by hand.",
        "",
        f"{len(skills)} `/gas-eng-` skills in {len(SUBPACKS) - 1} sub-packs plus one always-on entry skill. Router: [`packs/domains/engineering/ENGAGE.md`](../packs/domains/engineering/ENGAGE.md).",
        "",
        "Each skill is invoked as `/gas-eng-<topic>`. The folder, the frontmatter `name`, and `.cursor/commands/<name>.md` match. Every skill has a workflow, pitfalls or rules, a checklist, and a Sources section. `gas-eng-mode`, `gas-eng-prompt-refiner`, and `gas-eng-de-slop` run on every turn through `alwaysApply: true` rules (Cursor) and a `UserPromptSubmit` hook (Claude Code); see [`GETTING-STARTED.md`](../packs/domains/engineering/GETTING-STARTED.md).",
        "",
    ]
    for sub, title in SUBPACKS:
        rows = sorted(name for name, path in skills.items() if sub_of(path) == sub)
        router = "ENGAGE.md" if sub == TOP else f"{sub}/ENGAGE.md"
        lines.append(f"## {title}")
        lines.append("")
        lines.append(f"{len(rows)} skills. Router: [`{router}`](../packs/domains/engineering/{router}).")
        lines.append("")
        lines.append("| Skill | Use when |")
        lines.append("|---|---|")
        for name in rows:
            desc = DESC.search(bodies[name]).group(1).strip()
            lines.append(f"| `/{name}` | {purpose(desc, name)} |")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


if __name__ == "__main__":
    sys.exit(main())
