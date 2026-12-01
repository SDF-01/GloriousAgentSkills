'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_REPO = 'https://github.com/SDF-01/GloriousAgentSkills.git';
const DEFAULT_REF = 'main';

function exists(p) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}

function isPackRoot(dir) {
  if (!dir) return false;
  return (
    exists(path.join(dir, 'packs', 'canonical', 'skills')) ||
    exists(path.join(dir, 'packs', 'domains'))
  );
}

function cacheRoot() {
  return (
    process.env.GLORIOUS_CACHE_DIR ||
    path.join(os.homedir(), '.cache', 'glorious-agent-skills')
  );
}

function cacheRepoDir() {
  return path.join(cacheRoot(), 'repo');
}

module.exports = {
  DEFAULT_REPO,
  DEFAULT_REF,
  exists,
  isPackRoot,
  cacheRoot,
  cacheRepoDir,
};
