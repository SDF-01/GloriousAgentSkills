# De-slop sub-pack: no slop in any form factor

Slop is output that looks like work but carries no information: filler prose, inflated
adjectives, code nobody asked for, tests that test nothing, charts that mislead, and
claims nobody checked. `gas-eng-de-slop` runs before every delivery through the
always-on rule; the form-factor skills load when the output is large.

| Skill | Use when |
|---|---|
| `gas-eng-de-slop` | Every delivery (always on). Seven checks, any form factor. |
| `gas-eng-de-slop-prose` | Chat replies, reports, summaries, plans, emails. |
| `gas-eng-de-slop-code` | A code diff before it is shown or committed. |
| `gas-eng-de-slop-docs` | README, docs, code comments, commit messages, PR bodies, changelogs. |
| `gas-eng-de-slop-ui` | Interface text: buttons, errors, empty states, onboarding, marketing pages. |
| `gas-eng-de-slop-tests` | Tests written by an agent. |
| `gas-eng-de-slop-data` | Tables, charts, metrics, dashboards, benchmark claims. |
| `gas-eng-de-slop-scan` | Mechanical scan of files before publishing; ships `slop_scan.py`. |

Load order: `gas-eng-de-slop` first, then the one form-factor skill matching the output.
