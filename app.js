'use strict';

const el = id => document.getElementById(id);
const storageKey = 'it-imu-calc.language';
const stateKey = 'it-imu-calc.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  category: 'A_RES',
  rendita: 800,
  aliquota: 10.6,
  ownershipPct: 100,
  months: 12,
  relief: 'none',
  usePriorRate: false,
  priorAliquota: 10.6
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEurWhole(amount) {
  return '€ ' + Math.round(amount).toLocaleString('en-US');
}

function formatEurExact(amount) {
  return Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'it-imu-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function render() {
  const t = messages[currentLang()];
  const res = computeImu(state);
  state = res.config;

  const pill = el('statusPill');
  const statusMap = {
    standard: t.statusStandard,
    reduced: t.statusReduced,
    belowMin: t.statusBelowMin,
    zero: t.statusZero
  };
  pill.dataset.status = res.status;
  pill.textContent = statusMap[res.status];

  el('annualTaxValue').textContent = formatEurWhole(res.annualRounded);
  el('exactNote').textContent = t.exactNote.replace('{exact}', formatEurExact(res.annualExact));
  el('minNotice').hidden = !res.belowMinimum;

  el('accontoValue').textContent = formatEurWhole(res.accontoRounded);
  el('saldoValue').textContent = formatEurWhole(res.saldoRounded);
  el('baseInlineValue').textContent = formatEurWhole(res.baseImponibile);
  el('f24CodeValue').textContent = res.cat.f24Code;

  for (const btn of document.querySelectorAll('[data-cat]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.cat === state.category));
  }
  for (const btn of document.querySelectorAll('[data-aliq]')) {
    btn.setAttribute('aria-pressed', String(Math.abs(Number(btn.dataset.aliq) - state.aliquota) < 0.001));
  }
  for (const btn of document.querySelectorAll('[data-relief]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.relief === state.relief));
  }
  for (const btn of document.querySelectorAll('[data-acconto-mode]')) {
    const mode = state.usePriorRate ? 'prior' : 'same';
    btn.setAttribute('aria-pressed', String(btn.dataset.accontoMode === mode));
  }

  const priorWrap = el('priorAliquotaWrap');
  if (priorWrap) priorWrap.hidden = !state.usePriorRate;

  const renditaEl = el('rendita');
  if (document.activeElement !== renditaEl) renditaEl.value = String(state.rendita);

  const aliquotaEl = el('aliquota');
  if (document.activeElement !== aliquotaEl) aliquotaEl.value = String(state.aliquota);
  el('aliquotaPct').textContent = t.aliquotaPctEquiv.replace('{pct}', (state.aliquota / 10).toFixed(3));

  const ownerEl = el('ownershipPct');
  if (document.activeElement !== ownerEl) ownerEl.value = String(state.ownershipPct);

  const monthsEl = el('months');
  if (document.activeElement !== monthsEl) monthsEl.value = String(state.months);

  const priorEl = el('priorAliquota');
  if (priorEl && document.activeElement !== priorEl) priorEl.value = String(state.priorAliquota);

  el('bdRevalued').textContent = '€ ' + formatEurExact(res.renditaRivalutata);
  el('bdBase').textContent = formatEurWhole(res.baseAfterHalf);
  el('bdProRata').textContent = `${state.ownershipPct}% · ${state.months}/12`;
  el('bdDetrazione').textContent = '€ ' + formatEurExact(res.detrazioneApplied);
}

for (const btn of document.querySelectorAll('[data-cat]')) {
  btn.onclick = () => {
    const catId = btn.dataset.cat;
    const prevDefault = IMU_CATEGORIES[state.category].defaultAliquota;
    const nextDefault = IMU_CATEGORIES[catId].defaultAliquota;
    const keepCustomRate = Math.abs(state.aliquota - prevDefault) > 0.001;
    state = normalizeConfig({
      ...state,
      category: catId,
      aliquota: keepCustomRate ? state.aliquota : nextDefault
    });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-aliq]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, aliquota: Number(btn.dataset.aliq) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-relief]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, relief: btn.dataset.relief });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-acconto-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, usePriorRate: btn.dataset.accontoMode === 'prior' });
    saveState();
    render();
  };
}

function updateField(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

el('renditaDown').onclick = () => updateField({ rendita: Math.max(0, state.rendita - 50) });
el('renditaUp').onclick = () => updateField({ rendita: state.rendita + 50 });
el('rendita').oninput = () => {
  const v = Number(el('rendita').value);
  if (Number.isFinite(v) && v >= 0) updateField({ rendita: v });
};
el('rendita').onblur = () => { el('rendita').value = String(state.rendita); };

el('aliquotaDown').onclick = () => updateField({ aliquota: Math.max(0, state.aliquota - 0.5) });
el('aliquotaUp').onclick = () => updateField({ aliquota: Math.min(15, state.aliquota + 0.5) });
el('aliquota').oninput = () => {
  const v = Number(el('aliquota').value);
  if (Number.isFinite(v) && v >= 0) updateField({ aliquota: v });
};
el('aliquota').onblur = () => { el('aliquota').value = String(state.aliquota); };

el('ownerDown').onclick = () => updateField({ ownershipPct: Math.max(1, state.ownershipPct - 10) });
el('ownerUp').onclick = () => updateField({ ownershipPct: Math.min(100, state.ownershipPct + 10) });
el('ownershipPct').oninput = () => {
  const v = Number(el('ownershipPct').value);
  if (Number.isFinite(v) && v >= 1) updateField({ ownershipPct: v });
};
el('ownershipPct').onblur = () => { el('ownershipPct').value = String(state.ownershipPct); };

el('monthsDown').onclick = () => updateField({ months: Math.max(1, state.months - 1) });
el('monthsUp').onclick = () => updateField({ months: Math.min(12, state.months + 1) });
el('months').oninput = () => {
  const v = Number(el('months').value);
  if (Number.isFinite(v) && v >= 1) updateField({ months: v });
};
el('months').onblur = () => { el('months').value = String(state.months); };

el('priorAliquota').oninput = () => {
  const v = Number(el('priorAliquota').value);
  if (Number.isFinite(v) && v >= 0) updateField({ priorAliquota: v });
};
el('priorAliquota').onblur = () => { el('priorAliquota').value = String(state.priorAliquota); };

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeImu(state);
  const catNameMap = {
    A_RES: t.catAResName,
    C1: t.catC1Name,
    A10: t.catA10Name,
    A_LUX: t.catALuxName,
    B_C3: t.catBC3Name,
    D_GEN: t.catDGenName
  };
  const text = t.summaryTemplate
    .replace('{cat}', catNameMap[state.category])
    .replace('{mult}', String(res.cat.multiplier))
    .replace('{rendita}', formatEurExact(state.rendita))
    .replace('{base}', Math.round(res.baseAfterHalf).toLocaleString('en-US'))
    .replace('{aliq}', state.aliquota.toFixed(1))
    .replace('{pct}', String(state.ownershipPct))
    .replace('{months}', String(state.months))
    .replace('{annual}', String(res.annualRounded))
    .replace('{acconto}', String(res.accontoRounded))
    .replace('{saldo}', String(res.saldoRounded))
    .replace('{f24}', res.cat.f24Code);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
