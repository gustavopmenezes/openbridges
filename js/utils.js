// OpenBridges — utilitários compartilhados (sem dependências)

/* ------------------------------------------------------------------ HTML seguro */
export class SafeHTML {
  constructor(s) { this.s = String(s); }
  toString() { return this.s; }
}
export const raw = (s) => new SafeHTML(s);

export function escapeHtml(v) {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toHtml(v) {
  if (v === null || v === undefined || v === false) return '';
  if (v instanceof SafeHTML) return v.s;
  if (Array.isArray(v)) return v.map(toHtml).join('');
  return escapeHtml(v);
}

/** Template literal que escapa toda interpolação (exceto raw()/html``). */
export function html(strings, ...vals) {
  let out = strings[0];
  for (let i = 0; i < vals.length; i++) out += toHtml(vals[i]) + strings[i + 1];
  return new SafeHTML(out);
}

/** Só http(s) absoluto, caminhos relativos ./ ou âncoras #. Qualquer outra coisa vira '#'. */
export function safeUrl(u) {
  if (typeof u !== 'string') return '#';
  const s = u.trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\.\.?\//.test(s) || s.startsWith('#')) return s;
  return '#';
}

/* ------------------------------------------------------------------ DOM */
export const byId = (id) => document.getElementById(id);
export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function setHTML(el, content) {
  if (!el) return;
  el.innerHTML = toHtml(content);
}

export function debounce(fn, ms = 160) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

export function icon(name, cls = 'icon') {
  return raw(`<svg class="${escapeHtml(cls)}" aria-hidden="true"><use href="#i-${escapeHtml(name)}"/></svg>`);
}

/** Preenche um <select> mantendo a primeira <option> (placeholder). */
export function fillSelect(sel, entries, keepFirst = true) {
  if (!sel) return;
  const first = keepFirst && sel.options.length ? sel.options[0].outerHTML : '';
  sel.innerHTML = first + entries.map(([value, label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`).join('');
}

/* ------------------------------------------------------------------ texto */
export function normText(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** true se todos os termos da busca aparecem no alvo (sem acento, sem caixa). */
export function matchQuery(haystack, query) {
  const q = normText(query).trim();
  if (!q) return true;
  const h = normText(haystack);
  return q.split(/\s+/).every((t) => h.includes(t));
}

export function truncate(s, n = 160) {
  const t = String(s ?? '');
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
}

/* ------------------------------------------------------------------ números (pt-BR) */
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function fmtInt(v) { return Number.isFinite(v) ? nf0.format(v) : '—'; }
export function fmtNum(v, digits = 1) {
  if (!Number.isFinite(v)) return '—';
  if (digits === 0) return nf0.format(v);
  if (digits === 2) return nf2.format(v);
  return nf1.format(v);
}
export function fmtBRL(v) {
  if (!Number.isFinite(v)) return '—';
  return 'R$ ' + nf2.format(v);
}
export function fmtBRLCompact(v) {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 1e9) return 'R$ ' + nf1.format(v / 1e9) + ' bi';
  if (a >= 1e6) return 'R$ ' + nf1.format(v / 1e6) + ' mi';
  if (a >= 1e3) return 'R$ ' + nf1.format(v / 1e3) + ' mil';
  return 'R$ ' + nf0.format(v);
}
export function fmtDate(iso) {
  if (!iso || typeof iso !== 'string') return '—';
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}
export function fmtCoord(v) { return Number.isFinite(v) ? v.toFixed(6) : '—'; }
export function todayBR() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/* ------------------------------------------------------------------ rede */
const jsonCache = new Map();

/** fetch de JSON relativo à página (./data/...), com cache e timeout. */
export function getJSON(path, { timeout = 30000 } = {}) {
  if (jsonCache.has(path)) return jsonCache.get(path);
  const p = (async () => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(path, { signal: ctrl.signal, cache: 'default' });
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${path}`);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  })();
  jsonCache.set(path, p);
  p.catch(() => jsonCache.delete(path));
  return p;
}

export async function getText(path, { timeout = 20000 } = {}) {
  const key = 'txt:' + path;
  if (jsonCache.has(key)) return jsonCache.get(key);
  const p = (async () => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(path, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${path}`);
      return await res.text();
    } finally {
      clearTimeout(t);
    }
  })();
  jsonCache.set(key, p);
  p.catch(() => jsonCache.delete(key));
  return p;
}

const scriptCache = new Map();
export function loadScript(src, { integrity } = {}) {
  if (scriptCache.has(src)) return scriptCache.get(src);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; }
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Falha ao carregar ' + src));
    document.head.appendChild(s);
  });
  scriptCache.set(src, p);
  p.catch(() => scriptCache.delete(src));
  return p;
}

/* ------------------------------------------------------------------ armazenamento seguro */
export function storeGet(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch { return fallback; }
}
export function storeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* modo privado */ }
}

/* ------------------------------------------------------------------ feedback */
export function toast(message, { type = 'info', timeout = 3200 } = {}) {
  const region = byId('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = toHtml(html`${icon(type === 'error' ? 'alert' : 'check')}<span>${message}</span>`);
  region.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 300);
  }, timeout);
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* cai no fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function slugify(s) {
  return normText(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'pedido';
}

/* ------------------------------------------------------------------ URLs Google (3D) */
export function streetViewUrl(lat, lon) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lon.toFixed(6)}`;
}
export function satellite3dUrl(lat, lon) {
  return `https://www.google.com/maps/@${lat.toFixed(6)},${lon.toFixed(6)},180m/data=!3m1!1e3`;
}
