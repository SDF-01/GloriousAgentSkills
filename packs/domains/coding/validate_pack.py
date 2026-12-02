#!/usr/bin/env python3
"""Fail if a /gas-code- skill drifts from the coding pack contract.

Only skills whose folder starts with ``gas-code-`` are checked. The older
``language-*`` and loop skills in ``skills/`` keep their original format.

Run from the repo root:

    python3 packs/domains/coding/validate_pack.py
    python3 packs/domains/coding/validate_pack.py --docs   # also rewrite docs/CODING.md
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PACK = ROOT / "packs" / "domains" / "coding"
COMMANDS = ROOT / ".cursor" / "commands"
DOCS = ROOT / "docs" / "CODING.md"
LINK = re.compile(r"`(gas-code-[a-z0-9-]+)`")
NAME = re.compile(r"^name:\s*(\S+)\s*$", re.M)
DESC = re.compile(r"^description:\s*(.+)\s*$", re.M)
SUBPACKS = [
    ("perf", "Performance method"),
    ("perf-lang", "Language and GPU performance"),
    ("build", "Build, CI, and test speed"),
    ("verify", "Research-grade verification"),
    ("numerics", "Numerics and scientific computing"),
    ("advanced-algorithms", "Advanced algorithms and data structures"),
    ("pl", "Types, compilers, and synthesis"),
    ("research", "Research engineering"),
    ("distributed", "Distributed systems theory in practice"),
]


def collect() -> tuple[dict[str, Path], dict[str, str], list[str]]:
    errors: list[str] = []
    skills: dict[str, Path] = {}
    bodies: dict[str, str] = {}
    for path in sorted(PACK.rglob("SKILL.md")):
        if not path.parent.name.startswith("gas-code-"):
            continue
        text = path.read_text(encoding="utf-8")
        name_match = NAME.search(text)
        desc_match = DESC.search(text)
        if not name_match or not desc_match:
            errors.append(f"{path}: missing name or description")
            continue
        name = name_match.group(1)
        desc = desc_match.group(1).strip()
        if name in skills:
            errors.append(f"{name}: duplicate skill name")
        if path.parent.name != name:
            errors.append(f"{path}: folder {path.parent.name} != name {name}")
        if not desc.startswith(f"Use for /{name}."):
            errors.append(f"{name}: description must start with Use for /{name}.")
        if "\u2014" in text:
            errors.append(f"{name}: em dash in body")
        if "Checklist" not in text and "Done when" not in text:
            errors.append(f"{name}: no Checklist or Done when")
        if "## Sources" not in text:
            errors.append(f"{name}: no Sources section")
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
    return skills, bodies, errors


def main() -> int:
    skills, bodies, errors = collect()
    parent = (PACK / "ENGAGE.md").read_text(encoding="utf-8")
    known_subpacks = {sub for sub, _ in SUBPACKS}
    for name, path in skills.items():
        for link in LINK.findall(bodies[name]):
            if link not in skills:
                errors.append(f"{name}: unknown skill link {link}")
        parts = path.relative_to(PACK).parts
        sub = parts[0]
        if sub not in known_subpacks:
            errors.append(f"{name}: sub-pack {sub} is not in SUBPACKS")
            continue
        engage_path = PACK / sub / "ENGAGE.md"
        engage = engage_path.read_text(encoding="utf-8") if engage_path.exists() else ""
        if f"`{name}`" not in engage:
            errors.append(f"{name}: not listed in {sub}/ENGAGE.md")
    for sub, _title in SUBPACKS:
        if f"`{sub}/ENGAGE.md`" not in parent:
            errors.append(f"coding ENGAGE.md does not list `{sub}/ENGAGE.md`")
        engage_path = PACK / sub / "ENGAGE.md"
        if engage_path.exists():
            for link in LINK.findall(engage_path.read_text(encoding="utf-8")):
                if link not in skills:
                    errors.append(f"{sub}/ENGAGE.md: unknown skill link {link}")
    for link in LINK.findall(parent):
        if link not in skills:
            errors.append(f"ENGAGE.md: unknown skill link {link}")

    if "--docs" in sys.argv and not errors:
        DOCS.write_text(render_docs(skills, bodies), encoding="utf-8")
        print(f"wrote {DOCS.relative_to(ROOT)}")
    elif DOCS.exists():
        if DOCS.read_text(encoding="utf-8") != render_docs(skills, bodies):
            errors.append("docs/CODING.md is stale; rerun with --docs")

    if errors:
        print(f"{len(errors)} coding pack error(s):", file=sys.stderr)
        for line in errors:
            print(line, file=sys.stderr)
        return 1
    print(f"ok {len(skills)} gas-code skills")
    return 0


def purpose(desc: str, name: str) -> str:
    text = desc[len(f"Use for /{name}."):].strip()
    return text.replace("|", "/")


def render_docs(skills: dict[str, Path], bodies: dict[str, str]) -> str:
    lines = [
        "# Coding: performance and research-grade skills",
        "",
        "Generated by `python3 packs/domains/coding/validate_pack.py --docs`. Do not edit by hand.",
        "",
        f"{len(skills)} `/gas-code-` skills in {len(SUBPACKS)} sub-packs. Router: [`packs/domains/coding/ENGAGE.md`](../packs/domains/coding/ENGAGE.md).",
        "",
        "Each skill is invoked as `/gas-code-<topic>`. The folder, the frontmatter `name`, and `.cursor/commands/<name>.md` match. Every skill ends with a checklist and a Sources section of official docs, papers, or books.",
        "",
    ]
    for sub, title in SUBPACKS:
        rows = sorted(
            (name for name, path in skills.items() if path.relative_to(PACK).parts[0] == sub)
        )
        lines.append(f"## {title}")
        lines.append("")
        lines.append(f"{len(rows)} skills. Router: [`{sub}/ENGAGE.md`](../packs/domains/coding/{sub}/ENGAGE.md).")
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
