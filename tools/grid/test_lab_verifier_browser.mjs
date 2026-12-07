// Headless browser check of the Grid Lab's signed receipts, chained ledger and ledger verifier, and of the
// monitor's receipt import. Everything is signed in the browser under test; no outside network is used.
// Serve the repository first:  python3 -m http.server 8765 --bind 127.0.0.1
//   node tools/grid/test_lab_verifier_browser.mjs      (CHROME_PATH=/path/to/chrome to use a local browser)
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const base = process.env.GRID_TEST_URL || 'http://127.0.0.1:8765/grid/';
const artifacts = join(root, 'artifacts', 'lab-verifier');
fs.mkdirSync(artifacts, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, serviceWorkers: 'block' });
await context.route('**/*', (r) => (r.request().url().startsWith(base.replace(/grid\/$/, '')) ? r.continue() : r.abort()));
const failures = [], passed = [];
const check = async (name, fn) => {
  try { await fn(); passed.push(name); console.log('ok  ', name); }
  catch (e) { failures.push(`${name}: ${e.message}`); console.log('FAIL', name, '-', e.message); }
};
async function open(path) {
  const page = await context.newPage();
  page.on('pageerror', (e) => { if (path.startsWith('lab')) failures.push(`page error on ${path}: ${e.message}`); });
  page.on('dialog', (d) => { failures.push('unexpected dialog: ' + d.message()); d.dismiss(); });
  await page.goto(base + path, { waitUntil: 'load' });
  return page;
}
const status = (page) => page.textContent('#local-receipt [data-status]');
const verdict = (page) => page.textContent('#kkp-output .kkp-verdict');
async function sign(page) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#local-receipt [data-sign]')]);
  const file = join(artifacts, await dl.suggestedFilename());
  await dl.saveAs(file);
  await page.waitForFunction(() => /Signed, chained/.test(document.querySelector('#local-receipt [data-status]')?.textContent || ''));
  return file;
}

const lab = await open('lab/#twin');
await lab.waitForSelector('#local-receipt [data-sign]');
await lab.waitForSelector('#kkp-verifier #kkp-verify-btn');

await check('verifier and receipt panel render', async () => {
  for (const id of ['#kkp-verify-in-lab-btn', '#kkp-audit-ledger-btn', '#kkp-input', '#kkp-export-cert-btn', '#kkp-clear-btn']) {
    assert.ok(await lab.isVisible(id), id);
  }
  assert.ok(await lab.isVisible('#local-receipt [data-kkp-audit-ledger]'));
});
await check('empty ledger is reported, not an error', async () => {
  await lab.click('#kkp-audit-ledger-btn');
  await lab.waitForFunction(() => /ledger is empty/.test(document.querySelector('#kkp-output')?.textContent || ''));
});
const files = [];
await check('three receipts sign, chain and verify themselves', async () => {
  for (let i = 1; i <= 3; i++) {
    files.push(await sign(lab));
    assert.match(await status(lab), new RegExp(`chained as #${i} `));
    await lab.waitForFunction(() => /^Pass/.test(document.querySelector('#kkp-output .kkp-verdict')?.textContent || ''));
  }
});
await check('the chained ledger audits clean', async () => {
  await lab.click('#local-receipt [data-kkp-audit-ledger]');
  await lab.waitForFunction(() => /all 3 records/.test(document.querySelector('#kkp-output .kkp-verdict')?.textContent || ''));
  const states = await lab.$$eval('#kkp-output tbody tr td:nth-child(3)', (tds) => tds.map((t) => t.textContent));
  assert.deepEqual(states, ['GENESIS', 'LINKED', 'LINKED']);
  assert.match(await lab.textContent('#kkp-output .kkp-stats'), /Signer keys 1/);
});
await check('the ledger survives a reload and keeps chaining', async () => {
  await lab.reload({ waitUntil: 'load' });
  await lab.waitForSelector('#local-receipt [data-sign]');
  files.push(await sign(lab));
  assert.match(await status(lab), /chained as #4 /);
  await lab.click('#kkp-audit-ledger-btn');
  await lab.waitForFunction(() => /all 4 records/.test(document.querySelector('#kkp-output .kkp-verdict')?.textContent || ''));
});
await check('two tabs signing at once still make one chain', async () => {
  const other = await open('lab/#twin');
  await other.waitForSelector('#local-receipt [data-sign]');
  await Promise.all([sign(lab), sign(other)]);
  await other.close();
  await lab.click('#kkp-audit-ledger-btn');
  await lab.waitForFunction(() => /all 6 records/.test(document.querySelector('#kkp-output .kkp-verdict')?.textContent || ''));
});
await check('a click during an automatic check is queued, not dropped', async () => {
  const [dl] = await Promise.all([lab.waitForEvent('download'), lab.click('#local-receipt [data-sign]')]);
  await dl.saveAs(join(artifacts, 'queued.json'));
  await lab.click('#kkp-audit-ledger-btn');   // the automatic check of the new receipt may still be running
  await lab.waitForFunction(() => /all 7 records/.test(document.querySelector('#kkp-output .kkp-verdict')?.textContent || ''));
});
const ledger = await lab.evaluate(() => window.KKPReceipt.ledger('grid-lab'));
fs.writeFileSync(join(artifacts, 'ledger.jsonl'), ledger.map((r) => JSON.stringify(r)).join('\n') + '\n');
const paste = async (value) => {
  await lab.fill('#kkp-input', typeof value === 'string' ? value : JSON.stringify(value));
  await lab.click('#kkp-verify-btn');
  await lab.waitForFunction(() => !document.querySelector('#kkp-output')?.hidden && document.querySelector('#kkp-output .kkp-verdict'));
  return verdict(lab);
};
await check('an edited receipt fails on its digest', async () => {
  const edited = structuredClone(ledger);
  edited[2].payload.data.loadScale = 9.99;
  assert.match(await paste(edited), /^Fail/);
  assert.match(await lab.textContent('#kkp-output'), /SHA-256 mismatch/);
});
await check('a reordered ledger fails on its links', async () => {
  const swapped = [ledger[0], ledger[2], ledger[1], ...ledger.slice(3)];
  assert.match(await paste(swapped), /^Fail/);
  assert.match(await lab.textContent('#kkp-output'), /broken link/);
});
await check('markup inside a pasted receipt stays text', async () => {
  await lab.evaluate(() => { window.__pwned = false; });
  await paste({ schema: '<img src=x onerror="window.__pwned=true">', payload: { instrument: '<b>x</b>' } });
  await lab.waitForTimeout(300);
  assert.equal(await lab.evaluate(() => window.__pwned), false);
  assert.equal(await lab.$$eval('#kkp-output img', (n) => n.length), 0);
  const text = await lab.textContent('#kkp-output');
  assert.ok(text.includes('<img src=x onerror=') && text.includes('<b>x</b>'), 'markup shown as literal text');
});
const certs = [];
await check('the signed certificate exports, re-verifies, and keeps one auditor key', async () => {
  await paste(ledger.map((r) => JSON.stringify(r)).join('\n'));
  for (let i = 0; i < 2; i++) {
    const [dl] = await Promise.all([lab.waitForEvent('download'), lab.click('#kkp-export-cert-btn')]);
    const file = join(artifacts, `certificate-${i + 1}.json`);
    await dl.saveAs(file);
    certs.push(file);
  }
  const [a, b] = certs.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
  assert.equal(a.payload.verdict, 'PASS');
  assert.equal(a.payload.counts.total, ledger.length);
  assert.equal(a.keyFingerprint, b.keyFingerprint);
  assert.match(await paste(a), /^Pass/);
});
await check('receipt files load in any order and are put back in chain order', async () => {
  const shuffled = [files[2], files[0], files[3], files[1]];
  await lab.setInputFiles('#kkp-file', shuffled);
  await lab.waitForFunction(() => /chain order/.test(document.querySelector('#kkp-output')?.textContent || ''));
  assert.match(await verdict(lab), /^Pass · all 4 records/);
});
await lab.screenshot({ path: join(artifacts, 'lab-verifier.png'), fullPage: true });

const monitor = await open('');
await check("the monitor's receipt import accepts lab receipts and certificates", async () => {
  await monitor.waitForFunction(() => window.KKPReceipt && document.querySelector('#signed-evidence input[type=file]'));
  await monitor.setInputFiles('#signed-evidence input[type=file]', files[0]);
  await monitor.waitForFunction(() => /Integrity verified/.test(document.querySelector('#signed-evidence [data-status]').textContent));
  await monitor.setInputFiles('#signed-evidence input[type=file]', certs[0]);
  await monitor.waitForFunction(() => /Certificate signature verified/.test(document.querySelector('#signed-evidence [data-status]').textContent));
});

let python = null;
try { execFileSync('python3', ['-c', 'import cryptography']); python = 'python3'; } catch { /* the CLI check needs cryptography */ }
if (python) {
  await check('tools/kkp/kkp_cli.py verifies the browser ledger and certificate', async () => {
    const cli = join(root, 'tools', 'kkp', 'kkp_cli.py');
    execFileSync(python, [cli, 'verify', join(artifacts, 'ledger.jsonl')]);
    execFileSync(python, [cli, 'verify', certs[0]]);
  });
}
await browser.close();
console.log(`\n${passed.length} passed, ${failures.length} failed`);
if (failures.length) { console.log(failures.join('\n')); process.exit(1); }
