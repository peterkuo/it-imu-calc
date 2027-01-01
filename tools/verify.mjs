import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="it"[^>]*\bdata-region="IT"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msAnnualVal"/);
  assert.match(html, /id="msF24Val"/);
  assert.match(html, /id="msAccontoVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual it + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const itKeys = Object.keys(messages.it).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, itKeys);
  assert.deepStrictEqual(zhKeys, itKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.it[field], `Missing it.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.it[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T3-LOW statutory regression guards: Prima Casa non-luxury exemption (€0.00) & Luxury A/1 €200 deduction', () => {
  const exempt = calc.computeItImuCalc({ ...BASE_DEFAULTS, isPrimaryResidence: 'true', isLuxuryCategory: 'false' }, { evaluationDate: '2026-06-16' });
  assert.equal(exempt.ok, true);
  assert.equal(exempt.isExemptPrimary, true);
  assert.equal(exempt.annualImuEur, 0, 'Non-luxury primary residence A/2-A/7 must compute €0.00 exempt');
  assert.equal(exempt.annualImuF24Eur, 0);

  const luxury = calc.computeItImuCalc({ ...BASE_DEFAULTS, renditaCatastaleEur: '2000.00', isPrimaryResidence: 'true', isLuxuryCategory: 'true', municipalRatePct: '0.60' }, { evaluationDate: '2026-06-16' });
  assert.equal(luxury.ok, true);
  assert.equal(luxury.isExemptPrimary, false);
  assert.equal(luxury.isLuxuryPrimary, true);
  assert.equal(luxury.baseImponibileEur, 33600000);
  assert.equal(luxury.deductionAppliedEur, 20000);
  assert.equal(luxury.annualImuEur, 181600, 'Luxury A/1 primary residence must compute €1,816.00 after €200 deduction');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeItImuCalc AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeItImuCalc(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal EUR, out-of-range rates/months, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, renditaCatastaleEur: '0.00' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, renditaCatastaleEur: '-1.00' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, renditaCatastaleEur: '1000000.01' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, renditaCatastaleEur: '1,000.00' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, renditaCatastaleEur: '1000.123' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '-0.01' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '1.15' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '1.065' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, ownershipSharePct: '-1.00' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, ownershipSharePct: '100.01' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, monthsOwned: '0' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, monthsOwned: '13' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, monthsOwned: '6.5' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, isPrimaryResidence: 'yes' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, isLuxuryCategory: 'A1' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS, reliefMode: 'exempt' }, '2026-06-16'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeItImuCalc(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('it-imu-calc', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/it-imu-calc/');
  assert.equal(shell.getCleanShareUrl('it-imu-calc', { protocol: 'https:', origin: 'https://example.test', pathname: '/it-imu-calc/' }), 'https://example.test/it-imu-calc/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, reliefMode: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeItImuCalc(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
