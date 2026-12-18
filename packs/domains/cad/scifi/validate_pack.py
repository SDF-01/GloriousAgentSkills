#!/usr/bin/env python3
"""Fail if a /gas-cad-scifi skill drifts from the pack contract.

Checks every SKILL.md under packs/domains/cad/scifi/skills/: frontmatter name
equals the folder, description starts with "Use for /<name>.", a matching
.cursor/commands/<name>.md and .claude/skills/<name>/SKILL.md point at the
skill, backtick links to gas-cad-scifi names resolve, each skill is listed in
ENGAGE.md, a Checklist and a Sources section with a URL exist, and no em dash
appears.

    python3 packs/domains/cad/scifi/validate_pack.py
    python3 packs/domains/cad/scifi/validate_pack.py --write-wrappers
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
PACK = ROOT / "packs" / "domains" / "cad" / "scifi"
COMMANDS = ROOT / ".cursor" / "commands"
CLAUDE = ROOT / ".claude" / "skills"
LINK = re.compile(r"`(gas-cad-scifi[a-z0-9-]*)`")
NAME = re.compile(r"^name:\s*(\S+)\s*$", re.M)
DESC = re.compile(r"^description:\s*(.+)\s*$", re.M)
URL = re.compile(r"https?://\S+")


def command_text(name: str, desc: str, rel: str) -> str:
    return (
        f"---\ndescription: {desc}\n---\n\n# /{name}\n\n"
        f"Open and follow `{rel}`.\n\n"
        "Router and load order: `packs/domains/cad/scifi/ENGAGE.md`. "
        "Open only the skills it names for the current pass.\n"
    )


def claude_text(name: str, desc: str, rel: str) -> str:
    return (
        f"---\nname: {name}\ndescription: {desc}\n---\n\n# /{name}\n\n"
        f"Open and follow `{rel}` (path from the repository root).\n\n"
        "Router and load order: `packs/domains/cad/scifi/ENGAGE.md`. "
        "Open only the skills it names for the current pass.\n"
    )


def main() -> int:
    write = "--write-wrappers" in sys.argv
    errors: list[str] = []
    skills: dict[str, str] = {}
    engage = (PACK / "ENGAGE.md").read_text(encoding="utf-8")
    for path in sorted((PACK / "skills").glob("*/SKILL.md")):
        text = path.read_text(encoding="utf-8")
        n, d = NAME.search(text), DESC.search(text)
        if not n or not d:
            errors.append(f"{path}: missing name or description")
            continue
        name, desc = n.group(1), d.group(1).strip()
        rel = path.relative_to(ROOT).as_posix()
        if not name.startswith("gas-cad-scifi"):
            errors.append(f"{name}: must start with gas-cad-scifi")
        if path.parent.name != name:
            errors.append(f"{path}: folder != name {name}")
        if not desc.startswith(f"Use for /{name}."):
            errors.append(f"{name}: description must start with Use for /{name}.")
        if "\u2014" in text:
            errors.append(f"{name}: em dash")
        if "## Checklist" not in text:
            errors.append(f"{name}: no Checklist section")
        if "## Sources" not in text or not URL.search(text.split("## Sources", 1)[-1]):
            errors.append(f"{name}: Sources section missing or has no URL")
        if f"`{name}`" not in engage:
            errors.append(f"{name}: not listed in ENGAGE.md")
        targets = {
            COMMANDS / f"{name}.md": command_text(name, desc, rel),
            CLAUDE / name / "SKILL.md": claude_text(name, desc, rel),
        }
        for target, body in targets.items():
            if write:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(body, encoding="utf-8")
            elif not target.exists() or target.read_text(encoding="utf-8") != body:
                errors.append(f"{name}: {target.relative_to(ROOT)} missing or stale (run --write-wrappers)")
        skills[name] = text
    for name, text in skills.items():
        for link in LINK.findall(text):
            if link not in skills:
                errors.append(f"{name}: unknown link {link}")
    for link in LINK.findall(engage):
        if link not in skills:
            errors.append(f"ENGAGE.md: unknown link {link}")
    if "\u2014" in engage:
        errors.append("ENGAGE.md: em dash")
    if errors:
        print(f"{len(errors)} cad-scifi pack error(s):", file=sys.stderr)
        for line in errors:
            print(line, file=sys.stderr)
        return 1
    print(f"ok {len(skills)} gas-cad-scifi skills")
    return 0


if __name__ == "__main__":
    sys.exit(main())
