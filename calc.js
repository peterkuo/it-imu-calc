/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.itImuCalcCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('it-imu-calc: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "it-imu-calc-2026",
    region: "IT",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Dipartimento delle Finanze (MEF) — Legge 27 dicembre 2019, n. 160 (Art. 1 Commi 738–783, Disciplina Nuova IMU) & Legge 296/2006 Art. 1 Commi 166–168",
    officialUrl: "https://www.finanze.gov.it/it/fiscalita-regionale-e-locale/Imposta-municipale-propria-IMU/",
    currency: "EUR",
    timeZone: "Europe/Rome"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'it-imu-calc-state-v2',
    mirrorV2: 'it-imu-calc-mirror-v2',
    optIn: 'it-imu-calc-optin-v2',
    optInGen: 'it-imu-calc-optingen-v2',
    lang: 'it-imu-calc-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "renditaCatastaleEur": "1000.00",
  "isPrimaryResidence": "false",
  "isLuxuryCategory": "false",
  "municipalRatePct": "1.06",
  "ownershipSharePct": "100.00",
  "monthsOwned": "12",
  "reliefMode": "none"
});

  const PRESETS = Object.freeze({
  "secondHome106": {
    "renditaCatastaleEur": "1000.00",
    "isPrimaryResidence": "false",
    "isLuxuryCategory": "false",
    "municipalRatePct": "1.06",
    "ownershipSharePct": "100.00",
    "monthsOwned": "12",
    "reliefMode": "none"
  },
  "primaCasaExempt": {
    "renditaCatastaleEur": "1000.00",
    "isPrimaryResidence": "true",
    "isLuxuryCategory": "false",
    "municipalRatePct": "1.06",
    "ownershipSharePct": "100.00",
    "monthsOwned": "12",
    "reliefMode": "none"
  },
  "baseRate086": {
    "renditaCatastaleEur": "1000.00",
    "isPrimaryResidence": "false",
    "isLuxuryCategory": "false",
    "municipalRatePct": "0.86",
    "ownershipSharePct": "100.00",
    "monthsOwned": "12",
    "reliefMode": "none"
  },
  "luxuryPrimaryA1": {
    "renditaCatastaleEur": "2000.00",
    "isPrimaryResidence": "true",
    "isLuxuryCategory": "true",
    "municipalRatePct": "0.60",
    "ownershipSharePct": "100.00",
    "monthsOwned": "12",
    "reliefMode": "none"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeItImuCalc: evaluate,
    evaluateRuntimeWithDrafts
  });
});
