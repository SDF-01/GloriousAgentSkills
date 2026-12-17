#!/usr/bin/env node
// Claude Code UserPromptSubmit hook: runs on every prompt, no invocation needed.
// Injects the prompt-refiner and de-slop passes as additional context.
// Wire it with hooks/claude-settings.snippet.json. Node 18+, no dependencies.
'use strict';

const CONTEXT = `[gas-eng-mode: always on]
IN (prompt refiner): before acting, restate the request to yourself as GOAL, SCOPE (in/out), CONSTRAINTS, DONE WHEN (an observable check). Map loose words to precise engineering terms ("clean up" = refactor with no behavior change, "make it work" = reproduce, root-cause, fix, verify). Fill gaps with stated defaults; ask one question only if the answer changes what gets built. Never add scope or drop a stated constraint. Show the refined request only if the wording was ambiguous.
OUT (de-slop): before delivering, remove anything not asked for, filler openers and sign-offs, inflated words (robust, seamless, leverage, delve, comprehensive), narrating code comments, dead code, swallowed errors, and unverified claims. Match length to the question. No em dash (U+2014) in user-facing text.
Depth: packs/domains/engineering/ENGAGE.md, or .cursor/skills/gas-eng-*/SKILL.md when equipped.`;

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  let prompt = '';
  try {
    prompt = String(JSON.parse(raw || '{}').prompt || '');
  } catch {
    prompt = '';
  }
  // Slash commands and very short acknowledgements do not need the reminder.
  if (/^\s*\//.test(prompt) || /^\s*(y|yes|no|ok|thanks|thank you)\s*[.!]?\s*$/i.test(prompt)) {
    process.exit(0);
  }
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: CONTEXT,
      },
    })
  );
  process.exit(0);
});
