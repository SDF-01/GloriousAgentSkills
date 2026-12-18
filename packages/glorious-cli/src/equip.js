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
  'computer-vision',
  'engineer',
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

const COMPUTER_VISION_STARTER = [
  'gas-cv-assess-existing',
  'gas-cv-improve-loop',
  'gas-cv-framework-map',
  'gas-cv-metrics',
  'gas-cv-model-selection',
  'gas-cv-foundation-flywheel',
  'gas-cv-fm-router',
];

const CANONICAL_RULE_NAMES = new Set([
  'task-completion-checklist.mdc',
  'no-destructive-commands.mdc',
  'sensitive-data-handling.mdc',
  'project-structure-awareness.mdc',
  'git-hygiene.mdc',
]);

const TEXT_EXT = new Set(['.md', '.mdc', '.json', '.yml', '.yaml', '.txt', '.py']);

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

function copySkill(skillName, sourceRoot, repoPath, force, packRoot) {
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
  if (packRoot && /^gas-(cv|code|design|eng)-/.test(String(skillName))) {
    const cmd = path.join(packRoot, '.cursor', 'commands', `${skillName}.md`);
    if (exists(cmd)) {
      copyFileSafe(
        cmd,
        path.join(repoPath, '.cursor', 'commands', `${skillName}.md`),
        force
      );
    }
  }
}

function copyNamedSkills(names, roots, repoPath, force, packRoot) {
  for (const name of names) {
    let source = null;
    for (const rootDir of roots) {
      if (!exists(rootDir)) continue;
      if (findSkillDir(name, rootDir)) {
        source = rootDir;
        break;
      }
    }
    if (!source) {
      console.log(`missing skill ${name}`);
      continue;
    }
    copySkill(name, source, repoPath, force, packRoot);
  }
}

function listComputerVisionSkills(packRoot) {
  const root = path.join(packRoot, 'packs', 'domains', 'computer-vision');
  const names = new Set();
  function walk(dir) {
    if (!exists(dir)) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    if (entries.some((entry) => entry.isFile() && entry.name === 'SKILL.md')) {
      names.add(path.basename(dir));
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) walk(path.join(dir, entry.name));
    }
  }
  walk(root);
  return [...names];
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
  allComputerVision = false,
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
  const designDomain = path.join(packRoot, 'packs', 'domains', 'design');
  const claudeSkills = path.join(
    packRoot,
    'packs',
    'domains',
    'claude-templates',
    'skills'
  );
  const cvSkills = path.join(packRoot, 'packs', 'domains', 'computer-vision', 'skills');
  const cvDomain = path.join(packRoot, 'packs', 'domains', 'computer-vision');
  const cvFoundationSkills = path.join(cvDomain, 'foundation', 'skills');
  const codingDomain = path.join(packRoot, 'packs', 'domains', 'coding');
  const engDomain = path.join(packRoot, 'packs', 'domains', 'engineering');

  switch (profile) {
    case 'minimal':
      break;
    case 'standard':
      copyNamedSkills(STANDARD_SKILLS, [canonicalSkills], target, force, packRoot);
      break;
    case 'frontend':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...FRONTEND_SKILLS],
        [uiSkills, canonicalSkills],
        target,
        force,
        packRoot
      );
      break;
    case 'fullstack':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...FRONTEND_SKILLS, ...FULLSTACK_SKILLS],
        [uiSkills, canonicalSkills],
        target,
        force,
        packRoot
      );
      break;
    case 'gamedev':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...GAMEDEV_SKILLS],
        [gameSkills, canonicalSkills],
        target,
        force,
        packRoot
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
        force,
        packRoot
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
      copyNamedSkills(STANDARD_SKILLS, [canonicalSkills], target, force, packRoot);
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
    case 'engineer':
      copyNamedSkills(STANDARD_SKILLS, [canonicalSkills], target, force, packRoot);
      copyNamedSkills(listEngineeringSkills(packRoot), [engDomain], target, force, packRoot);
      installEngineeringAlwaysOn(engDomain, target, force);
      break;
    case 'computer-vision':
      copyNamedSkills(
        [...STANDARD_SKILLS, ...COMPUTER_VISION_STARTER],
        [cvDomain, canonicalSkills],
        target,
        force,
        packRoot
      );
      copyFileSafe(
        path.join(
          packRoot,
          'packs',
          'domains',
          'computer-vision',
          'rules',
          'computer-vision-domain.mdc'
        ),
        path.join(target, '.cursor', 'rules', 'computer-vision-domain.mdc'),
        force
      );
      copyFileSafe(
        path.join(
          packRoot,
          'packs',
          'domains',
          'computer-vision',
          'agents',
          'computer-vision-specialist.md'
        ),
        path.join(target, '.cursor', 'agents', 'computer-vision-specialist.md'),
        force
      );
      copyFileSafe(
        path.join(cvDomain, 'GETTING-STARTED.md'),
        path.join(target, '.cursor', 'computer-vision', 'GETTING-STARTED.md'),
        force
      );
      break;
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
        designDomain,
        cvDomain,
        cvSkills,
        cvFoundationSkills,
        codingDomain,
        engDomain,
        claudeSkills,
        path.join(packRoot, '.cursor', 'skills'),
      ],
      target,
      force,
      packRoot
    );
  }

  if (allComputerVision) {
    const allNames = listComputerVisionSkills(packRoot);
    console.log(`All computer-vision skills (${allNames.length})`);
    copyNamedSkills(allNames, [cvDomain], target, force, packRoot);
    copyFileSafe(
      path.join(cvDomain, 'GETTING-STARTED.md'),
      path.join(target, '.cursor', 'computer-vision', 'GETTING-STARTED.md'),
      force
    );
  }

  if (profile !== 'minimal') {
    copyCanonicalRules(packRoot, target, force, packRoot);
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
  return { target, profile, extras, allComputerVision };
}

function listEngineeringSkills(packRoot) {
  const root = path.join(packRoot, 'packs', 'domains', 'engineering');
  if (!exists(root)) return [];
  return walkFiles(root)
    .filter((f) => path.basename(f) === 'SKILL.md')
    .map((f) => path.basename(path.dirname(f)))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();
}

// Always-on wiring: two alwaysApply rules for Cursor, a UserPromptSubmit hook for Claude Code.
function installEngineeringAlwaysOn(engDomain, target, force) {
  for (const rule of ['gas-eng-prompt-refiner.mdc', 'gas-eng-de-slop.mdc', 'engineering-domain.mdc']) {
    copyFileSafe(
      path.join(engDomain, 'rules', rule),
      path.join(target, '.cursor', 'rules', rule),
      force
    );
  }
  copyFileSafe(
    path.join(engDomain, 'agents', 'engineer-specialist.md'),
    path.join(target, '.cursor', 'agents', 'engineer-specialist.md'),
    force
  );
  const hooksDir = path.join(target, '.claude', 'hooks');
  copyFileSafe(
    path.join(engDomain, 'hooks', 'gas-eng-always-on.js'),
    path.join(hooksDir, 'gas-eng-always-on.js'),
    force
  );
  const snippet = path.join(engDomain, 'hooks', 'claude-settings.snippet.json');
  copyFileSafe(snippet, path.join(hooksDir, 'claude-settings.snippet.json'), force);
  const settings = path.join(target, '.claude', 'settings.json');
  if (exists(settings)) {
    console.log(
      `keep ${settings}: merge .claude/hooks/claude-settings.snippet.json into it to run the hook`
    );
  } else {
    copyFileSafe(snippet, settings, false);
  }
}

module.exports = {
  PROFILES,
  equip,
  listComputerVisionSkills,
  listEngineeringSkills,
};
