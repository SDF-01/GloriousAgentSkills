#!/usr/bin/env node
/**
 * Print HTML → PDF with zero margins + background (full-bleed black pages).
 * Headless Chrome/Edge + CDP Page.printToPDF. Zero npm deps (Node 22+ WebSocket).
 *
 * Usage: node print-html-to-pdf.mjs <input.html> <output.pdf>
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const [,, htmlArg, pdfArg] = process.argv;
if (!htmlArg || !pdfArg) {
  console.error('Usage: node print-html-to-pdf.mjs <input.html> <output.pdf>');
  process.exit(2);
}

const htmlPath = path.resolve(htmlArg);
const pdfPath = path.resolve(pdfArg);
if (!fs.existsSync(htmlPath)) {
  console.error('Missing HTML:', htmlPath);
  process.exit(1);
}

const browsers = [
  String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`,
  String.raw`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`,
  String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`,
  String.raw`C:\Program Files\Microsoft\Edge\Application\msedge.exe`,
].filter((p) => fs.existsSync(p));

if (!browsers.length) {
  console.error('Chrome/Edge not found');
  process.exit(1);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
    s.on('error', reject);
  });
}

async function waitJson(url, attempts = 50) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      /* retry */
    }
    await sleep(100);
  }
  throw new Error('DevTools endpoint not ready: ' + url);
}

const port = await freePort();
const userData = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'gas-pdf-'));
const child = spawn(
  browsers[0],
  [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userData}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ],
  { stdio: 'ignore', windowsHide: true },
);

let exitCode = 1;
try {
  const version = await waitJson(`http://127.0.0.1:${port}/json/version`);
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });

  let nextId = 0;
  const waiters = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
    if (msg.id != null && waiters.has(msg.id)) {
      const { resolve, reject } = waiters.get(msg.id);
      waiters.delete(msg.id);
      if (msg.error) reject(Object.assign(new Error(msg.error.message || 'CDP error'), { cdp: msg.error }));
      else resolve(msg.result);
    }
  });

  function call(method, params = {}, sessionId) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      waiters.set(id, { resolve, reject });
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      ws.send(JSON.stringify(payload));
    });
  }

  const { targetId } = await call('Target.createTarget', {
    url: pathToFileURL(htmlPath).href,
  });
  const { sessionId } = await call('Target.attachToTarget', {
    targetId,
    flatten: true,
  });

  await call('Page.enable', {}, sessionId);
  // Give mermaid CDN time (optional; diagrams may stay as source if offline)
  await sleep(3500);

  const pdf = await call(
    'Page.printToPDF',
    {
      printBackground: true,
      preferCSSPageSize: true,
      paperWidth: 8.5,
      paperHeight: 11,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      displayHeaderFooter: false,
    },
    sessionId,
  );

  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.writeFileSync(pdfPath, Buffer.from(pdf.data, 'base64'));
  console.log('Wrote', pdfPath, fs.statSync(pdfPath).size, 'bytes');
  ws.close();
  exitCode = 0;
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  try { child.kill(); } catch { /* ignore */ }
  // Windows may hold locks briefly
  await sleep(200);
  try { fs.rmSync(userData, { recursive: true, force: true }); } catch { /* ignore */ }
}

process.exit(exitCode);
