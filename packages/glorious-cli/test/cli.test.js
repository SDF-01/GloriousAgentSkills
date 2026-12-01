'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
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

test('profiles list includes expected values', () => {
  assert.ok(PROFILES.includes('standard'));
  assert.ok(PROFILES.includes('cad'));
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
