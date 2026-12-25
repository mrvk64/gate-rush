#!/usr/bin/env node
// Builds dist/ — exactly the files a static host needs to serve Gate Rush as an installable web app (PWA).
// Usage: node tools/package.js            → dist/ (index.html, artifact.html, manifest, sw.js, css/, js/, icons/)
//        node tools/package.js --check    → also verifies every file sw.js pre-caches exists in dist/
//        node tools/package.js --lint     → 1.4.0 (A12, D46): NO build — checks that sw.js PRECACHE and index.html's
//                                           modulepreload list name exactly the js/*.js files, and prints the js/ download
//                                           size: raw bytes and gzip bytes (zlib level 9, summed per file — what a server
//                                           sends; the concatenated figure is printed beside it). Writes nothing, unless
//                                           --size-log <file> [--label <text>] appends one size row to that file.
//                                           --vs <file> (read only) or --size-log also print the change against the
//                                           log's newest row (the r8-140 head; every merge appends one); --allow <KB>
//                                           (1 KB = 1000 B) then FAILs when js/ raw grew by more (D46 allowances).
//                                           1.5.0: FAILs too when js/ is over JS_CAP (the owner's download caps).
//                                           1.7.1: every figure is of the SHIPPED copies; the source size is printed beside.
// Upload the dist/ folder to any static host with HTTPS (Netlify Drop, GitHub Pages, Cloudflare Pages, Vercel …).
//
// 1.7.1: dist/ ships js/*.js, css/*.css and sw.js without comments and indentation, since 1.9.0 js/*.js also with short names for
// everything that only one file sees (the repo keeps the sources as they are). tools/lib/strip.cjs, started here in its own node,
// writes the copies and proves each script is the same program with the same line numbers, up to those names (tools/lib/names.cjs
// chooses them, tools/lib/proof.cjs checks them); on any difference, or when this Node has no parser for the proof, the build
// stops before dist/ is touched.
//
// Round 5 (r5-ui-sw needsOtherGroup 4) — the release rule is enforced here: sw.js v4 serves every precached file
// cache-first from its own `gaterush-<VERSION>` cache, so a release whose sw.js is byte-identical never reaches an
// installed player, and a changed build under an UNCHANGED VERSION would install into the cache the running build still
// serves from. dist/sw.js therefore ends with a `// build <sha-256>` stamp of every shipped file's bytes (sw.js without its
// stamp included), and the build stops — before dist/ is touched — when the previous dist/sw.js has the same VERSION and a
// different stamp: bump VERSION in sw.js (or delete dist/ when the previous build never shipped).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
/** The js/ download caps --lint enforces: 1.7.1, on the shipped copies (1.5.0: 3,220,000 / 1,005,000, on the sources). */
const JS_CAP = { raw: 2100000, gzip: 600000 };
const VERSION_RE = /\bconst\s+VERSION\s*=\s*['"]([^'"]+)['"]/;   // js/main.js (the game version) and sw.js (the worker's)
const gzip9 = (b) => zlib.gzipSync(b, { level: 9 }).length;

if (process.argv.includes('--lint')) process.exit(lint());

/**
 * The shipped text of source files (js/*.js, css/*.css, sw.js): { file: text }. Line 1 carries the notice, with the version of
 * js/main.js. Ends the process when a copy cannot be proven the same program: nothing unproven is ever written.
 */
function shipped(files) {
  const app = VERSION_RE.exec(fs.readFileSync(path.join(ROOT, 'js/main.js'), 'utf8'));
  if (!app) { console.error("package: js/main.js has no line const VERSION = '…', which the notice of every shipped file names. dist/ is unchanged."); process.exit(1); }
  const args = ['--expose-internals', path.join(ROOT, 'tools/lib/strip.cjs'), ROOT, `/* Gate Rush ${app[1]} (c) 2026 mrvk64. All rights reserved. */`, ...files];
  let text;
  try {
    text = JSON.parse(execFileSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }));
  } catch (e) {
    console.error(`package: no shipped copies (tools/lib/strip.cjs: ${typeof e.status === 'number' ? 'exit code ' + e.status : e.message}). dist/ is unchanged.`);
    process.exit(1);
  }
  // the worker answers the title's "which build are you?" (GET_BUILD) with what it finds in the shipped js/main.js
  if ((VERSION_RE.exec(text['js/main.js']) || [])[1] !== app[1]) { console.error("package: the shipped js/main.js does not show its version as const VERSION = '…', where sw.js looks for it. dist/ is unchanged."); process.exit(1); }
  return text;
}

/** --lint: the PRECACHE / modulepreload lists against js/, and the raw / gzip bytes js/ ships. Returns the exit code. */
function lint() {
  const js = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).sort();
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pre = /\bPRECACHE\s*=\s*\[([\s\S]*?)\]/.exec(sw);
  const precached = new Set(pre ? [...pre[1].matchAll(/["']\.\/js\/([^"']+\.js)["']/g)].map((m) => m[1]) : []);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const preloaded = new Set([...html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*href="js\/([^"]+\.js)"/g)].map((m) => m[1]));
  const problems = [];
  for (const [name, set] of [['sw.js PRECACHE', precached], ['index.html modulepreload', preloaded]]) {
    const missing = js.filter((f) => !set.has(f)), stale = [...set].filter((f) => !js.includes(f));
    if (missing.length) problems.push(`${name} is missing ${missing.join(', ')}`);
    if (stale.length) problems.push(`${name} lists files not in js/: ${stale.join(', ')}`);
  }
  const text = shipped(js.map((f) => `js/${f}`));
  let raw = 0, gz = 0, srcRaw = 0, srcGz = 0;
  const bufs = [];
  for (const f of js) {
    const b = Buffer.from(text[`js/${f}`]), src = fs.readFileSync(path.join(ROOT, 'js', f));
    bufs.push(b); raw += b.length; gz += gzip9(b); srcRaw += src.length; srcGz += gzip9(src);
  }
  const cat = gzip9(Buffer.concat(bufs));
  const n = (v) => v.toLocaleString('en-US');
  console.log(`package --lint: ${js.length} js files; PRECACHE ${js.filter((f) => precached.has(f)).length}/${js.length}, modulepreload ${js.filter((f) => preloaded.has(f)).length}/${js.length}`);
  console.log(`package --lint: js/ as shipped: raw ${n(raw)} B, gzip ${n(gz)} B (zlib 9 per file; concatenated ${n(cat)} B); caps ${n(JS_CAP.raw)} / ${n(JS_CAP.gzip)}`);
  console.log(`package --lint: js/ sources, with comments and indentation: raw ${n(srcRaw)} B, gzip ${n(srcGz)} B`);
  if (raw > JS_CAP.raw) problems.push(`js/ raw ${n(raw)} B is over the ${n(JS_CAP.raw)} B cap`);
  if (gz > JS_CAP.gzip) problems.push(`js/ gzip ${n(gz)} B is over the ${n(JS_CAP.gzip)} B cap`);
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : null; };
  const logFile = arg('--size-log'), allow = arg('--allow'), ref = logFile || arg('--vs');
  const rows = ref && fs.existsSync(ref) ? fs.readFileSync(ref, 'utf8').split('\n').filter((l) => /\| raw \d+ \| gzip \d+/.test(l)) : [];
  let delta = '';
  const last = rows[rows.length - 1];
  if (last && !last.includes('| shipped |')) {   // a row from before 1.7.1
    console.log(`package --lint: no change figure: the newest row of ${ref} (${last.split(' | ')[1]}) holds source sizes, rows since 1.7.1 the shipped ones`);
    if (allow) problems.push('--allow needs a newest row with shipped sizes: append one with --size-log');
  } else if (last) {
    const sg = (v) => (v >= 0 ? '+' : '') + n(v);
    const dr = raw - Number(/raw (\d+)/.exec(last)[1]), dg = gz - Number(/gzip (\d+)/.exec(last)[1]);
    delta = `raw ${sg(dr)} gzip ${sg(dg)} vs ${last.split(' | ')[1]}`;
    if (allow) {
      const over = dr - Math.round(Number(allow) * 1000);
      delta += `, allowance ${allow} KB ${over > 0 ? `OVER by ${n(over)} B` : 'OK'}`;
      if (over > 0) problems.push(`js/ raw grew ${n(dr)} B: ${n(over)} B over the ${allow} KB allowance (D46: trim, or the steward rebalances)`);
    }
    console.log(`package --lint: ${delta}`);
  } else if (allow) problems.push('--allow needs --vs or --size-log naming a size log with at least one row');
  if (logFile) {
    let rev = '?';
    try { rev = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { rev = '?'; }
    const label = arg('--label') || rev;
    fs.appendFileSync(logFile, `${new Date().toISOString().slice(0, 16).replace('T', ' ')} | ${label} | ${rev} | ${js.length} files | raw ${raw} | gzip ${gz} | concat-gzip ${cat} | shipped | sources ${srcRaw} / ${srcGz}${delta ? ' | ' + delta : ''}\n`);
    console.log(`package --lint: size row appended to ${logFile}`);
  }
  for (const p of problems) console.error('package --lint: ' + p);
  console.log(problems.length ? `package --lint: FAIL (${problems.length})` : 'package --lint: OK');
  return problems.length ? 1 : 0;
}

// Rebuild artifact.html from index.html first so both shells match.
execFileSync(process.execPath, [path.join(ROOT, 'tools/build-artifact.js')], { stdio: 'inherit', cwd: ROOT });

// the shipped file list (dist/ mirrors it), the bytes of each file and their build stamp
const SHIP = ['index.html', 'artifact.html', 'manifest.webmanifest', 'sw.js'];
for (const dir of ['css', 'js', 'icons']) {
  for (const f of fs.readdirSync(path.join(ROOT, dir)).sort()) {
    if (fs.statSync(path.join(ROOT, dir, f)).isFile()) SHIP.push(`${dir}/${f}`);
  }
}
const text = shipped(SHIP.filter((f) => /\.(js|css)$/.test(f)));
const body = new Map(SHIP.map((rel) => [rel, rel in text ? Buffer.from(text[rel]) : fs.readFileSync(path.join(ROOT, rel))]));
const swVersion = (src) => (VERSION_RE.exec(src) || [])[1] || null;
const hash = crypto.createHash('sha256');
for (const [rel, buf] of body) hash.update(rel + '\0').update(buf).update('\0');
const BUILD = hash.digest('hex');
const VERSION = swVersion(text['sw.js']);
// the build stamp ends dist/sw.js (its bytes change with any shipped file, so the browser installs the new worker)
body.set('sw.js', Buffer.from(text['sw.js'].replace(/\n*$/, '\n') + `// build ${BUILD}\n`));
let prevSw = null;
try { prevSw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8'); } catch { prevSw = null; }
if (prevSw) {
  const prevVersion = swVersion(prevSw);
  const prevBuild = (/\n\/\/ build ([0-9a-f]{64})\n?$/.exec(prevSw) || [])[1] || null;
  if (prevVersion === VERSION && prevBuild !== BUILD) {
    console.error(`sw.js VERSION is still '${VERSION}' but the build changed (previous dist/sw.js stamp ${prevBuild ? prevBuild.slice(0, 12) : 'none'} → ${BUILD.slice(0, 12)}).`
      + '\nBump VERSION in sw.js for this release (ARCHITECTURE §15.4 release rule), or delete dist/ if the previous build never shipped. dist/ is unchanged.');
    process.exit(1);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

let bytes = 0;
for (const [rel, buf] of body) {
  const dst = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, buf);
  bytes += buf.length;
}

if (process.argv.includes('--check')) {
  const sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  // every './…' file path sw.js names (the PRECACHE list and the shell fallbacks), once each (round 4: the count printed
  // below used to include the three repeated './index.html' fallbacks)
  const listed = [...new Set([...sw.matchAll(/["'](\.\/[^"']+)["']/g)].map((m) => m[1].replace(/^\.\//, '')).filter((p) => p && !p.endsWith('/')))];
  const missing = listed.filter((p) => !fs.existsSync(path.join(DIST, p)));
  const jsFiles = SHIP.filter((f) => f.startsWith('js/'));
  const notCached = jsFiles.filter((f) => !listed.includes(f));
  if (missing.length || notCached.length) {
    console.error('sw.js precache problems:', { missing, notCached });
    process.exit(1);
  }
  console.log(`sw.js precache OK (${listed.length} files, all present in dist/; every js/ file listed; cache version ${VERSION}; build ${BUILD.slice(0, 12)})`);
}

console.log(`dist/ ready: ${SHIP.length} files, ${(bytes / 1024).toFixed(0)} KB; js/, css/ and sw.js without comments and indentation, js/ with short local names (${Object.keys(text).length} files, every script proven the same program)`);
