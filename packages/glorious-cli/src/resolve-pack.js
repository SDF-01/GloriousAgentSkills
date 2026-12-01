'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const {
  DEFAULT_REPO,
  DEFAULT_REF,
  exists,
  isPackRoot,
  cacheRepoDir,
  cacheRoot,
} = require('./paths');

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: opts.stdio || 'inherit',
    encoding: 'utf8',
    shell: false,
    ...opts,
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || '').toString().trim();
    throw new Error(
      `${cmd} ${args.join(' ')} failed${detail ? `: ${detail}` : ''}`
    );
  }
  return res;
}

function findLocalPack(startDir) {
  let cur = path.resolve(startDir || process.cwd());
  for (let i = 0; i < 8; i += 1) {
    if (isPackRoot(cur)) return cur;
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }

  const sibling = path.resolve(
    path.dirname(path.resolve(__dirname, '..', '..', '..')),
    'GloriousAgentSkills'
  );
  if (isPackRoot(sibling)) return sibling;

  const ado = path.resolve(__dirname, '..', '..', '..');
  if (isPackRoot(ado)) return ado;

  return null;
}

function ensureGitAvailable() {
  const res = spawnSync('git', ['--version'], {
    encoding: 'utf8',
    stdio: 'pipe',
  });
  if (res.status !== 0) {
    throw new Error(
      'git is required to download GloriousAgentSkills. Install git, or pass --pack <path>.'
    );
  }
}

function ensureCachedPack({ repo = DEFAULT_REPO, ref = DEFAULT_REF, update = false } = {}) {
  ensureGitAvailable();
  const dest = cacheRepoDir();
  fs.mkdirSync(cacheRoot(), { recursive: true });

  if (!exists(path.join(dest, '.git'))) {
    if (exists(dest)) {
      fs.rmSync(dest, { recursive: true, force: true });
    }
    console.log(`Cloning ${repo} (${ref}) into ${dest}`);
    run('git', [
      'clone',
      '--depth',
      '1',
      '--branch',
      ref,
      repo,
      dest,
    ]);
  } else if (update) {
    console.log(`Updating pack cache at ${dest}`);
    run('git', ['-C', dest, 'fetch', '--depth', '1', 'origin', ref]);
    run('git', ['-C', dest, 'checkout', '-q', 'FETCH_HEAD']);
  }

  if (!isPackRoot(dest)) {
    throw new Error(`Cached clone is not a valid pack root: ${dest}`);
  }
  return dest;
}

function resolvePackRoot(options = {}) {
  const {
    pack,
    repo = process.env.GLORIOUS_PACK_REPO || DEFAULT_REPO,
    ref = process.env.GLORIOUS_PACK_REF || DEFAULT_REF,
    update = false,
    preferLocal = true,
  } = options;

  if (pack) {
    const resolved = path.resolve(pack);
    if (!isPackRoot(resolved)) {
      throw new Error(`--pack is not a GloriousAgentSkills / harness root: ${resolved}`);
    }
    return { root: resolved, source: 'pack' };
  }

  if (process.env.GLORIOUS_PACK_ROOT && isPackRoot(process.env.GLORIOUS_PACK_ROOT)) {
    return { root: path.resolve(process.env.GLORIOUS_PACK_ROOT), source: 'env' };
  }

  if (preferLocal) {
    const local = findLocalPack(process.cwd());
    if (local) return { root: local, source: 'local' };
  }

  const cached = ensureCachedPack({ repo, ref, update });
  return { root: cached, source: 'cache' };
}

module.exports = {
  resolvePackRoot,
  ensureCachedPack,
  findLocalPack,
  isPackRoot,
};
