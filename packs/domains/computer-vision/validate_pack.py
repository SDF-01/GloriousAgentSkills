#!/usr/bin/env python3
"""Fail if a computer vision skill drifts from the /gas-cv- contract.

Run from the repo root:

    python3 packs/domains/computer-vision/validate_pack.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PACK = ROOT / "packs" / "domains" / "computer-vision"
COMMANDS = ROOT / ".cursor" / "commands"
LINK = re.compile(r"`(gas-cv-[a-z0-9-]+)`")
NAME = re.compile(r"^name:\s*(\S+)\s*$", re.M)
DESC = re.compile(r"^description:\s*(.+)\s*$", re.M)


def main() -> int:
    errors: list[str] = []
    skills: dict[str, Path] = {}
    bodies: dict[str, str] = {}
    for path in sorted(PACK.rglob("SKILL.md")):
        text = path.read_text(encoding="utf-8")
        name_match = NAME.search(text)
        desc_match = DESC.search(text)
        if not name_match or not desc_match:
            errors.append(f"{path}: missing name or description")
            continue
        name = name_match.group(1)
        desc = desc_match.group(1).strip()
        if path.parent.name != name:
            errors.append(f"{path}: folder {path.parent.name} != name {name}")
        if not desc.startswith(f"Use for /{name}."):
            errors.append(f"{name}: description must start with Use for /{name}.")
        if "\u2014" in text:
            errors.append(f"{name}: em dash in body")
        if "Checklist" not in text and "Done when" not in text:
            errors.append(f"{name}: no Checklist or Done when")
        command = COMMANDS / f"{name}.md"
        if not command.exists():
            errors.append(f"{name}: missing command file")
        else:
            command_text = command.read_text(encoding="utf-8")
            if desc not in command_text:
                errors.append(f"{name}: command description does not match the skill")
            rel = path.as_posix().replace(str(ROOT) + "/", "")
            if rel not in command_text:
                errors.append(f"{name}: command does not point at {rel}")
        skills[name] = path
        bodies[name] = text

    engage: dict[str, str] = {}
    for path in PACK.rglob("ENGAGE.md"):
        engage[path.relative_to(PACK).as_posix()] = path.read_text(encoding="utf-8")
    parent = engage.get("ENGAGE.md", "")
    for name, path in skills.items():
        for link in LINK.findall(bodies[name]):
            if link not in skills:
                errors.append(f"{name}: unknown skill link {link}")
        parts = path.relative_to(PACK).parts
        if parts[0] == "skills":
            blob = parent
            where = "ENGAGE.md"
        else:
            where = f"{parts[0]}/ENGAGE.md"
            blob = engage.get(where, "")
        if f"`{name}`" not in blob:
            errors.append(f"{name}: not listed in {where}")

    if errors:
        print(f"{len(errors)} computer-vision pack error(s):", file=sys.stderr)
        for line in errors:
            print(line, file=sys.stderr)
        return 1
    print(f"ok {len(skills)} computer-vision skills")
    return 0


if __name__ == "__main__":
    sys.exit(main())
