'use strict';

const path = require('path');
const { PROFILES, equip } = require('./equip');
const { inspectRepo, printInspect } = require('./inspect');
const { doctor } = require('./doctor');
const { resolvePackRoot, ensureCachedPack } = require('./resolve-pack');
const { DEFAULT_REPO, DEFAULT_REF } = require('./paths');

const HELP = `
glorious-agent-skills (gas) — equip the public agent harness into a repo

Usage:
  npx glorious-agent-skills equip [path] [options]
  npx glorious-agent-skills inspect [path]
  npx glorious-agent-skills doctor
  npx glorious-agent-skills sync-pack
  npx glorious-agent-skills help

Commands:
  equip       Thin-install a profile into a target repo (default: cwd)
  inspect     Suggest profile + extras from repo signals
  doctor      Check Node/git/pack readiness
  sync-pack   Clone or update the cached GloriousAgentSkills pack

Options:
  --profile <name>   ${PROFILES.join(' | ')} (default: standard)
  --extra <list>     Comma-separated skill folder names
  --all-computer-vision
                     With --profile computer-vision, copy every CV skill
  --force            Overwrite existing files
  --pack <path>      Use a local pack/harness root instead of cache/clone
  --repo <url>       Git remote for pack cache (default: ${DEFAULT_REPO})
  --ref <name>       Git branch/tag for pack cache (default: ${DEFAULT_REF})
  --update-pack      Refresh cached pack before equip
  -h, --help         Show help

Examples:
  npx glorious-agent-skills equip
  npx glorious-agent-skills equip ./my-app --profile frontend
  npx glorious-agent-skills equip . --profile gamedev --extra gdd-author,game-feel
  npx glorious-agent-skills inspect .
  npx glorious-agent-skills doctor

Env:
  GLORIOUS_PACK_ROOT   Prefer this local pack root
  GLORIOUS_PACK_REPO   Override git URL
  GLORIOUS_PACK_REF    Override git ref
  GLORIOUS_CACHE_DIR   Override cache directory
`.trim();

function parseArgs(argv) {
  const args = {
    command: 'help',
    path: '',
    profile: 'standard',
    extra: '',
    allComputerVision: false,
    force: false,
    pack: '',
    repo: DEFAULT_REPO,
    ref: DEFAULT_REF,
    updatePack: false,
  };

  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '-h' || a === '--help') {
      args.command = 'help';
      return args;
    }
    if (a === '--all-computer-vision') {
      args.allComputerVision = true;
      continue;
    }
    if (a === '--force') {
      args.force = true;
      continue;
    }
    if (a === '--update-pack') {
      args.updatePack = true;
      continue;
    }
    if (a === '--profile') {
      args.profile = argv[++i] || '';
      continue;
    }
    if (a.startsWith('--profile=')) {
      args.profile = a.slice('--profile='.length);
      continue;
    }
    if (a === '--extra' || a === '--extras' || a === '--extra-skills') {
      args.extra = argv[++i] || '';
      continue;
    }
    if (a.startsWith('--extra=')) {
      args.extra = a.slice('--extra='.length);
      continue;
    }
    if (a === '--pack') {
      args.pack = argv[++i] || '';
      continue;
    }
    if (a.startsWith('--pack=')) {
      args.pack = a.slice('--pack='.length);
      continue;
    }
    if (a === '--repo') {
      args.repo = argv[++i] || DEFAULT_REPO;
      continue;
    }
    if (a.startsWith('--repo=')) {
      args.repo = a.slice('--repo='.length);
      continue;
    }
    if (a === '--ref') {
      args.ref = argv[++i] || DEFAULT_REF;
      continue;
    }
    if (a.startsWith('--ref=')) {
      args.ref = a.slice('--ref='.length);
      continue;
    }
    if (a.startsWith('-')) {
      throw new Error(`Unknown option: ${a}`);
    }
    positional.push(a);
  }

  if (positional.length === 0) {
    args.command = 'help';
    return args;
  }

  const first = positional[0];
  const commands = new Set([
    'equip',
    'inspect',
    'doctor',
    'sync-pack',
    'sync',
    'help',
    '--help',
  ]);
  if (commands.has(first)) {
    args.command = first === 'sync' ? 'sync-pack' : first;
    args.path = positional[1] || '';
  } else {
    // bare path => equip that path
    args.command = 'equip';
    args.path = first;
  }
  return args;
}

async function main(argv) {
  const args = parseArgs(argv);

  if (args.command === 'help' || args.command === '--help') {
    console.log(HELP);
    return;
  }

  if (args.command === 'sync-pack') {
    const root = ensureCachedPack({
      repo: args.repo,
      ref: args.ref,
      update: true,
    });
    console.log(`Pack ready: ${root}`);
    return;
  }

  if (args.command === 'inspect') {
    const result = inspectRepo(args.path || process.cwd());
    printInspect(result);
    return;
  }

  if (args.command === 'doctor') {
    const ok = doctor({ pack: args.pack || undefined });
    if (!ok) process.exitCode = 1;
    return;
  }

  if (args.command === 'equip') {
    const { root, source } = resolvePackRoot({
      pack: args.pack || undefined,
      repo: args.repo,
      ref: args.ref,
      update: args.updatePack,
      preferLocal: true,
    });
    console.log(`Using pack (${source})`);
    const extras = args.extra
      ? args.extra.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    equip({
      packRoot: root,
      repoPath: args.path || process.cwd(),
      profile: args.profile,
      extraSkills: extras,
      allComputerVision: args.allComputerVision,
      force: args.force,
    });
    return;
  }

  throw new Error(`Unknown command: ${args.command}`);
}

module.exports = { main, parseArgs, HELP };
