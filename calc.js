'use strict';

// Italian IMU calculation engine (Legge 160/2019 & 2025-2026 Legge di Bilancio).
// Monetary amounts are in EUR. F24 payments round to the nearest whole Euro (L. 296/2006 c. 166).
const IMU_CATEGORIES = Object.freeze({
  A_RES: Object.freeze({
    id: 'A_RES',
    multiplier: 160,
    defaultAliquota: 10.6,
    detrazioneBase: 0,
    f24Code: '3918'
  }),
  C1: Object.freeze({
    id: 'C1',
    multiplier: 55,
    defaultAliquota: 10.6,
    detrazioneBase: 0,
    f24Code: '3918'
  }),
  A10: Object.freeze({
    id: 'A10',
    multiplier: 80,
    defaultAliquota: 10.6,
    detrazioneBase: 0,
    f24Code: '3918 / 3925'
  }),
  A_LUX: Object.freeze({
    id: 'A_LUX',
    multiplier: 160,
    defaultAliquota: 5.0,
    detrazioneBase: 200,
    f24Code: '3912'
  }),
  B_C3: Object.freeze({
    id: 'B_C3',
    multiplier: 140,
    defaultAliquota: 10.6,
    detrazioneBase: 0,
    f24Code: '3918'
  }),
  D_GEN: Object.freeze({
    id: 'D_GEN',
    multiplier: 65,
    defaultAliquota: 10.6,
    detrazioneBase: 0,
    f24Code: '3925 / 3930'
  })
});

const RELIEF_MODES = Object.freeze({
  none: 1,
  half: 0.5,
  concordato: 0.75
});

const RIVALUTAZIONE = 1.05;
const MINIMUM_PAYABLE_EUR = 12;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundEuro(amount) {
  const val = Math.max(0, Number(amount) || 0);
  return Math.floor(val + 0.5 + 1e-9);
}

function normalizeConfig(input = {}) {
  const category = Object.hasOwn(IMU_CATEGORIES, input.category) ? input.category : 'A_RES';
  const defaultAliquota = IMU_CATEGORIES[category].defaultAliquota;
  const rendita = Math.round(clampNumber(input.rendita, 0, 1000000, 800) * 100) / 100;
  const aliquota = Math.round(clampNumber(input.aliquota, 0, 15, defaultAliquota) * 100) / 100;
  const ownershipPct = Math.round(clampNumber(input.ownershipPct, 1, 100, 100) * 100) / 100;
  const months = Math.round(clampNumber(input.months, 1, 12, 12));
  const relief = Object.hasOwn(RELIEF_MODES, input.relief) ? input.relief : 'none';
  const usePriorRate = Boolean(input.usePriorRate);
  const priorAliquota = Math.round(clampNumber(input.priorAliquota, 0, 15, aliquota) * 100) / 100;
  return {
    category,
    rendita,
    aliquota,
    ownershipPct,
    months,
    relief,
    usePriorRate,
    priorAliquota
  };
}

function computeImu(input = {}) {
  const cfg = normalizeConfig(input);
  const cat = IMU_CATEGORIES[cfg.category];
  const reliefFactor = RELIEF_MODES[cfg.relief];

  const renditaRivalutata = cfg.rendita * RIVALUTAZIONE;
  const baseImponibile = renditaRivalutata * cat.multiplier;
  const baseAfterHalf = cfg.relief === 'half' ? baseImponibile * 0.5 : baseImponibile;
  const proRataFactor = (cfg.ownershipPct / 100) * (cfg.months / 12);

  const grossAnnual = baseImponibile * reliefFactor * (cfg.aliquota / 1000) * proRataFactor;
  const detrazioneApplied = cat.detrazioneBase > 0
    ? Math.min(grossAnnual, cat.detrazioneBase * proRataFactor)
    : 0;
  const annualExact = Math.max(0, grossAnnual - detrazioneApplied);
  const annualRounded = roundEuro(annualExact);

  // Acconto (due 16 June): 50% of annual tax using prior-year aliquota (or current if unchanged).
  const accontoRate = cfg.usePriorRate ? cfg.priorAliquota : cfg.aliquota;
  const accontoGross = baseImponibile * reliefFactor * (accontoRate / 1000) * proRataFactor * 0.5;
  const accontoDetrazione = cat.detrazioneBase > 0
    ? Math.min(accontoGross, cat.detrazioneBase * proRataFactor * 0.5)
    : 0;
  const accontoExact = Math.max(0, accontoGross - accontoDetrazione);
  const accontoRounded = roundEuro(accontoExact);

  const saldoExact = annualExact - accontoExact;
  const saldoRounded = Math.max(0, annualRounded - accontoRounded);
  const excessCredit = Math.max(0, accontoRounded - annualRounded);
  const belowMinimum = annualRounded > 0 && annualRounded < MINIMUM_PAYABLE_EUR;

  let status = 'standard';
  if (annualRounded === 0) status = 'zero';
  else if (belowMinimum) status = 'belowMin';
  else if (cfg.relief !== 'none' || cfg.category === 'A_LUX') status = 'reduced';

  return {
    config: cfg,
    cat,
    reliefFactor,
    proRataFactor,
    renditaRivalutata,
    baseImponibile,
    baseAfterHalf,
    grossAnnual,
    detrazioneApplied,
    annualExact,
    annualRounded,
    accontoExact,
    accontoRounded,
    saldoExact,
    saldoRounded,
    excessCredit,
    belowMinimum,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    IMU_CATEGORIES,
    RELIEF_MODES,
    RIVALUTAZIONE,
    MINIMUM_PAYABLE_EUR,
    roundEuro,
    normalizeConfig,
    computeImu
  };
}
