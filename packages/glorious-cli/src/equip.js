'use strict';

const fs = require('fs');
const path = require('path');
const { exists } = require('./paths');

const PROFILES = [
  'minimal',
  'standard',
  'frontend',
  'fullstack',
  'gamedev',
  'aws',
  'cad',
];

const STANDARD_SKILLS = [
  'global-task-completion-checklist',
  'global-project-structure-awareness',
  'global-no-duplicate-implementations',
  'security-sensitive-data-handling',
  'security-no-destructive-commands',
  'testing-test-before-complete',
  'deployment-git-hygiene',
  'deployment-project-connections-required',
];

const FRONTEND_SKILLS = [
  'ui-ux-pro-max',
  'ui-design',
  'ui-component-design',
  'frontend-accessibility-standard',
  'frontend-responsive-design-standard',
];

const FULLSTACK_SKILLS = [
  'backend-api-contract-standard',
  'backend-error-handling-standard',
  'fullstack-environment-config-standard',
];

const GAMEDEV_SKILLS = [
  'godot-gdscript',
  'godot-2d-movement',
  'unity-csharp-scripting',
  'game-feel',
  'create-game-assets',
  'phaser-core',
];

const AWS_STARTER = [
  'aws-auth',
  'aws-iam',
  'aws-compute',
  'aws-serverless',
  'aws-security',
  'signing-in-to-aws',
];

const CANONICAL_RULE_NAMES = new Set([
  'task-completion-checklist.mdc',
  'no-destructive-commands.mdc',
  'sensitive-data-handling.mdc',
  'project-structure-awareness.mdc',
  'git-hygiene.mdc',
]);

const TEXT_EXT = new Set(['.md', '.mdc', '.json', '.yml', '.yaml', '.txt']);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFileSafe(from, to, force) {
  if (!exists(from)) return false;
  ensureDir(path.dirname(to));
  if (exists(to) && !force) {
    console.log(`skip exists ${to}`);
    return false;
  }
  fs.copyFileSync(from, to);
  console.log(`copy ${to}`);
  return true;
}

function writeFileSafe(to, contents, force) {
  ensureDir(path.dirname(to));
  if (exists(to) && !force) {
    console.log(`skip exists ${to}`);
    return false;
  }
  fs.writeFileSync(to, contents, 'utf8');
  console.log(`write ${to}`);
  return true;
}

function walkFiles(dir, out = []) {
  if (!exists(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function findSkillDir(skillName, sourceRoot) {
  const direct = path.join(sourceRoot, skillName);
  if (exists(direct) && fs.statSync(direct).isDirectory()) return direct;
  const stack = [sourceRoot];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const full = path.join(cur, entry.name);
      if (entry.name === skillName) return full;
      stack.push(full);
    }
  }
  return null;
}

function copySkill(skillName, sourceRoot, repoPath, force) {
  const from = findSkillDir(skillName, sourceRoot);
  if (!from) {
    console.log(`missing skill ${skillName}`);
    return;
  }
  const toRoot = path.join(repoPath, '.cursor', 'skills', skillName);
  for (const file of walkFiles(from)) {
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;
    const rel = path.relative(from, file);
    copyFileSafe(file, path.join(toRoot, rel), force);
  }
}

function copyNamedSkills(names, roots, repoPath, force) {
  for (const name of names) {
    let done = false;
    for (const rootDir of roots) {
      if (!exists(rootDir)) continue;
      const direct = path.join(rootDir, name);
      if (exists(direct)) {
        copySkill(name, rootDir, repoPath, force);
        done = true;
        break;
      }
    }
    if (!done && roots[0]) copySkill(name, roots[0], repoPath, force);
  }
}

function copyCanonicalRules(packRoot, repoPath, force) {
  const candidates = [
    path.join(packRoot, 'packs', 'canonical', 'rules'),
    path.join(packRoot, 'packs', 'harvested', 'rules', '_user-global'),
  ];
  const chosen = new Map();
  for (const root of candidates) {
    if (!exists(root)) continue;
    for (const file of walkFiles(root)) {
      if (path.extname(file).toLowerCase() !== '.mdc') continue;
      const base = path.basename(file);
      if (!CANONICAL_RULE_NAMES.has(base)) continue;
      if (!chosen.has(base)) chosen.set(base, file);
    }
  }
  for (const [base, file] of chosen) {
    copyFileSafe(file, path.join(repoPath, '.cursor', 'rules', base), force);
  }
}

function equip({
  packRoot,
  repoPath,
  profile = 'standard',
  extraSkills = [],
  force = false,
}) {
  if (!PROFILES.includes(profile)) {
    throw new Error(`Unknown profile '${profile}'. Use: ${PROFILES.join(', ')}`);
  }

  const target = path.resolve(repoPath || process.cwd());
  if (!exists(target)) throw new Error(`RepoPath not found: ${target}`);
  if (path.resolve(target) === path.resolve(packRoot)) {
    throw new Error(`Refusing to install into the pack itself (${target}).`);
  }

  console.log(`Installing profile='${profile}' into ${target}`);
  console.log(`Pack source: ${packRoot}`);

  const pointer = `---
description: Rules/skills installed from GloriousAgentSkills
alwaysApply: true
---

This project's agent config was installed from GloriousAgentSkills via \`npx glorious-agent-skills\`.
Re-run equip after updating the pack.
`;
  writeFileSafe(
    path.join(target, '.cursor', 'rules', 'from-glorious-agent-skills.mdc'),
    pointer,
    force
  );

  const canonicalSkills = path.join(packRoot, 'packs', 'canonical', 'skills');
  const uiSkills = path.join(packRoot, 'packs', 'domains', 'ui-ux', 'skills');
  const gameSkills = path.join(packRoot, 'packs', 'domains', 'gamedev', 'skills');
  const awsSkills = path.join(packRoot, 'packs', 'domains', 'aws', 'skills');
  const spSkills = path.join(packRoot, 'packs', 'domains', 'superpowers', 'skills');
  const claudeSkills = path.join(
    packRoot,
    'packs',
    'domains',
    'claude-templates',
    'skills'
  );

  switch (profile) {
    case 'minimal':
      break;
    case 'standard':
      copyNamedSkills(STANDARD_SKILLS, [canonicalSkills], target, force);
      break;
    case 'frontend':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...FRONTEND_SKILLS],
        [uiSkills, canonicalSkills],
        target,
        force
      );
      break;
    case 'fullstack':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...FRONTEND_SKILLS, ...FULLSTACK_SKILLS],
        [uiSkills, canonicalSkills],
        target,
        force
      );
      break;
    case 'gamedev':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...GAMEDEV_SKILLS],
        [gameSkills, canonicalSkills],
        target,
        force
      );
      copyFileSafe(
        path.join(packRoot, 'packs', 'domains', 'gamedev', 'rules', 'gamedev-domain.mdc'),
        path.join(target, '.cursor', 'rules', 'gamedev-domain.mdc'),
        force
      );
      copyFileSafe(
        path.join(
          packRoot,
          'packs',
          'domains',
          'gamedev',
          'agents',
          'gamedev-specialist.md'
        ),
        path.join(target, '.cursor', 'agents', 'gamedev-specialist.md'),
        force
      );
      break;
    case 'aws':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...AWS_STARTER],
        [awsSkills, canonicalSkills],
        target,
        force
      );
      copyFileSafe(
        path.join(packRoot, 'packs', 'domains', 'aws', 'rules', 'aws-domain.mdc'),
        path.join(target, '.cursor', 'rules', 'aws-domain.mdc'),
        force
      );
      copyFileSafe(
        path.join(packRoot, 'packs', 'domains', 'aws', 'agents', 'aws-specialist.md'),
        path.join(target, '.cursor', 'agents', 'aws-specialist.md'),
        force
      );
      break;
    case 'cad': {
      copyNamedSkills(STANDARD_SKILLS, [canonicalSkills], target, force);
      const cadBridge = `---
description: CAD work should use GloriousAgentSkills CAD skill categories
alwaysApply: true
---

For SolidCraft / SolidWorks / Fusion work, open skills under the pack:
- \`.cursor/skills/cad/solidcraft/\`
- \`.cursor/skills/cad/solidworks/\`
- \`.cursor/skills/cad/fusion/\`

Pack root: \`${packRoot}\`
Do not copy the full CAD skill trees into this app unless you need them offline.
`;
      writeFileSafe(
        path.join(target, '.cursor', 'rules', 'cad-domain.mdc'),
        cadBridge,
        force
      );
      const chief = path.join(
        packRoot,
        'packs',
        'harvested',
        'agents',
        'SolidCraft',
        'chief-engineer.md'
      );
      if (exists(chief)) {
        copyFileSafe(
          chief,
          path.join(target, '.cursor', 'agents', 'chief-engineer.md'),
          force
        );
      }
      break;
    }
    default:
      break;
  }

  if (profile === 'frontend' || profile === 'fullstack') {
    copyFileSafe(
      path.join(packRoot, 'packs', 'domains', 'ui-ux', 'rules', 'ui-ux-domain.mdc'),
      path.join(target, '.cursor', 'rules', 'ui-ux-domain.mdc'),
      force
    );
    copyFileSafe(
      path.join(packRoot, 'packs', 'domains', 'ui-ux', 'agents', 'ui-ux-specialist.md'),
      path.join(target, '.cursor', 'agents', 'ui-ux-specialist.md'),
      force
    );
  }

  const extras = (extraSkills || [])
    .map((s) => String(s).trim())
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);

  if (extras.length) {
    console.log(`Extra skills (${extras.length}): ${extras.join(', ')}`);
    copyNamedSkills(
      extras,
      [
        canonicalSkills,
        uiSkills,
        gameSkills,
        awsSkills,
        spSkills,
        claudeSkills,
        path.join(packRoot, '.cursor', 'skills'),
      ],
      target,
      force
    );
  }

  if (profile !== 'minimal') {
    copyCanonicalRules(packRoot, target, force);
    const engage = path.join(packRoot, '.cursor', 'rules', 'auto-engage-routing.mdc');
    if (exists(engage)) {
      copyFileSafe(
        engage,
        path.join(target, '.cursor', 'rules', 'auto-engage-routing.mdc'),
        force
      );
    }
  }

  console.log(
    `Done. Review ${path.join(target, '.cursor')} then reload the Cursor window if open.`
  );
  return { target, profile, extras };
}

module.exports = {
  PROFILES,
  equip,
};
