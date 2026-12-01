# Cursor Skills Pack

This package contains project-level Cursor skills that correspond to the Cursor rules pack.

## Install

Unzip this package into the root of a project.

Expected result:

```text
.cursor/
  skills/
    global-dependency-control/
      SKILL.md
    frontend-ui-component-research/
      SKILL.md
    auto-push-github/
      SKILL.md
```

Cursor can discover skills from skill folders that contain a `SKILL.md` file under `.cursor/skills/`. The official Cursor skills documentation describes skills as packaged domain-specific workflows, and community examples show the same `.cursor/skills/<skill>/SKILL.md` pattern.

## What Is Included

- 90 skill folders
- One `SKILL.md` per skill
- A manifest that maps each skill to its related rule
- A legacy-friendly `auto-push-github` alias skill

## Rules Versus Skills

- Rules define what the agent should obey and when behavior should apply.
- Skills define how the agent performs a workflow when it is needed.

Use both together.

## Recommended Use

Drop this alongside the rules pack:

```text
.cursor/rules/
.cursor/skills/
```

Then keep project-specific truth in:

```text
.cursor/project-connections.md
```

## Notes

- These skills are intentionally direct and procedural.
- They avoid external scripts so they are easy to audit.
- They do not include secrets or project-specific credentials.
- They avoid U+2014 em dashes in generated content.
