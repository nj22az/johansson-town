#!/usr/bin/env node
/**
 * Source-module evidence for Tama and harbour gulls; never a published/full-World check.
 * Default/--prepare writes a fresh capture manifest without loading Playwright or opening a browser.
 * Explicit --render uses one software Chromium page, serially, and writes paired PNGs plus a review gallery.
 *
 * node tools/animal-render-check.mjs --prepare
 * node tools/animal-render-check.mjs --render --cases=tama-sit,gull-flap --views=gameplay
 * node tools/animal-render-check.mjs --render --cases=tama-sleep,tama-walk,gull-glide --views=front,side
 * --out=/workspace/johansson-checks/my-fresh-directory --viewports=desktop,mobile --contexts=alone,ground
 * --no-strips skips only the extra labeled OFF/ON gallery screenshots.
 */
import {createHash, randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdir, readFile, realpath, stat, writeFile} from 'node:fs/promises';
import {dirname, extname, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCOPE = 'SOURCE MODULE SCENE RENDER';
const LIMIT = 'Source modules in an isolated fixture scene. Not published, full-World, physical-device, or aesthetic verification.';
const CASES = ['tama-sit', 'tama-sleep', 'tama-walk', 'gull-flap', 'gull-glide'];
const VIEWS = ['gameplay', 'front', 'three-quarter', 'side', 'near', 'offaxis'];
const VIEWPORTS = {desktop: {width: 1280, height: 800}, mobile: {width: 390, height: 844}};
const SEEDS = [
  'tools/animal-render-check.mjs', 'tools/animal-render-fixture.js',
  'src/world/tama.js', 'src/world/gulls.js', 'src/render/pixel-sprite.js',
  'src/render/cel.js', 'src/render/ink-pipeline.js', 'src/render/kikkou-ids.js',
  'src/render/ink-recovery.js', 'src/input/camera-controls.js', 'vendor/three.module.js',
];
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm', '.glb': 'model/gltf-binary'};
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const inside = (root, file) => file === root || file.startsWith(root + sep);
const slash = value => value.split(sep).join('/');
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const errorText = error => String(error?.stack || error);

function options(args) {
  const parsed = {render: false, prepare: false, strips: true};
  for (let i = 0; i < args.length; i++) {
    const [flag, ...rest] = args[i].split('=');
    if (['--render', '--prepare', '--help', '--no-strips'].includes(flag)) {
      if (rest.length) throw new Error(`${flag} takes no value`);
      if (flag === '--no-strips') parsed.strips = false;
      else parsed[flag.slice(2)] = true;
      continue;
    }
    if (!['--out', '--cases', '--views', '--viewports', '--contexts'].includes(flag)) throw new Error(`Unknown argument: ${args[i]}`);
    const value = rest.length ? rest.join('=') : args[++i];
    if (!value || value.startsWith('--')) throw new Error(`${flag} needs a value`);
    parsed[flag.slice(2)] = value;
  }
  if (parsed.prepare && parsed.render) throw new Error('Choose --prepare or --render, not both');
  const list = (key, fallback, allowed) => {
    const selected = (parsed[key] || fallback).split(',');
    if (selected.some(value => !allowed.includes(value))) throw new Error(`--${key} must use: ${allowed.join(',')}`);
    if (new Set(selected).size !== selected.length) throw new Error(`--${key} has duplicate entries`);
    return selected;
  };
  return {...parsed, cases: list('cases', 'tama-sit,gull-flap', CASES),
    views: list('views', 'gameplay', VIEWS),
    viewports: list('viewports', 'desktop,mobile', Object.keys(VIEWPORTS)),
    contexts: list('contexts', 'alone,ground', ['alone', 'ground'])};
}

// Tokenize just enough JavaScript to find import/export specifiers without treating comments or quoted documentation
// as imports. Literal dynamic imports and re-exports are included; computed imports are explicitly listed separately.
function importSpecifiers(source) {
  const tokens = [];
  for (let i = 0; i < source.length;) {
    const char = source[i];
    if (/\s/.test(char)) {i++; continue;}
    if (source.startsWith('//', i)) {const end = source.indexOf('\n', i + 2); i = end < 0 ? source.length : end + 1; continue;}
    if (source.startsWith('/*', i)) {const end = source.indexOf('*/', i + 2); i = end < 0 ? source.length : end + 2; continue;}
    if (char === '"' || char === "'" || char === '`') {
      const quote = char; let value = '', computed = false; i++;
      while (i < source.length && source[i] !== quote) {
        if (source[i] === '\\') {value += source[i + 1] || ''; i += 2;}
        else {if (quote === '`' && source.startsWith('${', i)) computed = true; value += source[i++];}
      }
      i++; tokens.push({kind: computed ? 'template' : 'string', value}); continue;
    }
    if (/[A-Za-z_$]/.test(char)) {
      const start = i++;
      while (i < source.length && /[A-Za-z0-9_$]/.test(source[i])) i++;
      tokens.push({kind: 'word', value: source.slice(start, i)}); continue;
    }
    tokens.push({kind: 'punctuation', value: char}); i++;
  }
  const found = new Set(), computed = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.kind !== 'word' || !['import', 'export'].includes(token.value)) continue;
    if (token.value === 'import' && tokens[i + 1]?.value === '.') continue;
    if (token.value === 'import' && tokens[i + 1]?.value === '(') {
      if (tokens[i + 2]?.kind === 'string' && [')', ','].includes(tokens[i + 3]?.value)) found.add(tokens[i + 2].value);
      else computed.push(tokens.slice(i, i + 5).map(t => t.value).join(' ').slice(0, 180));
      continue;
    }
    if (token.value === 'import' && tokens[i + 1]?.kind === 'string') {found.add(tokens[i + 1].value); continue;}
    for (let j = i + 1; j < tokens.length; j++) {
      if (tokens[j].value === ';' || (tokens[j].kind === 'word' && ['import', 'export'].includes(tokens[j].value))) break;
      if (tokens[j].value === 'from' && tokens[j + 1]?.kind === 'string') {found.add(tokens[j + 1].value); break;}
    }
  }
  return {literal: [...found], computed};
}

async function sourceSnapshot() {
  const files = new Map(), imports = [], computedImports = [];
  const sourceRoot = await realpath(ROOT);
  async function visit(file) {
    const actual = await realpath(file);
    if (!inside(sourceRoot, actual)) throw new Error(`Local source dependency escapes Town: ${file}`);
    const name = slash(relative(sourceRoot, actual));
    if (files.has(name)) return;
    const bytes = await readFile(actual);
    files.set(name, {path: name, bytes: bytes.length, sha256: sha256(bytes)});
    if (!['.js', '.mjs', '.cjs'].includes(extname(actual))) return;
    const specs = importSpecifiers(bytes.toString('utf8'));
    for (const expression of specs.computed) computedImports.push({from: name, expression});
    for (const specifier of specs.literal) {
      const clean = specifier.split(/[?#]/, 1)[0];
      let dependency;
      if (clean.startsWith('.')) dependency = resolve(dirname(actual), clean);
      else if (clean.startsWith('/johansson-town/')) dependency = resolve(sourceRoot, clean.slice('/johansson-town/'.length));
      else if (clean.startsWith('/') && !clean.startsWith('//')) dependency = resolve(sourceRoot, '.' + clean);
      else continue; // Node built-ins and bare package/remote imports are not local browser source dependencies.
      imports.push({from: name, specifier, to: slash(relative(sourceRoot, dependency))});
      await visit(dependency);
    }
  }
  for (const seed of SEEDS) await visit(resolve(sourceRoot, seed));
  const sorted = [...files.values()].sort((a, b) => a.path.localeCompare(b.path));
  return {at: new Date().toISOString(), algorithm: 'SHA-256',
    sourceHash: sha256(JSON.stringify(sorted)), files: sorted,
    imports: imports.sort((a, b) => `${a.from}:${a.specifier}`.localeCompare(`${b.from}:${b.specifier}`)),
    computedImports, coverage: 'Explicit creature/render/camera seeds and recursive local static and literal dynamic imports. Computed imports listed, not executed.'};
}

function changedSources(before, after) {
  const pre = new Map(before.files.map(file => [file.path, file.sha256]));
  const post = new Map(after.files.map(file => [file.path, file.sha256]));
  return [...new Set([...pre.keys(), ...post.keys()])].sort().filter(path => pre.get(path) !== post.get(path))
    .map(path => ({path, before: pre.get(path) || null, after: post.get(path) || null}));
}

async function freshOutput(path) {
  await mkdir(path, {recursive: true});
  const actual = await realpath(path), sourceRoot = await realpath(ROOT);
  if (inside(sourceRoot, actual)) throw new Error('Evidence output must be outside the Town source tree');
  try {await stat(resolve(actual, 'manifest.json'));}
  catch (error) {if (error.code === 'ENOENT') return actual; throw error;}
  throw new Error(`Output already has a manifest; choose a fresh directory: ${actual}`);
}

async function startServer(output) {
  const sourceRoot = await realpath(ROOT), evidenceRoot = await realpath(output);
  const server = createServer(async (request, response) => {
    const headers = {'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'cross-origin-resource-policy': 'same-origin'};
    try {
      if (!['GET', 'HEAD'].includes(request.method)) {response.writeHead(405, headers); response.end(); return;}
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      if (pathname === '/favicon.ico') {response.writeHead(204, headers); response.end(); return;}
      if (pathname === '/blank') {
        response.writeHead(200, {...headers, 'content-type': MIME['.html']});
        response.end(request.method === 'HEAD' ? '' : '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Source animal fixture</title></head><body style="margin:0"></body></html>'); return;
      }
      let base, suffix;
      if (pathname.startsWith('/johansson-town/')) {base = sourceRoot; suffix = pathname.slice('/johansson-town/'.length);}
      else if (pathname.startsWith('/evidence/')) {base = evidenceRoot; suffix = pathname.slice('/evidence/'.length);}
      else {response.writeHead(404, headers); response.end(); return;}
      if (!suffix || suffix.includes('\0') || suffix.split(/[\\/]/).some(part => part.startsWith('.') || part === 'node_modules')) throw new Error('Unsafe path');
      const file = await realpath(resolve(base, suffix));
      if (!inside(base, file) || !(await stat(file)).isFile()) throw new Error('Unsafe path');
      const bytes = await readFile(file);
      response.writeHead(200, {...headers, 'content-type': MIME[extname(file)] || 'application/octet-stream'});
      response.end(request.method === 'HEAD' ? undefined : bytes);
    } catch {
      response.writeHead(404, headers); response.end();
    }
  });
  await new Promise((accept, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', accept);});
  return {server, origin: `http://127.0.0.1:${server.address().port}`};
}

function pngBytes(dataUrl) {
  if (typeof dataUrl !== 'string' || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) throw new Error('Fixture must return a base64 PNG data URL for each image');
  const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  if (bytes.length < 45 || !bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    || bytes.toString('ascii', 12, 16) !== 'IHDR' || bytes.toString('ascii', bytes.length - 8, bytes.length - 4) !== 'IEND') throw new Error('Fixture returned invalid PNG bytes');
  return {bytes, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20)};
}

const CSS = `body{margin:0;background:#f5efdf;color:#242333;font:16px/1.45 system-ui,sans-serif}main{max-width:1500px;margin:auto;padding:24px}h1{margin:0 0 8px}h2{font-size:20px}p{margin:8px 0}code{overflow-wrap:anywhere}article{border-top:2px solid #242333;margin-top:28px;padding-top:12px}.pair,.diagnostics{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0;background:#fff9ed}figcaption{font-weight:700;padding:8px 12px}img{display:block;width:100%;height:auto}.transparent{background-color:#fff;background-image:linear-gradient(45deg,#ddd 25%,transparent 25%),linear-gradient(-45deg,#ddd 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#ddd 75%),linear-gradient(-45deg,transparent 75%,#ddd 75%);background-size:20px 20px;background-position:0 0,0 10px,10px -10px,-10px 0}.native{image-rendering:pixelated;max-height:420px;object-fit:contain}.diagnostics{margin-top:14px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;background:#fff9ed;padding:12px}.status{font-weight:700}.failed{color:#9b2420}.pending{color:#705319}.passed{color:#27573c}a{color:#075a69}.strip{width:max-content;padding:12px}.strip header{width:calc(var(--image-width) + var(--image-width) + 12px);overflow-wrap:anywhere;padding:0 0 12px}.strip .pair{gap:12px}.strip figure{width:var(--image-width)}.strip img{width:var(--image-width);height:var(--image-height)}@media(max-width:650px){main{padding:14px}.diagnostics{grid-template-columns:1fr}}`;
const documentHtml = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>${escapeHtml(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;
const figure = (label, path, className = '') => `<figure><figcaption>${escapeHtml(label)}</figcaption><img class="${className}" src="${escapeHtml(path)}" alt="${escapeHtml(label)}"></figure>`;

function pairHtml(row, prefix = '') {
  return `<div class="pair">${figure('Kikkou OFF · same view', prefix + row.files.off)}${figure('Kikkou ON · same view', prefix + row.files.on)}</div>`;
}

async function writeGallery(manifest, output) {
  const body = `<main><h1>${SCOPE}</h1><p>${LIMIT}</p><p class="status">Status: ${escapeHtml(manifest.status)}</p>
    <p>Run: <code>${escapeHtml(manifest.runId)}</code><br>Source SHA-256: <code>${escapeHtml(manifest.sourceHash || 'not collected')}</code></p>
    <p><a href="manifest.json">Complete manifest</a> · ${manifest.captureMatrix.length} intended matrix rows. Prepared or pending rows contain no rendered evidence.</p>
    <p>Desktop/mobile are CSS viewport sizes in software Chromium; this does not establish device performance or appearance.</p>
    ${manifest.errors.length ? `<pre class="failed">${escapeHtml(manifest.errors.join('\n'))}</pre>` : ''}
    ${manifest.captureMatrix.map(row => `<article id="${row.id}"><h2>${escapeHtml(row.id)}</h2><p class="status ${row.status.startsWith('failed') ? 'failed' : row.status.startsWith('passed') ? 'passed' : 'pending'}">${escapeHtml(row.status)}</p>
      ${row.images?.off && row.images?.on ? pairHtml(row) : '<p>Not captured. No PNG evidence exists for this row.</p>'}
      ${row.images?.raw && row.images?.native ? `<div class="diagnostics">${figure('Raw sprite card · transparent · no postprocessing', row.files.raw, 'transparent')}${figure('Native body target · transparency diagnostic · before card ink', row.files.native, 'transparent native')}</div>` : ''}
      ${row.stripSaved ? `<p><a href="${row.files.strip}">Labeled OFF/ON strip PNG</a></p>` : ''}
      <details><summary>Camera, subject, metrics and checks</summary><pre>${escapeHtml(JSON.stringify({runId: manifest.runId, sourceHash: manifest.sourceHash, scope: SCOPE, viewport: row.viewport, context: row.context, camera: row.camera, subject: row.subject, metrics: row.metrics, checks: row.checks, errors: row.errors}, null, 2))}</pre></details>
      <p><a href="${row.files.metadata}">Row metadata</a></p></article>`).join('\n')}</main>`;
  await writeFile(resolve(output, 'review.html'), documentHtml(SCOPE, body));
}

async function writeState(manifest, output) {
  await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await writeGallery(manifest, output);
}

async function writeRow(row, manifest, output) {
  await writeFile(resolve(output, row.files.metadata), JSON.stringify({runId: manifest.runId, sourceHash: manifest.sourceHash, scope: SCOPE, limitations: LIMIT, ...row}, null, 2) + '\n');
}

async function render(manifest, output, opts) {
  let server, browser, context;
  manifest.status = 'rendering-not-complete';
  await writeState(manifest, output);
  try {
    const serving = await startServer(output); server = serving.server;
    // Deliberately inside the explicit render branch: prepare/help never import Playwright or launch Chromium.
    const {chromium} = await import('playwright');
    manifest.browser.launchAttempted = true;
    browser = await chromium.launch({headless: true, executablePath: manifest.browser.executablePath,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']});
    manifest.browser.version = browser.version();
    context = await browser.newContext({viewport: VIEWPORTS.desktop, deviceScaleFactor: 1, serviceWorkers: 'block'});
    const page = await context.newPage();
    page.setDefaultTimeout(120000); page.setDefaultNavigationTimeout(120000);
    let activeRow = null;
    const browserError = (kind, message) => manifest.browser.errors.push({kind, message, row: activeRow?.id || null});
    page.on('pageerror', error => browserError('pageerror', errorText(error)));
    page.on('console', message => {
      if (message.type() === 'error') browserError('console', message.text());
      else if (message.type() === 'warning') manifest.browser.warnings.push({message: message.text(), row: activeRow?.id || null});
    });
    page.on('requestfailed', request => browserError('requestfailed', `${request.url()}: ${request.failure()?.errorText}`));
    page.on('response', response => {if (response.status() >= 400) browserError('http', `${response.status()} ${response.url()}`);});
    page.on('crash', () => browserError('crash', 'Chromium page crashed'));
    await page.goto(serving.origin + '/blank');
    for (const row of manifest.captureMatrix) {
      activeRow = row; const errorsAtStart = manifest.browser.errors.length;
      row.status = 'rendering-not-complete'; row.startedAt = new Date().toISOString();
      try {
        await page.setViewportSize({width: row.viewport.width, height: row.viewport.height});
        const result = await page.evaluate(async options => {
          const fixture = await import('/johansson-town/tools/animal-render-fixture.js');
          return fixture.captureAnimalPair(options);
        }, {caseId: row.caseId, view: row.view, viewport: row.viewport, context: row.context});
        if (!result || !Array.isArray(result.checks) || result.checks.length === 0) throw new Error('Fixture returned no checks');
        row.metrics = result.metrics; row.camera = result.camera; row.subject = result.subject; row.fixtureScope = result.scope;
        row.checks = result.checks;
        if (!row.camera || !row.subject || !row.metrics || !row.fixtureScope) throw new Error('Fixture omitted camera, subject, metrics, or scope metadata');
        row.images = {};
        for (const key of ['off', 'on', 'raw', 'native']) {
          const image = pngBytes(result.images?.[key]);
          if (['off', 'on'].includes(key) && (image.width !== row.viewport.width || image.height !== row.viewport.height)) throw new Error(`${key} PNG size differs from the requested viewport`);
          await writeFile(resolve(output, row.files[key]), image.bytes);
          row.images[key] = {path: row.files[key], bytes: image.bytes.length, sha256: sha256(image.bytes), width: image.width, height: image.height};
        }
        for (const check of row.checks) if (typeof check?.name !== 'string' || check.ok !== true) row.errors.push(`Fixture check failed: ${JSON.stringify(check)}`);
      } catch (error) {row.errors.push(errorText(error));}
      row.errors.push(...manifest.browser.errors.slice(errorsAtStart).map(error => `${error.kind}: ${error.message}`));
      row.status = row.errors.length ? 'failed-render' : 'captured-pending-final-checks';
      row.completedAt = new Date().toISOString();
      await writeRow(row, manifest, output); await writeState(manifest, output);
      console.log(`${row.status} ${row.id}`);
    }
    if (opts.strips) {
      for (const row of manifest.captureMatrix) {
        if (!row.images?.off || !row.images?.on) continue;
        activeRow = row; const errorsAtStart = manifest.browser.errors.length;
        try {
          const stripHtml = `${row.id}-strip.html`;
          await writeFile(resolve(output, stripHtml), documentHtml(`${row.id} · ${SCOPE}`,
            `<div class="strip" style="--image-width:${row.viewport.width}px;--image-height:${row.viewport.height}px"><header><strong>${SCOPE} · ${escapeHtml(row.id)}</strong><br>${escapeHtml(LIMIT)}<br>Run: ${escapeHtml(manifest.runId)}<br>Source SHA-256: ${escapeHtml(manifest.sourceHash)}</header>${pairHtml(row)}</div>`));
          await page.setViewportSize({width: row.viewport.width * 2 + 40, height: row.viewport.height + 200});
          await page.goto(`${serving.origin}/evidence/${stripHtml}`);
          await page.evaluate(async () => {await Promise.all([...document.images].map(image => image.decode()));});
          await page.locator('.strip').screenshot({path: resolve(output, row.files.strip), animations: 'disabled'});
          const bytes = await readFile(resolve(output, row.files.strip));
          row.stripSaved = true; row.strip = {path: row.files.strip, bytes: bytes.length, sha256: sha256(bytes)};
        } catch (error) {row.errors.push(`Labeled strip: ${errorText(error)}`);}
        row.errors.push(...manifest.browser.errors.slice(errorsAtStart).map(error => `${error.kind}: ${error.message}`));
        if (row.errors.length) row.status = 'failed-render';
        await writeRow(row, manifest, output);
      }
    }
    activeRow = null;
  } catch (error) {manifest.errors.push(errorText(error));}
  finally {
    try {if (context) await context.close();} catch (error) {manifest.errors.push(`Context close: ${errorText(error)}`);}
    try {if (browser) await browser.close();} catch (error) {manifest.errors.push(`Browser close: ${errorText(error)}`);}
    try {if (server) await new Promise((accept, reject) => server.close(error => error ? reject(error) : accept()));} catch (error) {manifest.errors.push(`Server close: ${errorText(error)}`);}
    try {
      manifest.source.post = await sourceSnapshot();
      manifest.source.changedFiles = changedSources(manifest.source.pre, manifest.source.post);
      manifest.source.unchangedDuringRender = manifest.source.changedFiles.length === 0;
      if (!manifest.source.unchangedDuringRender) manifest.errors.push('Source files changed during rendering. All captures require a fresh run.');
    } catch (error) {manifest.source.unchangedDuringRender = false; manifest.errors.push(`Post-render source hashes: ${errorText(error)}`);}
    const failed = manifest.errors.length > 0 || manifest.browser.errors.length > 0
      || manifest.captureMatrix.some(row => row.errors.length > 0 || row.status !== 'captured-pending-final-checks');
    manifest.status = failed ? 'failed-source-module-render' : 'passed-source-module-render-checks';
    for (const row of manifest.captureMatrix) {
      if (!manifest.source.unchangedDuringRender && row.images) row.errors.push('Source changed or post-render hashes unavailable; capture provenance invalid.');
      if (row.status === 'captured-pending-final-checks') row.status = row.errors.length ? 'failed-source-provenance' : 'passed-source-module-render-checks';
      await writeRow(row, manifest, output);
    }
    manifest.completedAt = new Date().toISOString();
    await writeState(manifest, output);
    if (failed) process.exitCode = 1;
  }
}

async function main() {
  const opts = options(process.argv.slice(2));
  if (opts.help) {
    console.log(`Source-only animal render evidence. Default: --prepare (no browser).\n\n--prepare | --render\n--out=<fresh directory outside Town>\n--cases=${CASES.join(',')}\n--views=${VIEWS.join(',')}\n--viewports=desktop,mobile (1280x800, 390x844)\n--contexts=alone,ground\n--no-strips\n\n${SCOPE}: ${LIMIT}`); return;
  }
  const runId = new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8);
  const output = await freshOutput(resolve(opts.out || `/workspace/johansson-checks/${runId}`));
  const captureMatrix = [];
  for (const caseId of opts.cases) for (const view of opts.views) for (const name of opts.viewports) for (const context of opts.contexts) {
    const id = `${caseId}-${view}-${name}-${context}`;
    captureMatrix.push({id, caseId, view, viewport: {name, ...VIEWPORTS[name]}, context,
      status: 'pending-not-rendered', errors: [], checks: [],
      files: {off: `${id}-off.png`, on: `${id}-on.png`, raw: `${id}-raw.png`, native: `${id}-native.png`,
        strip: `${id}-strip.png`, metadata: `${id}.json`}});
  }
  const manifest = {schemaVersion: 1, runId, createdAt: new Date().toISOString(), completedAt: null,
    status: 'preparing-not-rendered', mode: opts.render ? 'render' : 'prepare', scope: SCOPE, limitations: LIMIT,
    claims: {publishedWorldVerified: false, fullWorldVerified: false, physicalDeviceVerified: false, aestheticQualityVerified: false},
    sourceHash: null, source: {root: ROOT, kind: 'actual-working-tree-source', seeds: SEEDS, pre: null, post: null, unchangedDuringRender: null},
    requested: {cases: opts.cases, views: opts.views, viewports: opts.viewports, contexts: opts.contexts, labeledStrips: opts.strips},
    browser: {launchAttempted: false, executablePath: process.env.TOWN_CHROMIUM_PATH || '/usr/bin/chromium',
      renderer: 'Software Chromium via ANGLE SwiftShader', errors: [], warnings: []}, errors: [], captureMatrix};
  try {
    await writeState(manifest, output);
    manifest.source.pre = await sourceSnapshot(); manifest.sourceHash = manifest.source.pre.sourceHash;
    if (opts.render) await render(manifest, output, opts);
    else {manifest.status = 'prepared-not-rendered'; manifest.completedAt = new Date().toISOString(); await writeState(manifest, output);}
  } catch (error) {
    manifest.errors.push(errorText(error));
    manifest.status = manifest.browser.launchAttempted ? 'failed-source-module-render' : 'failed-preparation-not-rendered';
    manifest.completedAt = new Date().toISOString(); await writeState(manifest, output); process.exitCode = 1;
  }
  console.log(JSON.stringify({status: manifest.status, scope: SCOPE, runId, sourceHash: manifest.sourceHash,
    rows: captureMatrix.length, manifest: resolve(output, 'manifest.json'), review: resolve(output, 'review.html')}));
}

main().catch(error => {console.error(errorText(error)); process.exitCode = 1;});
