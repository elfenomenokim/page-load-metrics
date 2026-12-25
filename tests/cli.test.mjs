// CLI tests: pure summary/compare functions, plus one live run when Chrome is available.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findChrome, fullUrl, main, median, previous, rating, render, summarize } from '../cli.mjs';

const run = (ttfb, lcp, cls) => ({
  url: 'https://example.com/',
  env: { viewport: '1350x940', dpr: 1, mobile_ua: false },
  metrics: { ttfb: { ms: ttfb }, fcp: { ms: 200 }, lcp: lcp == null ? null : { ms: lcp, element: `img ${lcp}` }, cls: { value: cls }, blocking: { blocking_ms: 0 }, dom_content_loaded: 300, load: 400 },
  resources: { transfer_kb: 10, count: 3 },
});

test('median ignores unknown values and averages an even count', () => {
  assert.equal(median([3, null, 1, 2]), 2);
  assert.equal(median([1, 4]), 2.5);
  assert.equal(median([null, undefined]), null);
});

test('an address without a scheme gets one', () => {
  assert.equal(fullUrl('example.com'), 'https://example.com');
  assert.equal(fullUrl('localhost:3000/a'), 'http://localhost:3000/a');
  assert.equal(fullUrl('127.0.0.1:8080'), 'http://127.0.0.1:8080');
  assert.equal(fullUrl('http://example.com'), 'http://example.com');
  assert.equal(fullUrl('data:text/html,hi'), 'data:text/html,hi');
});

test('Chrome is found where Windows installs it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plm-win-'));
  const keys = ['CHROME_PATH', 'PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'];
  const old = keys.map((k) => process.env[k]);
  try {
    keys.forEach((k) => delete process.env[k]);
    process.env.LOCALAPPDATA = dir;
    const exe = join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe');
    mkdirSync(join(exe, '..'), { recursive: true });
    writeFileSync(exe, '');
    assert.equal(findChrome(), exe);
  } finally {
    keys.forEach((k, i) => { if (old[i] == null) delete process.env[k]; else process.env[k] = old[i]; });
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rating follows the bands and leaves unknown unrated', () => {
  assert.equal(rating(800, [800, 1800]), 'good');
  assert.equal(rating(801, [800, 1800]), 'needs-improvement');
  assert.equal(rating(1801, [800, 1800]), 'poor');
  assert.equal(rating(null, [800, 1800]), null);
});

test('summarize keeps unknown as null and counts known runs', () => {
  const s = summarize([run(100, 2000, 0.01), run(300, null, null), run(200, 3000, 0.2)], 'https://example.com/');
  assert.equal(s.median.ttfb.value, 200);
  assert.equal(s.median.lcp.value, 2500);
  assert.equal(s.median.lcp.known, 2);
  assert.equal(s.median.cls.rating, 'needs-improvement');
  assert.ok(['img 2000', 'img 3000'].includes(s.lcp_element));
});

test('previous matches URL and viewport; render shows the change', () => {
  const a = summarize([run(100, 1000, 0)], 'https://example.com/');
  const b = summarize([run(150, 1000, 0)], 'https://example.com/');
  const other = { ...summarize([run(1, 1, 0)], 'https://example.com/'), env: { viewport: '412x915', mobile_ua: true } };
  assert.equal(previous([a, other], b), a);
  const text = render(b, a);
  assert.match(text, /ttfb\s+150 ms\s+good\s+\+50 ms \(\+50%\)/);
});

test('throttled and unthrottled runs of one URL are kept apart', () => {
  const plain = summarize([run(100, 1000, 0)], 'https://example.com/');
  const slow = summarize([run(400, 3000, 0)], 'https://example.com/', { throttle: 'slow-4g + cpu 4x' });
  assert.equal(previous([plain], slow), null);
  assert.equal(previous([plain, slow], summarize([run(410, 3100, 0)], 'https://example.com/', { throttle: 'slow-4g + cpu 4x' })), slow);
  assert.match(render(slow, null), /slow-4g \+ cpu 4x/);
});

test('summarize subcommand reads saved snippet results', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'plm-test-'));
  try {
    const f = join(dir, 'runs.jsonl');
    writeFileSync(f, [run(100, 1000, 0), run(200, 1100, 0), run(300, 1200, 0)].map((r) => JSON.stringify(r)).join('\n'));
    const out = [];
    const log = console.log;
    console.log = (x) => out.push(x);
    try { assert.equal(await main(['summarize', f, '--store', dir]), 0); } finally { console.log = log; }
    assert.match(out.join('\n'), /ttfb\s+200 ms/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the npm-style symlinked command runs and prints through a pipe', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plm-link-'));
  try {
    const link = join(dir, 'page-load-metrics');
    symlinkSync(new URL('../cli.mjs', import.meta.url).pathname, link);
    const version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
    assert.equal(execFileSync(process.execPath, [link, '--version'], { encoding: 'utf8' }).trim(), version);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// A stand-in for Chrome: a script that behaves like one that starts slowly, fails or hangs.
async function withFakeChrome(script, args) {
  const dir = mkdtempSync(join(tmpdir(), 'plm-fake-'));
  const old = process.env.TMPDIR;
  try {
    const fake = join(dir, 'chrome');
    writeFileSync(fake, `#!/bin/sh\n${script}\n`, { mode: 0o755 });
    process.env.TMPDIR = dir;
    const start = Date.now();
    const err = await main(['http://127.0.0.1:9/', '--chrome', fake, '--no-save', '--json', ...args]).then(() => null, (e) => e);
    return { err, ms: Date.now() - start, left: readdirSync(dir).filter((f) => f !== 'chrome') };
  } finally {
    if (old == null) delete process.env.TMPDIR; else process.env.TMPDIR = old;
    rmSync(dir, { recursive: true, force: true });
  }
}
const PROFILE = 'for a in "$@"; do case "$a" in --user-data-dir=*) p="${a#*=}";; esac; done';

test('Chrome may need longer than 10 s to open its port', { skip: process.platform === 'win32' }, async () => {
  const { err } = await withFakeChrome(`${PROFILE}; sleep 11; printf '9\\n/devtools' > "$p/DevToolsActivePort"; exec sleep 5`, ['--timeout', '1000']);
  assert.equal(err.message, 'DevTools connection failed'); // the port came late and was used; nothing listens on it
});

test('a Chrome that ends at once is reported with its own message', { skip: process.platform === 'win32' }, async () => {
  const { err, ms, left } = await withFakeChrome('echo "No usable sandbox!" >&2; exit 3', []);
  assert.match(err.message, /ended before it opened a DevTools port \(exit code 3\)\n  No usable sandbox!/);
  assert.ok(ms < 5000, `took ${ms} ms`);
  assert.deepEqual(left, []);
});

test('help names every option', async () => {
  const out = [];
  const log = console.log;
  console.log = (x) => out.push(x);
  try { await main(['--help']); } finally { console.log = log; }
  for (const word of ['--timeout 60000', 'viewport and throttling']) assert.ok(out.join('\n').includes(word), word);
});

const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));

test('live: measures a local page in headless Chrome', { skip: !chrome && 'Chrome not found' }, async () => {
  const page = '<!doctype html><title>t</title><h1>Hello</h1><p>' + 'text '.repeat(200) + '</p>';
  const server = createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(page); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const dir = mkdtempSync(join(tmpdir(), 'plm-live-'));
  const out = [];
  const log = console.log;
  try {
    console.log = (x) => out.push(x);
    await main([`http://127.0.0.1:${server.address().port}/`, '--runs', '1', '--settle', '200', '--throttle', '--json', '--store', dir]);
  } finally { console.log = log; server.closeAllConnections(); server.close(); rmSync(dir, { recursive: true, force: true }); }
  const s = JSON.parse(out.join('\n'));
  assert.equal(s.runs, 1);
  assert.equal(s.env.throttle, 'slow-4g + cpu 4x');
  assert.ok(s.median.fcp.value > 0, 'headless Chrome reports first contentful paint');
  assert.ok(s.median.lcp.value > 0, 'headless Chrome reports largest contentful paint');
});

test('live: an address that cannot load fails at once, without a stack trace', { skip: !chrome && 'Chrome not found' }, () => {
  const cli = new URL('../cli.mjs', import.meta.url).pathname;
  const r = spawnSync(process.execPath, [cli, 'http://no-such-host.invalid/', '--no-save', '--chrome', chrome], { encoding: 'utf8', timeout: 45000 });
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), 'page-load-metrics: navigation failed: net::ERR_NAME_NOT_RESOLVED');
});
