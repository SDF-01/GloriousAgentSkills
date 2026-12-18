---
name: gas-eng-de-slop-code
description: Use for /gas-eng-de-slop-code. Use on a code diff before showing or committing it: remove unrequested changes, narrating comments, dead code, swallowed errors, speculative abstractions, duplicated helpers, and needless dependencies.
---

# De-slop: code

Agent-written code tends to sprawl: extra files, defensive wrappers around nothing,
comments that read the code aloud. Review the diff, not the files.

## Workflow

1. **Read `git diff`** (or the staged diff) top to bottom.
2. **Scope.** Every hunk traces to the refined request. Revert reformatting, renames, and
   "improvements" to untouched code.
3. **Comments.** Delete comments that restate the line (`// increment counter`). Keep
   comments that explain why, a constraint, or a non-obvious invariant.
4. **Dead code.** Remove unused imports, variables, parameters, commented-out blocks,
   debug prints, and TODOs you created and resolved.
5. **Errors.** No `catch` that logs and continues where the caller needs to know. No bare
   `except:`. No fallback value that hides a bug. Let errors surface or handle them
   meaningfully.
6. **Abstraction.** Inline a helper, interface, factory, or config option that has one
   caller and no stated second use.
7. **Duplication.** Search for an existing helper before keeping a new one
   (`rg -n "def name|function name|const name"`).
8. **Dependencies.** A new package needs a reason the stdlib or an existing dependency
   cannot cover.
9. **Names.** No `data2`, `temp`, `handleStuff`, `utils2.ts`, `new_final_v2`.
10. **Re-run tests** after the cleanup.

## Pitfalls

- Deleting a comment that recorded why an odd-looking line exists.
- "Cleaning" code outside the diff in the same change.
- Removing error handling that was actually load-bearing.

## Checklist

- [ ] Every hunk in scope
- [ ] Only why-comments remain
- [ ] No dead code or debug output
- [ ] Errors surface or are handled meaningfully
- [ ] No single-use abstractions or duplicate helpers
- [ ] No unjustified new dependency
- [ ] Tests pass after cleanup

## Sources

- Google Engineering Practices, What to look for in a code review: https://google.github.io/eng-practices/review/reviewer/looking-for.html
- Martin Fowler, Yagni: https://martinfowler.com/bliki/Yagni.html
