'use strict';

const fs = require('fs');
const path = require('path');
const { exists } = require('./paths');

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function detectSignals(repoPath) {
  const signals = new Set();
  const pkgPath = path.join(repoPath, 'package.json');
  if (exists(pkgPath)) {
    signals.add('node');
    try {
      const pkg = JSON.parse(readText(pkgPath));
      const blob = JSON.stringify(pkg).toLowerCase();
      if (/next|react|vite|vue|svelte|astro/.test(blob)) signals.add('frontend');
      if (/express|fastify|nestjs|hono|trpc|prisma|drizzle/.test(blob)) {
        signals.add('backend');
      }
      if (/three|phaser|pixi|babylon|unity|godot/.test(blob)) signals.add('gamedev');
      if (/aws-cdk|@aws-sdk|serverless/.test(blob)) signals.add('aws');
      if (/opencv|ultralytics|albumentations|open-clip|open_clip|detectron/.test(blob)) {
        signals.add('computer-vision');
      }
    } catch {
      /* ignore bad package.json */
    }
  }

  const markers = [
    ['Cargo.toml', 'rust'],
    ['pyproject.toml', 'python'],
    ['requirements.txt', 'python'],
    ['go.mod', 'go'],
    ['app.json', 'expo'],
    ['Assets', 'unity'],
    ['project.godot', 'godot'],
    ['*.uproject', 'unreal'],
    ['cdk.json', 'aws'],
    ['serverless.yml', 'aws'],
    ['infra', 'aws'],
  ];

  for (const [name, tag] of markers) {
    if (name.includes('*')) continue;
    if (exists(path.join(repoPath, name))) signals.add(tag);
  }

  // shallow scan for engine markers
  for (const entry of safeList(repoPath)) {
    const lower = entry.toLowerCase();
    if (lower.endsWith('.uproject')) signals.add('unreal');
    if (lower === 'project.godot') signals.add('godot');
  }

  const readme = readText(path.join(repoPath, 'README.md')).toLowerCase();
  const pythonDeps = [
    readText(path.join(repoPath, 'requirements.txt')),
    readText(path.join(repoPath, 'pyproject.toml')),
  ]
    .join('\n')
    .toLowerCase();
  if (/unity|unreal|godot|roblox|phaser|game design|gdd/.test(readme)) {
    signals.add('gamedev');
  }
  if (/aws|cdk|lambda|bedrock|iam/.test(readme)) signals.add('aws');
  if (/fusion|solidworks|solidcraft|cad\b/.test(readme)) signals.add('cad');
  if (/opencv|ultralytics|yolo|computer vision|albumentations/.test(`${readme}\n${pythonDeps}`)) {
    signals.add('computer-vision');
  }

  return [...signals];
}

function safeList(dir) {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function recommendProfile(signals) {
  if (signals.includes('cad')) return 'cad';
  if (signals.includes('gamedev') || signals.includes('unity') || signals.includes('godot') || signals.includes('unreal')) {
    return 'gamedev';
  }
  if (signals.includes('aws')) return 'aws';
  if (signals.includes('computer-vision')) return 'computer-vision';
  if (signals.includes('frontend') && signals.includes('backend')) return 'fullstack';
  if (signals.includes('frontend') || signals.includes('expo')) return 'frontend';
  if (signals.includes('node') || signals.includes('python') || signals.includes('rust') || signals.includes('go')) {
    return 'standard';
  }
  return 'standard';
}

function recommendExtras(signals, profile) {
  const extras = [];
  if (profile === 'gamedev') {
    extras.push('gdd-author', 'game-feel');
  }
  if (signals.includes('frontend')) {
    extras.push('frontend-motion-standards');
  }
  if (signals.includes('aws')) {
    extras.push('aws-well-architected-review');
  }
  return extras.filter((v, i, a) => a.indexOf(v) === i);
}

function inspectRepo(repoPath) {
  const target = path.resolve(repoPath || process.cwd());
  if (!exists(target)) throw new Error(`Path not found: ${target}`);

  const signals = detectSignals(target);
  const profile = recommendProfile(signals);
  const extras = recommendExtras(signals, profile);

  return {
    path: target,
    signals,
    profile,
    extras,
    command: [
      'npx',
      'glorious-agent-skills',
      'equip',
      target,
      '--profile',
      profile,
      ...(extras.length ? ['--extra', extras.join(',')] : []),
    ].join(' '),
  };
}

function printInspect(result) {
  console.log(`Repo: ${result.path}`);
  console.log(`Signals: ${result.signals.join(', ') || '(none)'}`);
  console.log(`Suggested profile: ${result.profile}`);
  console.log(
    `Suggested extras: ${result.extras.length ? result.extras.join(', ') : '(none)'}`
  );
  console.log('');
  console.log('Run:');
  console.log(`  ${result.command}`);
}

module.exports = {
  inspectRepo,
  printInspect,
  detectSignals,
  recommendProfile,
};
