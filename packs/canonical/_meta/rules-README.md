# Cursor Rules Pack

This package contains standardized Cursor `.mdc` rules for full stack applications, React webapps, backend services, Python applications, AI apps, databases, testing, documentation, security, and deployment.

## Install

Unzip this package at the root of a project so the files land in:

```text
.cursor/rules/
```

Then review which rules should remain `alwaysApply: true` for that project.

## Included Rules

Total unique rules: 89

The requested duplicate entry for `backend/rate-limit-abuse-protection.mdc` was deduplicated into one file.

## Important Setup

Several deployment rules refer to:

```text
.cursor/project-connections.md
```

A starter template is included at:

```text
.cursor/project-connections.template.md
```

Copy it to `.cursor/project-connections.md` and fill it out per app before using auto push or deployment workflows.

## Suggested First Pass

For a new project, start by enabling these first:

```text
global/project-structure-awareness.mdc
global/dependency-control.mdc
global/no-duplicate-implementations.mdc
global/task-completion-checklist.mdc
security/no-destructive-commands.mdc
security/sensitive-data-handling.mdc
deployment/git-hygiene.mdc
deployment/project-connections-required.mdc
testing/test-before-complete.mdc
```

Then add the project profile that matches the app.

## Notes

These are rules only. They reference skills when useful, but this zip does not include full `.cursor/skills/` workflows.
