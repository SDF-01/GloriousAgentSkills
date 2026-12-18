---
name: gas-eng-de-slop-docs
description: Use for /gas-eng-de-slop-docs. Use on READMEs, docs, code comments, commit messages, PR bodies, and changelogs: state what it does and how to use it, drop marketing tone and badge clutter, and keep commits and PRs factual.
---

# De-slop: docs, commits, and PRs

## README and docs

1. First paragraph: what it is, who it is for, in two sentences. No "Welcome to".
2. Then the shortest path to a working run: install, one command, expected output.
3. Delete "Features" lists of adjectives. Keep only capabilities a user would search for.
4. Every command shown was run. Every path shown exists.
5. No emoji section headers, no "🚀 Getting Started".
6. One source of truth: link to the generated reference instead of copying it.

## Commit messages

```
<imperative summary, under 72 chars>

<why the change was needed, and anything surprising about how>
```

- Imperative: "Add retry to upload", not "Added" or "This commit adds".
- Body explains why. The diff already says what.
- No "various improvements", "minor fixes", "update files".

## PR bodies

- If the repo has a PR template, fill its headings; do not invent new ones.
- Summary: two or three sentences on the change and its reason.
- Testing: the commands run and their result. "Not tested" when true.
- Skip sections that would only say "N/A".

## Changelogs

User-visible changes only, grouped Added / Changed / Fixed / Removed. No internal
refactors unless they change behavior.

## Pitfalls

- Documentation for features that do not exist yet.
- PR bodies longer than the diff.
- Claiming tests passed when they were not run.

## Checklist

- [ ] README opens with what and who, then a working run
- [ ] Every command and path verified
- [ ] Commit summary imperative; body says why
- [ ] PR body follows the template and states real testing
- [ ] No marketing adjectives or emoji headers

## Sources

- Chris Beams, How to Write a Git Commit Message: https://cbea.ms/git-commit/
- Keep a Changelog: https://keepachangelog.com/en/1.1.0/
- Write the Docs, Documentation guide: https://www.writethedocs.org/guide/
