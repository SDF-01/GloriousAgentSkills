---
name: gas-eng-de-slop-scan
description: Use for /gas-eng-de-slop-scan. Use before publishing text (README, docs, PR body, release notes, UI strings): run the bundled slop_scan.py to flag filler phrases, inflated words, stock AI constructions, and em dashes with file and line numbers, then fix by hand.
---

# De-slop: mechanical scan

A scanner catches the phrases eyes skim past. It does not judge meaning: every hit is a
candidate for a human-quality rewrite, not an automatic replacement.

## Run

```bash
python3 slop_scan.py README.md docs/          # files or directories
python3 slop_scan.py --staged                 # text files staged in git
git diff | python3 slop_scan.py -             # stdin
python3 slop_scan.py --strict README.md       # exit 1 on any hit (for CI or hooks)
```

`slop_scan.py` sits beside this file. It needs only the Python standard library.

Output:

```
README.md:3: [inflated] "seamless"
README.md:9: [filler] "It's worth noting that"
docs/setup.md:14: [punct] em dash (U+2014)
```

## Categories

| Tag | Catches |
|---|---|
| `filler` | openers, sign-offs, "It's important to note", "In conclusion" |
| `inflated` | robust, seamless, leverage, delve, cutting-edge, game-changer, and similar |
| `construct` | "It's not just X, it's Y", "In today's fast-paced world", "Let's dive in" |
| `punct` | U+2014 em dash |
| `emoji-heading` | markdown headings that start with an emoji |

## Workflow

1. Run on the files you changed.
2. For each hit, rewrite the sentence with `gas-eng-de-slop-prose`; do not just swap a
   synonym.
3. Re-run until clean, or until remaining hits are deliberate (quoted text, a product
   literally named "Robust").
4. Add `--strict` to CI or a pre-commit hook to keep it clean.

## Checklist

- [ ] Scanner run on every changed text file
- [ ] Each hit rewritten or consciously kept
- [ ] Clean re-run (or remaining hits explained)

## Sources

- Wikipedia, Signs of AI writing: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- Unicode, U+2014 EM DASH: https://www.compart.com/en/unicode/U+2014
