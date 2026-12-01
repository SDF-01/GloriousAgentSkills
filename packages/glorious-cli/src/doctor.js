'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { exists, isPackRoot, cacheRepoDir } = require('./paths');
const { resolvePackRoot } = require('./resolve-pack');

function check(label, ok, detail = '') {
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${label}${detail ? ` — ${detail}` : ''}`);
  return ok;
}

function doctor(options = {}) {
  let failed = 0;

  const nodeMajor = Number(process.versions.node.split('.')[0]);
  if (!check('Node.js >= 18', nodeMajor >= 18, `v${process.versions.node}`)) {
    failed += 1;
  }

  const git = spawnSync('git', ['--version'], { encoding: 'utf8', stdio: 'pipe' });
  if (!check('git available', git.status === 0, (git.stdout || '').trim())) {
    failed += 1;
  }

  let pack;
  try {
    pack = resolvePackRoot({
      pack: options.pack,
      preferLocal: true,
      update: false,
    });
    if (!check('pack root resolvable', isPackRoot(pack.root), `${pack.source}: ${pack.root}`)) {
      failed += 1;
    } else {
      const required = [
        ['packs/canonical/skills', path.join(pack.root, 'packs', 'canonical', 'skills')],
        ['packs/domains', path.join(pack.root, 'packs', 'domains')],
      ];
      for (const [label, p] of required) {
        if (!check(label, exists(p), p)) failed += 1;
      }
    }
  } catch (err) {
    check('pack root resolvable', false, err.message);
    failed += 1;
  }

  const cache = cacheRepoDir();
  check(
    'cache location',
    true,
    exists(cache) ? cache : `${cache} (not cloned yet; first equip will clone)`
  );

  const cwdCursor = path.join(process.cwd(), '.cursor');
  if (exists(cwdCursor)) {
    check('current repo has .cursor/', true, cwdCursor);
  } else {
    check('current repo has .cursor/', true, 'not equipped yet (ok)');
  }

  console.log('');
  if (failed === 0) {
    console.log('Doctor: all checks passed.');
  } else {
    console.log(`Doctor: ${failed} check(s) failed.`);
  }
  return failed === 0;
}

module.exports = { doctor };
