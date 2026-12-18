#!/usr/bin/env python3
"""Flag slop phrases in text files: filler, inflated words, stock AI constructions,
em dashes, and emoji headings. Standard library only.

    python3 slop_scan.py README.md docs/
    python3 slop_scan.py --staged
    git diff | python3 slop_scan.py -
    python3 slop_scan.py --strict README.md   # exit 1 on any hit
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

TEXT_SUFFIXES = {".md", ".mdc", ".txt", ".rst", ".html", ".json", ".yml", ".yaml"}

INFLATED = [
    "robust", "seamless", "seamlessly", "comprehensive", "leverage", "leverages",
    "leveraging", "utilize", "utilizes", "utilizing", "delve", "delves", "delving",
    "elevate", "elevates", "empower", "empowers", "streamline", "streamlines",
    "cutting-edge", "state-of-the-art", "world-class", "game-changer", "game-changing",
    "best-in-class", "supercharge", "supercharges", "effortless", "effortlessly",
    "blazing", "revolutionize", "revolutionary", "unparalleled", "synergy",
    "next-level", "holistic", "tapestry", "testament", "paradigm",
]

FILLER = [
    r"great question", r"certainly!", r"absolutely!", r"i hope this helps",
    r"let me know if you have any (?:other |further )?questions",
    r"it(?:'|’)s (?:important|worth) (?:to note|noting) that",
    r"it should be noted that", r"in conclusion", r"in summary,",
    r"as an ai(?: language model)?", r"happy coding", r"feel free to",
    r"here(?:'|’)s a (?:breakdown|comprehensive|detailed)",
]

CONSTRUCT = [
    r"it(?:'|’)s not (?:just|only) [^.,;]{1,40}, it(?:'|’)s",
    r"in today(?:'|’)s (?:fast-paced|digital|ever-changing)",
    r"let(?:'|’)s dive (?:in|into)", r"dive deep(?:er)? into",
    r"unlock(?:s|ing)? the (?:power|potential|full potential)",
    r"navigat(?:e|ing) the (?:complexities|landscape|world) of",
    r"in the (?:ever-evolving|rapidly evolving) (?:world|landscape) of",
    r"plays? a (?:crucial|pivotal|vital) role",
]

EM_DASH = "\u2014"
EMOJI_HEADING = re.compile(r"^\s{0,3}#{1,6}\s+[\U0001F300-\U0001FAFF☀-➿]")


def build_rules() -> list[tuple[str, re.Pattern[str]]]:
    rules = [("inflated", re.compile(rf"\b{re.escape(w)}\b", re.I)) for w in INFLATED]
    rules += [("filler", re.compile(p, re.I)) for p in FILLER]
    rules += [("construct", re.compile(p, re.I)) for p in CONSTRUCT]
    return rules


RULES = build_rules()


def scan_text(label: str, text: str) -> list[str]:
    hits: list[str] = []
    in_code = False
    for lineno, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        for tag, rx in RULES:
            for m in rx.finditer(line):
                hits.append(f'{label}:{lineno}: [{tag}] "{m.group(0)}"')
        if EM_DASH in line:
            hits.append(f"{label}:{lineno}: [punct] em dash (U+2014)")
        if EMOJI_HEADING.search(line):
            hits.append(f"{label}:{lineno}: [emoji-heading] {line.strip()[:60]}")
    return hits


def iter_paths(args: list[str]) -> list[Path]:
    out: list[Path] = []
    for a in args:
        p = Path(a)
        if p.is_dir():
            out += sorted(f for f in p.rglob("*") if f.is_file() and f.suffix.lower() in TEXT_SUFFIXES)
        elif p.is_file():
            out.append(p)
        else:
            print(f"skip: {a} not found", file=sys.stderr)
    return out


def staged_paths() -> list[Path]:
    res = subprocess.run(
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACM"],
        capture_output=True, text=True, check=False,
    )
    return [Path(p) for p in res.stdout.split() if Path(p).suffix.lower() in TEXT_SUFFIXES]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("paths", nargs="*", help="files, directories, or - for stdin")
    ap.add_argument("--staged", action="store_true", help="scan text files staged in git")
    ap.add_argument("--strict", action="store_true", help="exit 1 when anything is found")
    ns = ap.parse_args(argv)
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")

    hits: list[str] = []
    if ns.paths == ["-"]:
        hits += scan_text("stdin", sys.stdin.read())
    else:
        paths = staged_paths() if ns.staged else iter_paths(ns.paths or ["."])
        for p in paths:
            try:
                hits += scan_text(str(p), p.read_text(encoding="utf-8"))
            except (UnicodeDecodeError, OSError) as exc:
                print(f"skip: {p}: {exc}", file=sys.stderr)

    for h in hits:
        print(h)
    print(f"{len(hits)} hit(s)", file=sys.stderr)
    return 1 if (ns.strict and hits) else 0


if __name__ == "__main__":
    sys.exit(main())
