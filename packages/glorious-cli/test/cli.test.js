'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('node:child_process');
const { parseArgs } = require('../src/cli');
const { equip, PROFILES } = require('../src/equip');
const { recommendProfile, detectSignals } = require('../src/inspect');
const { isPackRoot } = require('../src/paths');

test('parseArgs equip with profile and extras', () => {
  const args = parseArgs([
    'equip',
    './app',
    '--profile',
    'gamedev',
    '--extra',
    'a,b',
    '--force',
  ]);
  assert.equal(args.command, 'equip');
  assert.equal(args.path, './app');
  assert.equal(args.profile, 'gamedev');
  assert.equal(args.extra, 'a,b');
  assert.equal(args.force, true);
});

test('parseArgs bare path defaults to equip', () => {
  const args = parseArgs(['./somewhere']);
  assert.equal(args.command, 'equip');
  assert.equal(args.path, './somewhere');
});

test('profiles list includes computer vision', () => {
  assert.ok(PROFILES.includes('computer-vision'));
});

test('parseArgs all computer vision flag', () => {
  const args = parseArgs([
    'equip',
    './app',
    '--profile',
    'computer-vision',
    '--all-computer-vision',
    '--extra',
    'gas-cv-calibration',
  ]);
  assert.equal(args.profile, 'computer-vision');
  assert.equal(args.allComputerVision, true);
  assert.equal(args.extra, 'gas-cv-calibration');
});

test('computer-vision profile copies starter and can add a nested skill', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  assert.ok(isPackRoot(packRoot));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-cv-'));
  try {
    equip({
      packRoot,
      repoPath: tmp,
      profile: 'computer-vision',
      extraSkills: ['gas-cv-error-analysis', 'gas-cv-fm-router'],
      force: true,
    });
    assert.ok(
      fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-cv-assess-existing', 'SKILL.md'))
    );
    assert.ok(
      fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-cv-error-analysis', 'SKILL.md'))
    );
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-cv-fm-router', 'SKILL.md')));
    assert.ok(
      fs.existsSync(path.join(tmp, '.cursor', 'agents', 'computer-vision-specialist.md'))
    );
    assert.ok(
      fs.existsSync(path.join(tmp, '.cursor', 'computer-vision', 'GETTING-STARTED.md'))
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('all computer vision flag copies a geometry skill without other domains', () => {
  const { listComputerVisionSkills } = require('../src/equip');
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const names = listComputerVisionSkills(packRoot);
  assert.ok(names.includes('gas-cv-stereo'));
  assert.ok(names.includes('gas-cv-frontier-design'));
  assert.ok(names.includes('gas-cv-responsible'));
  assert.ok(names.length >= 201);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-cv-all-'));
  try {
    equip({
      packRoot,
      repoPath: tmp,
      profile: 'minimal',
      allComputerVision: true,
      force: true,
    });
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-cv-stereo', 'SKILL.md')));
    assert.ok(
      fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-cv-recipe-documents', 'SKILL.md'))
    );
    assert.ok(
      fs.existsSync(
        path.join(tmp, '.cursor', 'skills', 'gas-cv-silhouette-outline', 'silhouette_outline.py')
      )
    );
    assert.ok(
      fs.existsSync(
        path.join(tmp, '.cursor', 'commands', 'gas-cv-silhouette-outline.md')
      )
    );
    assert.equal(
      fs.existsSync(path.join(tmp, '.cursor', 'skills', 'godot-gdscript', 'SKILL.md')),
      false
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('recommendProfile prefers computer vision for an opencv python repo', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-cv-sig-'));
  try {
    fs.writeFileSync(path.join(tmp, 'requirements.txt'), 'ultralytics==8.4.0\n');
    const signals = detectSignals(tmp);
    assert.ok(signals.includes('computer-vision'));
    assert.equal(recommendProfile(signals), 'computer-vision');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('recommendProfile prefers gamedev', () => {
  assert.equal(recommendProfile(['gamedev', 'node']), 'gamedev');
  assert.equal(recommendProfile(['frontend', 'backend']), 'fullstack');
  assert.equal(recommendProfile(['frontend']), 'frontend');
});

test('equip minimal writes pointer rule', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  assert.ok(isPackRoot(packRoot), 'test expects Agent Dev Ops pack root');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-equip-'));
  try {
    equip({
      packRoot,
      repoPath: tmp,
      profile: 'minimal',
      force: true,
    });
    const pointer = path.join(
      tmp,
      '.cursor',
      'rules',
      'from-glorious-agent-skills.mdc'
    );
    assert.ok(fs.existsSync(pointer));
    const text = fs.readFileSync(pointer, 'utf8');
    assert.match(text, /GloriousAgentSkills/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('detectSignals reads package.json', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-inspect-'));
  try {
    fs.writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({
        dependencies: { next: '15.0.0', react: '19.0.0' },
      })
    );
    const signals = detectSignals(tmp);
    assert.ok(signals.includes('node'));
    assert.ok(signals.includes('frontend'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('design pack validator passes', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const script = path.join(packRoot, 'packs', 'domains', 'design', 'validate_pack.py');
  const result = spawnSync('python3', [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('extra gas-design skills resolve from design sub-packs with their command files', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-design-'));
  try {
    equip({
      packRoot,
      repoPath: tmp,
      profile: 'minimal',
      extraSkills: ['gas-design-start', 'gas-design-apple-buttons', 'gas-design-ix-dialogs', 'frontend-design'],
      force: true,
    });
    for (const name of ['gas-design-start', 'gas-design-apple-buttons', 'gas-design-ix-dialogs', 'frontend-design']) {
      assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', name, 'SKILL.md')), name);
    }
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'gas-design-apple-buttons.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'gas-design-start.md')));
    assert.equal(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'frontend-design.md')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('computer vision pack validator passes', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const script = path.join(packRoot, 'packs', 'domains', 'computer-vision', 'validate_pack.py');
  const result = spawnSync('python3', [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('coding pack validator passes', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const script = path.join(packRoot, 'packs', 'domains', 'coding', 'validate_pack.py');
  const result = spawnSync('python3', [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('extra gas-code skills resolve from coding sub-packs with their command files', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-code-'));
  try {
    equip({
      packRoot,
      repoPath: tmp,
      profile: 'minimal',
      extraSkills: ['gas-code-perf-loop', 'gas-code-tla-plus', 'language-rust'],
      force: true,
    });
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-code-perf-loop', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-code-tla-plus', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'language-rust', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'gas-code-perf-loop.md')));
    assert.equal(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'language-rust.md')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('engineering pack validator passes', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const script = path.join(packRoot, 'packs', 'domains', 'engineering', 'validate_pack.py');
  const result = spawnSync('python3', [script], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('engineer profile installs gas-eng skills, always-on rules, and the Claude Code hook', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-eng-'));
  try {
    assert.ok(PROFILES.includes('engineer'));
    equip({ packRoot, repoPath: tmp, profile: 'engineer', force: true });
    for (const name of ['gas-eng-mode', 'gas-eng-prompt-refiner', 'gas-eng-de-slop', 'gas-eng-de-slop-scan']) {
      assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', name, 'SKILL.md')), name);
      assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'commands', `${name}.md`)), `${name} command`);
    }
    assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'gas-eng-de-slop-scan', 'slop_scan.py')));
    for (const rule of ['gas-eng-prompt-refiner.mdc', 'gas-eng-de-slop.mdc']) {
      const text = fs.readFileSync(path.join(tmp, '.cursor', 'rules', rule), 'utf8');
      assert.match(text, /alwaysApply: true/, rule);
    }
    assert.ok(fs.existsSync(path.join(tmp, '.claude', 'hooks', 'gas-eng-always-on.js')));
    const settings = JSON.parse(fs.readFileSync(path.join(tmp, '.claude', 'settings.json'), 'utf8'));
    assert.ok(settings.hooks.UserPromptSubmit[0].hooks[0].command.includes('gas-eng-always-on.js'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('engineer profile keeps an existing .claude/settings.json', () => {
  const packRoot = path.resolve(__dirname, '..', '..', '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gas-eng-'));
  try {
    fs.mkdirSync(path.join(tmp, '.claude'), { recursive: true });
    fs.writeFileSync(path.join(tmp, '.claude', 'settings.json'), '{"model":"keep"}');
    equip({ packRoot, repoPath: tmp, profile: 'engineer', force: true });
    assert.equal(fs.readFileSync(path.join(tmp, '.claude', 'settings.json'), 'utf8'), '{"model":"keep"}');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('always-on hook injects refiner and de-slop context, and skips slash commands', () => {
  const hook = path.resolve(__dirname, '..', '..', '..', 'packs', 'domains', 'engineering', 'hooks', 'gas-eng-always-on.js');
  const run = (prompt) =>
    spawnSync(process.execPath, [hook], { input: JSON.stringify({ prompt }), encoding: 'utf8' });
  const out = run('make the login faster');
  assert.equal(out.status, 0, out.stderr);
  const ctx = JSON.parse(out.stdout).hookSpecificOutput.additionalContext;
  assert.match(ctx, /prompt refiner/);
  assert.match(ctx, /de-slop/);
  assert.equal(run('/gas-eng-de-slop').stdout, '');
});
