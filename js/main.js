// OpenBridges — orquestração do portal: liga o index.html aos módulos (dados, mapa, rota, gráficos, LAI, leitor).
import {
  html, raw, escapeHtml, safeUrl, byId, qs, qsa, setHTML, debounce, icon, fillSelect, normText, matchQuery, truncate,
  fmtInt, fmtNum, fmtBRL, fmtBRLCompact, fmtDate, fmtCoord, todayBR, getJSON, getText, storeGet, storeSet, toast,
  copyText, downloadText, slugify, streetViewUrl, satellite3dUrl,
} from './utils.js';
import {
  PATHS, newReport, normalizeBridges, normalizeRoutes, normalizeVgeo, normalizeFontes, normalizePncp, normalizePlayers,
  normalizeColapsos, normalizeAcademia, normalizeNegocio, isValidNegocio, FALLBACK_NEGOCIO, PLAYER_CATS, STATUS_KEYS,
  PONTE_CODES, TEMA_LABELS,
} from './data.js';
import { makeChart, barStyle, baseOptions, rethemeCharts, chartTable, wrapLabel, ariaSummary } from './charts.js';
import { buildPointGrid, boundsOf } from './geo.js';
import {
  geocode, osrmRoute, buildOverpassBatches, fetchBridgeWays, processBridges, OVERPASS_ENDPOINTS, NetError,
} from './route-engine.js';
import {
  LAI_TEMPLATES, EMPTY_FIELDS, splitTemplate, parseBlocks, fillTemplate, fieldsFromCurated, fieldsFromVgeo, fieldsFromOsm,
  suggestTemplate, templateNote,
} from './lai-core.js';
import { renderMarkdown } from './md.js';

/* ================================================================== infraestrutura */
const report = newReport();
window.__obErrors = window.__obErrors || [];
window.__obReport = report;

async function safe(label, fn) {
  try {
    return await fn();
  } catch (err) {
    console.error(`[OpenBridges] ${label}:`, err);
    window.__obErrors.push({ label, message: String(err && err.message || err) });
    setStatus('error', `Falha ao carregar: ${label}`);
    return null;
  }
}

function setStatus(state, text) {
  const pill = byId('status-pill');
  if (!pill) return;
  if (pill.dataset.state === 'error' && state !== 'error') return; // erro fica visível
  pill.dataset.state = state;
  byId('status-text').textContent = text;
}

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/** baseOptions + números no formato pt-BR (Chart.js usa o idioma do navegador por padrão). */
const ptOptions = (t, cfg) => ({ ...baseOptions(t, cfg), locale: 'pt-BR' });
const uniqSorted = (arr) => Array.from(new Set(arr.filter((v) => v !== '' && v != null))).sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
const extLink = (url, text) => {
  const u = safeUrl(url);
  return u === '#' ? html`${text}` : html`<a href="${u}" target="_blank" rel="noopener">${text}</a>`;
};
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'fonte'; } };

/** Chips de filtro de escolha única. items: [{value, label, count?, mk?}] */
function renderChips(container, items, current, onPick) {
  setHTML(container, items.map((it) => html`<button type="button" class="chip" data-value="${it.value}" aria-pressed="${String(it.value === current)}">${it.mk ? raw(`<span class="mk mk--${escapeHtml(it.mk)}" aria-hidden="true"></span>`) : ''}${it.label}${it.count != null ? html` <span class="count">${fmtInt(it.count)}</span>` : ''}</button>`));
  container.onclick = (e) => {
    const b = e.target.closest('.chip');
    if (!b || !container.contains(b)) return;
    qsa('.chip', container).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    onPick(b.dataset.value);
  };
}

/* ================================================================== tema */
const THEME_KEY = 'openbridges-theme';
const themeListeners = [];
function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
function applyThemeUi() {
  const btn = byId('theme-toggle');
  const dark = isDark();
  btn.setAttribute('aria-pressed', String(dark));
  btn.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro');
  const meta = qs('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', cssVar('--bg') || (dark ? '#0b0e12' : '#f6f5f1'));
}
function initTheme() {
  applyThemeUi();
  byId('theme-toggle').addEventListener('click', () => {
    const dark = !isDark();
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch { /* modo privado */ }
    applyThemeUi();
    rethemeCharts();
    themeListeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  });
}

/* ================================================================== abas e roteamento por hash */
const TABS = ['mapa', 'reconstituicao', 'inventario', 'mercado', 'academia', 'colapsos', 'tiete'];
const tabInits = {};
const tabPromises = {};
let activeTab = null;

function ensureTab(tab) {
  if (!tabPromises[tab]) tabPromises[tab] = tabInits[tab] ? safe(`aba ${tab}`, tabInits[tab]) : Promise.resolve();
  return tabPromises[tab];
}

function activateTab(tab, { focus = false, updateHash = true } = {}) {
  if (!TABS.includes(tab)) tab = 'mapa';
  for (const t of TABS) {
    const btn = byId(`tab-${t}`);
    const panel = byId(`panel-${t}`);
    const on = t === tab;
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
    panel.hidden = !on;
  }
  if (focus) byId(`tab-${tab}`).focus();
  if (updateHash && location.hash !== `#${tab}`) history.replaceState(null, '', `#${tab}`);
  const changed = activeTab !== tab;
  activeTab = tab;
  if (tab === 'mapa' && mapState.map) setTimeout(() => mapState.map.invalidateSize(), 30);
  if (changed) window.scrollTo({ top: 0 });
  return ensureTab(tab);
}

function routeHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return activateTab('mapa', { updateHash: false });
  if (TABS.includes(id)) return activateTab(id, { updateHash: false });
  const el = byId(id);
  const panel = el && el.closest('[role="tabpanel"]');
  if (panel) {
    const tab = panel.id.replace(/^panel-/, '');
    return activateTab(tab, { updateHash: false }).then(() => setTimeout(() => el.scrollIntoView({ block: 'start' }), 60));
  }
  if (activeTab) return Promise.resolve(); // âncora fora das abas (ex.: #main)
  return activateTab('mapa', { updateHash: false });
}

function initTabs() {
  const nav = byId('tab-nav');
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[role="tab"]');
    if (b) activateTab(b.dataset.tab);
  });
  nav.addEventListener('keydown', (e) => {
    const i = TABS.indexOf(activeTab);
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = TABS.length - 1;
    if (n === null) return;
    e.preventDefault();
    activateTab(TABS[n], { focus: true });
  });
  window.addEventListener('hashchange', routeHash);
}

/* ================================================================== carregadores de dados (memoizados) */
const loaders = {};
function load(key, fn) { if (!loaders[key]) loaders[key] = fn(); return loaders[key]; }
const loadBridges = () => load('bridges', async () => normalizeBridges(await getJSON(PATHS.bridges), report));
const loadRoutes = () => load('routes', async () => normalizeRoutes(await getJSON(PATHS.route), report));
const loadVgeo = () => load('vgeo', async () => {
  const v = normalizeVgeo(await getJSON(PATHS.vgeo, { timeout: 60000 }), report);
  v.grid = buildPointGrid(v.points, 0.02);
  const k = byId('kpi-vgeo-total');
  if (k) k.textContent = fmtInt(v.total);
  return v;
});
const loadFontes = () => load('fontes', async () => normalizeFontes(await getJSON(PATHS.fontes), report));
const loadPncp = () => load('pncp', async () => normalizePncp(await getJSON(PATHS.pncp), report));
const loadPlayers = () => load('players', async () => normalizePlayers(await getJSON(PATHS.players), report));
const loadColapsos = () => load('colapsos', async () => normalizeColapsos(await getJSON(PATHS.colapsos), report));
const loadAcademia = () => load('academia', async () => normalizeAcademia(await getJSON(PATHS.academia), report));
const loadNegocio = () => load('negocio', async () => {
  try {
    const raw0 = await getJSON(PATHS.negocio);
    if (isValidNegocio(raw0)) return { ...normalizeNegocio(raw0, report), fallback: false };
    throw new Error('negocio_modelos.json inválido');
  } catch (err) {
    console.warn('[OpenBridges] usando cópia embutida de negócio:', err.message);
    return { ...normalizeNegocio(FALLBACK_NEGOCIO, null), fallback: true };
  }
});

/* ================================================================== MAPA */
const STATUS_LABEL = {
  reconstituido: 'Reconstituída',
  'falta-projeto': 'Falta projeto público',
  'projeto-oficial': 'Projeto oficial aberto',
  adjacente: 'Marco adjacente (Tietê)',
  dnit: 'OSM × DNIT VGeo',
  osm: 'Só OSM',
};
const SHAPES = {
  circle: '<circle class="shape" cx="9" cy="9" r="6.5"/>',
  diamond: '<polygon class="shape" points="9,1.2 16.8,9 9,16.8 1.2,9"/>',
  square: '<rect class="shape" x="2.8" y="2.8" width="12.4" height="12.4" rx="2"/>',
  triangle: '<polygon class="shape" points="9,1.5 16.8,15.8 1.2,15.8"/>',
};
const STATUS_SHAPE = { reconstituido: 'diamond', 'falta-projeto': 'circle', 'projeto-oficial': 'square', adjacente: 'triangle', dnit: 'square', osm: 'circle' };

const mapState = {
  map: null,
  L: null,
  base: 'carto',
  tiles: {},
  curated: null, // { items, counts }
  routes: null,
  mode: 'curated', // curated | custom
  items: [], // itens exibidos no drawer
  markers: new Map(), // key → marker
  markerLayer: null,
  routeLayer: null,
  altLayer: null,
  customLayer: null,
  vgeoLayer: null,
  vgeoRenderer: null,
  selectedKey: null,
  filterStatus: '',
  custom: null, // { a, b, route, result }
  abort: null,
};

const itemKey = (it) => it._key;

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
const ESRI_ATTR = 'Base &copy; Esri, HERE, Garmin, &copy; colaboradores do <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
function tileUrl(kind) {
  const dark = isDark();
  if (kind === 'carto') return `${ESRI}Canvas/${dark ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base'}/MapServer/tile/{z}/{y}/{x}`;
  if (kind === 'canvas-labels') return `${ESRI}Canvas/${dark ? 'World_Dark_Gray_Reference' : 'World_Light_Gray_Reference'}/MapServer/tile/{z}/{y}/{x}`;
  if (kind === 'labels') return `${ESRI}Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`;
  return `${ESRI}World_Imagery/MapServer/tile/{z}/{y}/{x}`;
}

function setBasemap(kind) {
  const { map, L } = mapState;
  mapState.base = kind;
  qsa('#basemap-toggle [data-base]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.base === kind)));
  byId('labels-wrap').hidden = kind !== 'sat';
  if (!map) return;
  Object.values(mapState.tiles).forEach((t) => map.removeLayer(t));
  mapState.tiles = {};
  if (kind === 'sat') {
    mapState.tiles.base = L.tileLayer(tileUrl('sat'), { maxZoom: 19, maxNativeZoom: 18, attribution: 'Imagens &copy; Esri, Maxar, Earthstar Geographics' }).addTo(map);
    if (byId('labels-toggle').checked) mapState.tiles.labels = L.tileLayer(tileUrl('labels'), { maxZoom: 19, maxNativeZoom: 18, pane: 'overlayPane', attribution: ESRI_ATTR }).addTo(map);
  } else {
    mapState.tiles.base = L.tileLayer(tileUrl('carto'), { maxZoom: 19, maxNativeZoom: 16, attribution: ESRI_ATTR }).addTo(map);
    mapState.tiles.labels = L.tileLayer(tileUrl('canvas-labels'), { maxZoom: 19, maxNativeZoom: 16, pane: 'overlayPane' }).addTo(map);
  }
  mapState.tiles.base.bringToBack();
  if (mapState.tiles.labels) mapState.tiles.labels.bringToBack();
}

function markerIcon(status, selected = false) {
  const shape = SHAPES[STATUS_SHAPE[status] || 'circle'];
  const ring = status === 'reconstituido' ? '<circle class="ring" cx="9" cy="9" r="9"/>' : '';
  return mapState.L.divIcon({
    className: `ob-marker ob-marker--${status}${selected ? ' is-selected' : ''}`,
    html: `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">${ring}${shape}</svg>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function routeStyle(alt = false) {
  return alt
    ? { color: cssVar('--route-alt') || '#5c636d', weight: 3, opacity: 0.85, dashArray: '7 7' }
    : { color: cssVar('--route-main') || '#1f4fd1', weight: 4.5, opacity: 0.9 };
}

function curatedToItem(b) {
  return { ...b, _key: b.id, _kind: 'curated', _status: b._status, _km: b.km_rota };
}

function customToItem(it, i) {
  const status = it.curated ? it.curated._status : (it.dnit ? 'dnit' : 'osm');
  const name = it.curated ? it.curated.nome : (it.name || `${it.tipo} sem nome no OSM`);
  return {
    ...it,
    _key: `osm-${i}-${it.osmIds[0]}`,
    _kind: 'custom',
    _status: status,
    _km: it.kmRota,
    nome: name,
    _search: normText([name, it.tags && it.tags.ref, it.tipo, it.dnit && it.dnit.cod, it.curated && it.curated.municipio].join(' ')),
  };
}

function drawMarkers(items) {
  const { L } = mapState;
  mapState.markers.clear();
  if (!L || !mapState.markerLayer) return;
  mapState.markerLayer.clearLayers();
  mapState.markers.clear();
  for (const it of items) {
    if (!Number.isFinite(it.lat) || !Number.isFinite(it.lon)) continue;
    const m = L.marker([it.lat, it.lon], { icon: markerIcon(it._status), title: it.nome, riseOnHover: true, keyboard: true });
    m.bindTooltip(escapeHtml(`${it.nome}${Number.isFinite(it._km) ? ` · km ${fmtNum(it._km, 1)}` : ''}`), { className: 'ob-tip', direction: 'top', offset: [0, -8] });
    m.on('click', () => selectItem(itemKey(it), { pan: false }));
    m.addTo(mapState.markerLayer);
    mapState.markers.set(itemKey(it), m);
  }
}

function filteredItems() {
  const q = byId('bridge-search').value;
  return mapState.items.filter((it) => (!mapState.filterStatus || it._status === mapState.filterStatus)
    && (!q.trim() || matchQuery(it._search || it.nome, q) || matchQuery(String(it._km ?? ''), q) || matchQuery(it.km_rodovia || '', q)));
}

function renderBridgeFilter() {
  const counts = {};
  for (const it of mapState.items) counts[it._status] = (counts[it._status] || 0) + 1;
  const order = [...STATUS_KEYS, 'dnit', 'osm'].filter((s) => counts[s]);
  if (mapState.filterStatus && !counts[mapState.filterStatus]) mapState.filterStatus = '';
  renderChips(byId('bridge-filter'), [
    { value: '', label: 'Todas', count: mapState.items.length },
    ...order.map((s) => ({ value: s, label: STATUS_LABEL[s], count: counts[s], mk: s })),
  ], mapState.filterStatus, (v) => { mapState.filterStatus = v; renderBridgeList(); });
}

function renderBridgeList() {
  const list = filteredItems();
  const visible = new Set(list.map(itemKey));
  for (const [k, m] of mapState.markers) {
    const el = m.getElement();
    if (el) el.classList.toggle('is-dim', !visible.has(k));
  }
  byId('bridge-count').textContent = `${fmtInt(list.length)} de ${fmtInt(mapState.items.length)} OAEs${mapState.mode === 'curated' ? ' · base curada OpenBridges' : ' · OpenStreetMap + cruzamentos'}`;
  if (!list.length) {
    setHTML(byId('bridge-list'), html`<li class="empty">Nenhuma OAE com esse filtro.</li>`);
    return;
  }
  setHTML(byId('bridge-list'), list.map((it) => {
    const km = Number.isFinite(it._km) ? fmtNum(it._km, 1) : '—';
    const meta = it._kind === 'curated'
      ? [it.rodovia && truncate(it.rodovia, 40), it.municipio, Number.isFinite(it.extensao_m) ? `${fmtNum(it.extensao_m, 1)} m` : '']
      : [it.tags && it.tags.ref, it.tipo, Number.isFinite(it.lengthM) ? `${fmtNum(it.lengthM, 0)} m` : '', it.pistaDupla ? 'pista dupla' : ''];
    return html`<li><button type="button" class="bridge-item${it._key === mapState.selectedKey ? ' is-selected' : ''}" data-key="${it._key}">
      <span class="bi-km">${km}<small>km</small></span>
      <span><span class="bi-name">${it.nome}</span><span class="bi-meta"><span class="mk mk--${it._status}" aria-hidden="true"></span>${STATUS_LABEL[it._status]}${meta.filter(Boolean).map((m) => html` · ${m}`)}</span></span>
    </button></li>`;
  }));
}

function sgoScale(n) {
  if (!Number.isFinite(n)) return '';
  return html`<span class="sgo-scale" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => raw(`<span${i <= n ? ' class="on"' : ''}></span>`))}</span>`;
}

function confBadge(it) {
  if (it._kind === 'custom' && !it.curated) return html`<span class="conf-badge conf-badge--osm">OSM</span>`;
  const c = it._kind === 'custom' ? it.curated.confianca_dados : it.confianca_dados;
  return c === 'verificado'
    ? html`<span class="conf-badge conf-badge--verificado">${icon('check')}verificado</span>`
    : html`<span class="conf-badge conf-badge--estimado">estimado (satélite/OSM)</span>`;
}

function renderDetail(it) {
  const lat = it.lat, lon = it.lon;
  const sv = Number.isFinite(lat) ? streetViewUrl(lat, lon) : '#';
  const s3 = Number.isFinite(lat) ? satellite3dUrl(lat, lon) : '#';
  const cell = (label, value, cls = '') => (value === '' || value == null ? '' : html`<div class="${cls}"><dt>${label}</dt><dd>${value}</dd></div>`);
  let body;
  if (it._kind === 'curated') {
    body = html`
      <dl class="bd-grid">
        <div><dt>Extensão</dt><dd class="dd-big">${Number.isFinite(it.extensao_m) ? `${fmtNum(it.extensao_m, 1)} m` : '—'}</dd></div>
        <div><dt>km na rota</dt><dd class="dd-big">${Number.isFinite(it.km_rota) ? fmtNum(it.km_rota, 2) : '—'}</dd></div>
        ${cell('Rodovia', it.rodovia, 'span-2')}
        ${cell('km da rodovia', it.km_rodovia)}
        ${cell('Município', it.municipio)}
        ${cell('Obstáculo', it.curso_agua_ou_obstaculo, 'span-2')}
        ${cell('Órgão / concessionária', it.orgao_concessionaria, 'span-2')}
        ${cell('Largura', Number.isFinite(it.largura_m) ? `${fmtNum(it.largura_m, 1)} m` : '')}
        ${cell('Faixas', Number.isFinite(it.faixas) ? `${it.faixas}${it.pista_dupla ? ' · pista dupla' : ''}` : '')}
        ${cell('Tipologia estrutural', it.tipologia_estrutural, 'span-2')}
        ${cell('Construção / duplicação', it.ano_construcao_ou_duplicacao, 'span-2')}
        ${cell('Classe de carga (estimada)', it.classe_carga_estimada)}
        <div><dt>Nota SGO estimada</dt><dd>${Number.isFinite(it.nota_sgo_estimada) ? `${it.nota_sgo_estimada} / 5` : '—'}${sgoScale(it.nota_sgo_estimada)}</dd></div>
      </dl>
      ${it.solucao_adotada_porque ? html`<div class="bd-sec"><h4>Por que esta solução</h4><p>${it.solucao_adotada_porque}</p></div>` : ''}
      ${it.previsao_manutencao ? html`<div class="bd-sec"><h4>Manutenção prevista</h4><p>${it.previsao_manutencao}</p></div>` : ''}
      ${it.notas ? html`<div class="bd-sec"><h4>Notas</h4><p>${it.notas}</p></div>` : ''}`;
  } else {
    const t = it.tags || {};
    body = html`
      <dl class="bd-grid">
        <div><dt>Extensão (OSM)</dt><dd class="dd-big">${fmtNum(it.lengthM, 0)} m</dd></div>
        <div><dt>km na rota</dt><dd class="dd-big">${fmtNum(it.kmRota, 2)}</dd></div>
        ${cell('Tipo', it.tipo)}
        ${cell('Pistas', it.pistaDupla ? `${it.pistas} (pista dupla)` : '1')}
        ${cell('Via (ref)', t.ref || '')}
        ${cell('Classe da via', t.highway || '')}
        ${cell('Operador (OSM)', t.operator || '', 'span-2')}
        ${cell('Ways OSM', it.osmIds.join(', '), 'span-2')}
      </dl>
      ${it.curated ? html`<div class="bd-sec"><h4>Na base curada OpenBridges (a ${fmtNum(it.curatedDistM, 0)} m)</h4><p>${it.curated.nome} — ${it.curated.rodovia}, ${it.curated.km_rodovia}. ${it.curated.tipologia_estrutural || ''}</p></div>` : ''}
      ${it.dnit ? html`<div class="bd-sec"><h4>No DNIT VGeo (a ${fmtNum(it.dnitDistM, 0)} m)</h4><p><span class="mono">${it.dnit.cod}</span> · ${it.dnit.tipo} · BR-${it.dnit.br} / ${it.dnit.uf}</p></div>` : ''}
      ${!it.curated && !it.dnit ? html`<div class="bd-sec"><h4>Não catalogada</h4><p>Esta OAE aparece só no OpenStreetMap: não há correspondência a até 120 m na base curada nem no inventário federal do DNIT. Candidata a pedido LAI ao órgão gestor da via.</p></div>` : ''}`;
  }
  setHTML(byId('bridge-detail'), html`
    <p class="eyebrow">${it._kind === 'curated' ? it.id : 'OpenStreetMap'}</p>
    <h3 class="bd-title">${it.nome}</h3>
    <div class="bd-badges"><span class="st-badge st-badge--${it._status}"><span class="mk mk--${it._status}" aria-hidden="true"></span>${STATUS_LABEL[it._status]}</span>${confBadge(it)}</div>
    <div class="bd-actions">
      <button type="button" class="btn btn--primary" data-detail-lai="${it._key}">${icon('scale')}Pedir Projeto via LAI</button>
      <a class="btn btn--secondary" href="${safeUrl(it.street_view_url || sv)}" target="_blank" rel="noopener">${icon('street')}Street View</a>
      <a class="btn btn--secondary" href="${safeUrl(it.satellite_3d_url || s3)}" target="_blank" rel="noopener">${icon('sat')}Satélite 3D</a>
    </div>
    ${body}
    <div class="bd-sec"><h4>Coordenadas (WGS84)</h4><p class="coord-row"><span class="mono">${fmtCoord(lat)}, ${fmtCoord(lon)}</span><button type="button" class="link-btn" data-copy-text="${fmtCoord(lat)}, ${fmtCoord(lon)}">${icon('copy')}Copiar</button></p></div>`);
}

function selectItem(key, { pan = true, scroll = true } = {}) {
  const it = mapState.items.find((x) => x._key === key);
  if (!it) return;
  if (mapState.selectedKey) {
    const prev = mapState.items.find((x) => x._key === mapState.selectedKey);
    const pm = mapState.markers.get(mapState.selectedKey);
    if (prev && pm) { pm.setIcon(markerIcon(prev._status)); pm.setZIndexOffset(0); }
  }
  mapState.selectedKey = key;
  const m = mapState.markers.get(key);
  if (m) {
    m.setIcon(markerIcon(it._status, true));
    m.setZIndexOffset(1000);
    if (pan) mapState.map.setView([it.lat, it.lon], Math.max(mapState.map.getZoom(), 14), { animate: true });
  }
  renderDetail(it);
  byId('drawer-list-view').hidden = true;
  byId('drawer-detail-view').hidden = false;
  if (scroll && window.matchMedia('(max-width: 1080px)').matches) byId('drawer').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  byId('bridge-detail').focus({ preventScroll: true });
}

function backToList() {
  byId('drawer-detail-view').hidden = true;
  byId('drawer-list-view').hidden = false;
  renderBridgeList();
  const b = qs(`.bridge-item[data-key="${CSS.escape(mapState.selectedKey || '')}"]`);
  if (b) b.focus();
}

function setItems(items, mode) {
  mapState.mode = mode;
  mapState.items = items;
  mapState.selectedKey = null;
  mapState.filterStatus = '';
  byId('bridge-search').value = '';
  drawMarkers(items);
  renderBridgeFilter();
  renderBridgeList();
  byId('drawer-detail-view').hidden = true;
  byId('drawer-list-view').hidden = false;
}

function showCurated({ fit = true } = {}) {
  const { L, map, routes, curated } = mapState;
  if (mapState.customLayer) { map.removeLayer(mapState.customLayer); mapState.customLayer = null; }
  if (!mapState.routeLayer && routes && routes.main) {
    mapState.routeLayer = L.polyline(routes.main.coords.map(([lon, lat]) => [lat, lon]), routeStyle()).addTo(map);
    mapState.routeLayer.bindTooltip(escapeHtml(`${routes.main.nome} · ${fmtNum(routes.main.distancia_km, 2)} km`), { className: 'ob-tip', sticky: true });
  } else if (mapState.routeLayer && !map.hasLayer(mapState.routeLayer)) mapState.routeLayer.addTo(map);
  if (mapState.altLayer && byId('alt-route-toggle').checked && !map.hasLayer(mapState.altLayer)) mapState.altLayer.addTo(map);
  byId('alt-route-toggle').disabled = false;
  setItems(curated.items.map(curatedToItem).sort((a, b) => (a.adjacente_tiete - b.adjacente_tiete) || ((a._km ?? 1e9) - (b._km ?? 1e9))), 'curated');
  byId('route-title').textContent = 'São Carlos (EESC-USP) → Bauru · rota curada';
  const r = routes && routes.main;
  setHTML(byId('route-summary'), r ? html`Rota curada: <span class="mono">${fmtNum(r.distancia_km, 2)} km</span> · <span class="mono">${r.duracao_formatada || ''}</span> · ${fmtInt(curated.counts.naRota)} OAEs na rota + ${fmtInt(curated.counts.adjacentes)} adjacente · ${fmtInt(curated.counts.verificados)} verificadas, ${fmtInt(curated.counts.estimados)} estimadas.` : '');
  byId('route-restore').hidden = true;
  mapState.custom = null;
  if (fit && mapState.routeLayer) map.fitBounds(mapState.routeLayer.getBounds(), { padding: [30, 30] });
}

/* ---------- camada nacional DNIT VGeo (canvas) */
async function ensureVgeoLayer() {
  if (mapState.vgeoLayer) return mapState.vgeoLayer;
  const v = await loadVgeo();
  const { L } = mapState;
  mapState.vgeoRenderer = L.canvas({ padding: 0.4, tolerance: 4 });
  mapState.vgeoLayer = L.layerGroup();
  fillSelect(byId('vgeo-uf'), Object.entries(v.uf_counts).sort((a, b) => a[0].localeCompare(b[0])).map(([uf, n]) => [uf, `${uf} (${fmtInt(n)})`]));
  fillSelect(byId('vgeo-tipo'), Object.entries(v.tipo_counts).sort((a, b) => b[1] - a[1]).map(([t, n]) => [t, `${t} (${fmtInt(n)})`]));
  renderVgeo();
  return mapState.vgeoLayer;
}

function renderVgeo() {
  loadVgeo().then((data) => {
    const { L } = mapState;
    const uf = byId('vgeo-uf').value;
    const tipo = byId('vgeo-tipo').value;
    const color = cssVar('--st-vgeo') || '#475569';
    mapState.vgeoLayer.clearLayers();
    let n = 0;
    data.points.forEach((p, i) => {
      if (uf && p.uf !== uf) return;
      if (tipo && p.tipo !== tipo) return;
      n++;
      L.circleMarker([p.lat, p.lon], { renderer: mapState.vgeoRenderer, radius: 3.2, weight: 0.6, color: '#ffffff', opacity: 0.7, fillColor: color, fillOpacity: 0.8, bubblingMouseEvents: false })
        .bindPopup(() => vgeoPopup(p, i), { maxWidth: 280 })
        .addTo(mapState.vgeoLayer);
    });
    byId('vgeo-count').textContent = `${fmtInt(n)} de ${fmtInt(data.total)} OAEs federais exibidas`;
    window.__obVgeoCount = n;
  });
}

function vgeoPopup(p, i) {
  return String(html`<p class="pop-title">${p.tipo || 'OAE'} federal</p>
    <p class="pop-code">${p.cod}</p>
    <dl class="pop-grid"><dt>Rodovia</dt><dd>${p.br ? `BR-${p.br}` : '—'}</dd><dt>UF</dt><dd>${p.uf}</dd><dt>Coord.</dt><dd>${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}</dd></dl>
    <div class="pop-actions">
      <button type="button" data-vgeo-lai="${i}">${icon('scale')}Pedir via LAI</button>
      <a href="${streetViewUrl(p.lat, p.lon)}" target="_blank" rel="noopener">${icon('street')}Street View</a>
      <a href="${satellite3dUrl(p.lat, p.lon)}" target="_blank" rel="noopener">${icon('sat')}Satélite</a>
    </div>`);
}

async function toggleVgeo(on) {
  byId('vgeo-filters').hidden = !on;
  if (!on) { if (mapState.vgeoLayer) mapState.map.removeLayer(mapState.vgeoLayer); return; }
  byId('vgeo-count').textContent = 'Carregando 8.373 OAEs do DNIT…';
  const layer = await safe('camada DNIT VGeo', ensureVgeoLayer);
  if (layer && byId('vgeo-toggle').checked) layer.addTo(mapState.map);
}

/* ---------- widget "Pontes na Minha Rota" */
const STEP_STATES = ['is-active', 'is-done', 'is-error'];
function setStep(n, state) {
  const li = qs(`#route-progress [data-step="${n}"]`);
  if (!li) return;
  li.classList.remove(...STEP_STATES);
  if (state) li.classList.add(`is-${state}`);
}
function resetSteps() { [1, 2, 3, 4].forEach((n) => setStep(n, null)); }
function routeMessage(text, error = false) {
  const el = byId('route-message');
  el.textContent = text;
  el.classList.toggle('is-error', error);
}

const isCuratedPair = (o, d) => normText(o).replace(/\s+/g, ' ').trim().startsWith('sao carlos') && normText(d).replace(/\s+/g, ' ').trim().startsWith('bauru');

async function runRoute(origin, dest) {
  if (mapState.abort) mapState.abort.abort();
  const ctrl = new AbortController();
  mapState.abort = ctrl;
  setHTML(byId('route-retry'), '');
  byId('route-retry').hidden = true;
  resetSteps();
  if (isCuratedPair(origin, dest)) {
    byId('route-submit').disabled = false;
    [1, 2, 3, 4].forEach((n) => setStep(n, 'done'));
    routeMessage('Rota curada São Carlos → Bauru carregada da base OpenBridges (sem consulta externa).');
    showCurated();
    return;
  }
  const submit = byId('route-submit');
  submit.disabled = true;
  try {
    setStep(1, 'active');
    routeMessage('Geocodificando origem e destino…');
    const a = await geocode(origin, { signal: ctrl.signal });
    const b = await geocode(dest, { signal: ctrl.signal });
    setStep(1, 'done');
    setStep(2, 'active');
    routeMessage('Calculando a rota de carro no OSRM…');
    const route = await osrmRoute(a, b, { signal: ctrl.signal });
    setStep(2, 'done');
    mapState.custom = { a, b, route };
    drawCustomRoute(route);
    await runOverpass(OVERPASS_ENDPOINTS[0], ctrl);
  } catch (err) {
    if (err instanceof NetError && err.kind === 'aborted') return;
    const step = [1, 2, 3, 4].find((n) => qs(`#route-progress [data-step="${n}"]`).classList.contains('is-active')) || 1;
    setStep(step, 'error');
    routeMessage(err.message || String(err), true);
    if (!(err instanceof NetError)) console.error(err);
  } finally {
    if (mapState.abort === ctrl) submit.disabled = false;
  }
}

function drawCustomRoute(route) {
  const { L, map } = mapState;
  if (mapState.routeLayer) map.removeLayer(mapState.routeLayer);
  if (mapState.altLayer) map.removeLayer(mapState.altLayer);
  byId('alt-route-toggle').disabled = true;
  if (mapState.customLayer) map.removeLayer(mapState.customLayer);
  mapState.customLayer = L.polyline(route.coords.map(([lon, lat]) => [lat, lon]), routeStyle()).addTo(map);
  map.fitBounds(mapState.customLayer.getBounds(), { padding: [30, 30] });
  setItems([], 'custom');
  const { a, b } = mapState.custom;
  byId('route-title').textContent = `${truncate(a.label, 40)} → ${truncate(b.label, 40)}`;
  setHTML(byId('route-summary'), html`Rota OSRM: <span class="mono">${fmtNum(route.distanceKm, 1)} km</span> · <span class="mono">${fmtInt(Math.round(route.durationMin))} min</span> · buscando pontes…`);
  byId('route-restore').hidden = false;
}

async function runOverpass(endpoint, ctrl) {
  const { route } = mapState.custom;
  setHTML(byId('route-retry'), '');
  byId('route-retry').hidden = true;
  setStep(3, 'active');
  setStep(4, null);
  const { batches, lengthKm } = buildOverpassBatches(route.coords);
  try {
    const ways = await fetchBridgeWays(batches, endpoint.url, {
      signal: ctrl.signal,
      onBatch: (i, n) => routeMessage(`Consultando pontes no Overpass (${endpoint.label}) · lote ${i}/${n} · ${fmtNum(lengthKm, 0)} km de rota…`),
    });
    setStep(3, 'done');
    setStep(4, 'active');
    routeMessage('Cruzando com a base curada OpenBridges e com o DNIT VGeo…');
    let vgeoGrid = null;
    try { vgeoGrid = (await loadVgeo()).grid; } catch (e) { console.warn('VGeo indisponível para cruzamento', e); }
    const res = processBridges(ways, route.coords, { curated: mapState.curated.items, vgeoGrid });
    setStep(4, 'done');
    mapState.custom.result = res;
    setItems(res.items.map(customToItem), 'custom');
    const s = res.stats;
    setHTML(byId('route-summary'), html`Rota OSRM: <span class="mono">${fmtNum(route.distanceKm, 1)} km</span> · <span class="mono">${fmtInt(Math.round(route.durationMin))} min</span> · <strong>${fmtInt(s.oaes)} OAEs</strong> (${fmtInt(s.curated)} na base curada, ${fmtInt(s.dnit)} no DNIT, ${fmtInt(s.osmOnly)} só OSM) · ${fmtInt(s.ways)} trechos OSM, ${fmtInt(s.rejected)} descartados fora do eixo.`);
    routeMessage(s.oaes ? `Pronto: ${fmtInt(s.oaes)} OAEs encontradas na rota.` : 'Nenhuma ponte do OpenStreetMap sobre esta rota.');
  } catch (err) {
    if (err instanceof NetError && err.kind === 'aborted') throw err;
    setStep(3, 'error');
    routeMessage(`${err.message} Tente outro servidor Overpass:`, true);
    const others = OVERPASS_ENDPOINTS.filter((e) => e.url !== endpoint.url);
    setHTML(byId('route-retry'), others.map((e) => html`<button type="button" class="btn btn--secondary btn--sm" data-endpoint="${OVERPASS_ENDPOINTS.indexOf(e)}">${icon('route')}Tentar em ${e.label}</button>`));
    byId('route-retry').hidden = false;
  }
}

async function initMapTab() {
  const [curated, routes] = await Promise.all([loadBridges(), loadRoutes()]);
  mapState.curated = curated;
  mapState.routes = routes;
  wireMapControls();
  const L = window.L;
  if (!L) {
    setHTML(byId('map'), html`<p class="empty">Não foi possível carregar o Leaflet (sem conexão com o CDN). A lista de pontes ao lado continua funcionando.</p>`);
    mapState.L = null;
    setItems(curated.items.map(curatedToItem), 'curated');
    throw new Error('Leaflet indisponível');
  }
  mapState.L = L;
  const map = L.map('map', { zoomControl: false, preferCanvas: false, worldCopyJump: false, minZoom: 3 }).setView([-22.2, -48.5], 9);
  mapState.map = map;
  window.__obMap = map; // depuração e testes automatizados
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  mapState.markerLayer = L.layerGroup().addTo(map);
  setBasemap('carto');
  if (routes.alt) {
    mapState.altLayer = L.polyline(routes.alt.coords.map(([lon, lat]) => [lat, lon]), routeStyle(true));
    mapState.altLayer.bindTooltip(escapeHtml(`${routes.alt.nome} · ${fmtNum(routes.alt.distancia_km, 2)} km`), { className: 'ob-tip', sticky: true });
  }
  showCurated();
  byId('route-origin').value = 'São Carlos, SP';
  byId('route-dest').value = 'Bauru, SP';
  setStatus('ok', `${fmtInt(curated.counts.total)} OAEs na rota curada · dados de 01/12/2026`);
  themeListeners.push(() => {
    setBasemap(mapState.base);
    if (mapState.routeLayer) mapState.routeLayer.setStyle(routeStyle());
    if (mapState.customLayer) mapState.customLayer.setStyle(routeStyle());
    if (mapState.altLayer) mapState.altLayer.setStyle(routeStyle(true));
    if (mapState.vgeoLayer) renderVgeo();
  });
  setTimeout(() => map.invalidateSize(), 50);
}

let mapControlsWired = false;
function wireMapControls() {
  if (mapControlsWired) return;
  mapControlsWired = true;
  byId('bridge-search').addEventListener('input', debounce(renderBridgeList, 120));
  byId('bridge-list').addEventListener('click', (e) => {
    const b = e.target.closest('.bridge-item');
    if (b) selectItem(b.dataset.key);
  });
  byId('detail-back').addEventListener('click', backToList);
  byId('bridge-detail').addEventListener('click', (e) => {
    const lai = e.target.closest('[data-detail-lai]');
    if (lai) {
      const it = mapState.items.find((x) => x._key === lai.dataset.detailLai);
      if (it) openLai(it._kind === 'curated' ? curatedFields(it) : (it.curated ? curatedFields(it.curated) : fieldsFromOsm(it)));
    }
  });
  byId('basemap-toggle').addEventListener('click', (e) => {
    const b = e.target.closest('[data-base]');
    if (b) setBasemap(b.dataset.base);
  });
  byId('labels-toggle').addEventListener('change', () => setBasemap(mapState.base));
  byId('layers-btn').addEventListener('click', () => {
    const p = byId('layers-panel');
    const open = !p.classList.contains('is-open');
    p.classList.toggle('is-open', open);
    byId('layers-btn').setAttribute('aria-expanded', String(open));
  });
  byId('alt-route-toggle').addEventListener('change', (e) => {
    if (!mapState.altLayer || !mapState.map) return;
    if (e.target.checked && mapState.mode === 'curated') mapState.altLayer.addTo(mapState.map);
    else mapState.map.removeLayer(mapState.altLayer);
  });
  byId('vgeo-toggle').addEventListener('change', (e) => { if (mapState.map) toggleVgeo(e.target.checked); });
  byId('vgeo-uf').addEventListener('change', renderVgeo);
  byId('vgeo-tipo').addEventListener('change', renderVgeo);
  byId('map').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vgeo-lai]');
    if (!b) return;
    loadVgeo().then((v) => { const p = v.points[Number(b.dataset.vgeoLai)]; if (p) openLai(fieldsFromVgeo(p)); });
  });
  // domínio OAE × OAC
  byId('domain-toggle').addEventListener('click', (e) => {
    const b = e.target.closest('[data-domain]');
    if (b) setDomain(b.dataset.domain);
  });
  byId('oac-close').addEventListener('click', () => setDomain('oae'));
  // formulário de rota
  byId('route-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const o = byId('route-origin').value.trim();
    const d = byId('route-dest').value.trim();
    if (!o || !d) { routeMessage('Informe origem e destino.', true); (o ? byId('route-dest') : byId('route-origin')).focus(); return; }
    if (!mapState.map) { routeMessage('O mapa não carregou; a rota personalizada precisa do Leaflet.', true); return; }
    runRoute(o, d);
  });
  byId('route-swap').addEventListener('click', () => {
    const o = byId('route-origin'), d = byId('route-dest');
    [o.value, d.value] = [d.value, o.value];
  });
  byId('route-presets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-origin]');
    if (!b) return;
    byId('route-origin').value = b.dataset.origin;
    byId('route-dest').value = b.dataset.dest;
    byId('route-form').requestSubmit();
  });
  byId('route-retry').addEventListener('click', (e) => {
    const b = e.target.closest('[data-endpoint]');
    if (!b || !mapState.custom || !mapState.custom.route) return;
    if (mapState.abort) mapState.abort.abort();
    const ctrl = new AbortController();
    mapState.abort = ctrl;
    runOverpass(OVERPASS_ENDPOINTS[Number(b.dataset.endpoint)], ctrl).catch(() => {});
  });
  byId('route-restore').addEventListener('click', () => {
    if (mapState.abort) mapState.abort.abort();
    resetSteps();
    routeMessage('');
    setHTML(byId('route-retry'), '');
    byId('route-retry').hidden = true;
    byId('route-origin').value = 'São Carlos, SP';
    byId('route-dest').value = 'Bauru, SP';
    byId('route-submit').disabled = false;
    showCurated();
  });
}

function setDomain(d) {
  qsa('#domain-toggle [data-domain]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.domain === d)));
  byId('oac-roadmap').hidden = d !== 'oac';
  if (d === 'oac') byId('oac-close').focus();
}

/* ================================================================== GERADOR LAI */
const LAI_FIELD_IDS = {
  nome: 'lai-nome', rodovia: 'lai-rodovia', km: 'lai-km', municipio: 'lai-municipio', uf: 'lai-uf', obstaculo: 'lai-obstaculo',
  orgao: 'lai-orgao', codigoOae: 'lai-codigo-oae', sgo: 'lai-sgo', lat: 'lai-lat', lon: 'lai-lon', contrato: 'lai-contrato',
  nup: 'lai-nup', dataDecisao: 'lai-data-decisao', instancia: 'lai-instancia', documentos: 'lai-documentos',
  requerente: 'lai-requerente', email: 'lai-email', local: 'lai-local',
};
const BRIDGE_FIELDS = ['nome', 'rodovia', 'km', 'municipio', 'uf', 'obstaculo', 'orgao', 'codigoOae', 'sgo', 'lat', 'lon', 'contrato'];
const PERSON_FIELDS = ['requerente', 'email', 'local'];
const PERSON_KEY = 'ob-lai-pessoa';
const lai = { ready: null, tpl: '01', parts: {}, extra: {}, text: '' };

function curatedFields(b) {
  const f = fieldsFromCurated(b);
  return f;
}

function readLaiFields() {
  const f = { ...EMPTY_FIELDS };
  for (const [k, id] of Object.entries(LAI_FIELD_IDS)) f[k] = byId(id).value;
  return f;
}

async function loadTemplate(id) {
  if (!lai.parts[id]) {
    const md = await getText(LAI_TEMPLATES[id].file);
    const parts = splitTemplate(md);
    parts.blocks = id === '04' ? parseBlocks(parts.body).sections.filter((s) => s.key) : [];
    lai.parts[id] = parts;
  }
  return lai.parts[id];
}

async function setTemplate(id) {
  lai.tpl = id;
  byId('lai-template').value = id;
  byId('lai-escopo').hidden = id !== '02';
  qsa('#lai-form [data-only]').forEach((el) => { el.hidden = el.dataset.only !== id; });
  byId('lai-source-link').href = LAI_TEMPLATES[id].file;
  setHTML(byId('lai-howto'), html`<p class="muted">Carregando modelo…</p>`);
  const parts = await loadTemplate(id);
  if (lai.tpl !== id) return;
  setHTML(byId('lai-howto'), html`<p class="eyebrow">Como protocolar · ${LAI_TEMPLATES[id].label}</p><h3>${parts.title}</h3><div class="md">${raw(renderMarkdown(parts.header, { headingShift: 2 }))}</div>`);
  setHTML(byId('lai-extra-body'), raw(renderMarkdown(parts.after || '_Sem anexos neste modelo._', { headingShift: 1 })));
  const blocos = byId('lai-blocos');
  if (id === '04') {
    setHTML(blocos, html`<p class="small muted">Blocos do recurso (marque só os que respondem ao motivo da negativa):</p>${parts.blocks.map((s) => html`<label class="check"><input type="checkbox" name="lai-bloco" value="${s.key}"${raw(s.key === 'A' ? ' checked' : '')}> ${s.title}</label>`)}`);
  } else setHTML(blocos, '');
  updateLai();
}

function updateLai() {
  const parts = lai.parts[lai.tpl];
  if (!parts) return;
  const f = { ...readLaiFields(), ...lai.extra };
  const opts = {
    escopo: (qs('input[name="lai-escopo"]:checked') || {}).value || 'B',
    blocos: qsa('input[name="lai-bloco"]:checked').map((c) => c.value),
    today: todayBR(),
  };
  const { text, placeholders } = fillTemplate(lai.tpl, parts.body, f, opts);
  lai.text = text;
  const marked = escapeHtml(text).replace(/\[[^\]\n]{1,90}\]/g, (m) => `<mark class="ph">${m}</mark>`);
  byId('lai-preview').innerHTML = marked;
  const n = placeholders.length;
  byId('lai-unfilled').textContent = n ? `${n} trecho${n > 1 ? 's' : ''} entre colchetes para revisar` : '✓ Nenhum campo pendente';
  const note = templateNote(lai.tpl, f);
  byId('lai-note').hidden = !note;
  byId('lai-note').textContent = note;
  storeSet(PERSON_KEY, Object.fromEntries(PERSON_FIELDS.map((k) => [k, f[k]])));
}

function initLai() {
  if (lai.ready) return lai.ready;
  const person = storeGet(PERSON_KEY, {}) || {};
  for (const k of PERSON_FIELDS) if (person[k]) byId(LAI_FIELD_IDS[k]).value = person[k];
  const form = byId('lai-form');
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', debounce(updateLai, 90));
  form.addEventListener('change', (e) => {
    if (e.target.id === 'lai-template') setTemplate(e.target.value);
    else updateLai();
  });
  byId('lai-clear').addEventListener('click', () => {
    for (const k of BRIDGE_FIELDS) byId(LAI_FIELD_IDS[k]).value = '';
    lai.extra = {};
    updateLai();
    byId('lai-nome').focus();
  });
  byId('lai-copy').addEventListener('click', async () => {
    const ok = await copyText(lai.text);
    toast(ok ? 'Texto copiado. Cole no formulário do Fala.BR / Fala.SP.' : 'Não foi possível copiar; selecione o texto manualmente.', { type: ok ? 'info' : 'error' });
  });
  byId('lai-download').addEventListener('click', () => {
    const nome = byId('lai-nome').value || LAI_TEMPLATES[lai.tpl].label;
    downloadText(`pedido-lai-${LAI_TEMPLATES[lai.tpl].slug}-${slugify(nome)}.txt`, lai.text + '\n');
    toast('Arquivo .txt gerado.');
  });
  lai.ready = setTemplate(byId('lai-template').value || '01');
  return lai.ready;
}

/** Abre o gerador com os dados de uma ponte (vindo do mapa, popup ou botão da reconstituição). */
async function openLai(fields) {
  await activateTab('inventario');
  await initLai();
  for (const k of BRIDGE_FIELDS) byId(LAI_FIELD_IDS[k]).value = fields[k] || '';
  lai.extra = fields._orgaoCompleto ? { _orgaoCompleto: fields._orgaoCompleto } : {};
  const tpl = suggestTemplate({ ...EMPTY_FIELDS, ...fields });
  await setTemplate(tpl);
  history.replaceState(null, '', '#lai-title');
  byId('lai-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
  toast(`Modelo sugerido: ${LAI_TEMPLATES[tpl].label}. Revise os campos e copie o texto.`);
}

async function openLaiByBridgeId(id) {
  const bridges = await loadBridges();
  const b = bridges.items.find((x) => x.id === id);
  if (!b) { toast(`Ponte ${id} não encontrada na base.`, { type: 'error' }); return; }
  openLai(curatedFields(b));
}

/* ================================================================== INVENTÁRIO */
const inv = { fontes: [], pncp: null, pncpLimit: 20 };

async function initInventario() {
  const results = await Promise.allSettled([
    safe('fontes oficiais', initFontes),
    safe('PNCP', initPncp),
    safe('gerador LAI', initLai),
  ]);
  return results;
}

async function initFontes() {
  const fontes = await loadFontes();
  inv.fontes = fontes;
  byId('kpi-fontes').textContent = fmtInt(fontes.length);
  const byG = {};
  fontes.forEach((f) => { byG[f._grupo] = (byG[f._grupo] || 0) + 1; });
  byId('kpi-fontes-note').textContent = Object.entries(byG).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${n} ${g.toLowerCase()}`).join(' · ');
  fillSelect(byId('fontes-esfera'), uniqSorted(fontes.map((f) => f._grupo)).map((g) => [g, g]));
  const render = () => {
    const q = byId('fontes-search').value, g = byId('fontes-esfera').value, l = byId('fontes-lai').value;
    const list = fontes.filter((f) => (!g || f._grupo === g) && (!l || (l === 'sim') === f.exige_lai) && (!q.trim() || matchQuery(f._search, q)));
    byId('fontes-count').textContent = `${fmtInt(list.length)} de ${fmtInt(fontes.length)}`;
    setHTML(byId('fontes-list'), list.length ? list.map((f) => html`<article class="fonte" id="fonte-${f.id}">
      <div><p class="fonte-org">${f.orgao} · ${f.esfera}</p><p class="fonte-sys">${extLink(f.url, f.sistema)}</p><span class="tag">${f._grupo}</span></div>
      <div class="fonte-cols">
        ${f.campos_disponiveis.length ? html`<h4>Campos disponíveis</h4><div class="field-chips">${f.campos_disponiveis.map((c) => html`<span class="fchip">${truncate(c, 70)}</span>`)}</div>` : ''}
        ${f.campos_ausentes.length ? html`<h4>O que falta</h4><div class="field-chips">${f.campos_ausentes.map((c) => html`<span class="fchip fchip--miss">${truncate(c, 70)}</span>`)}</div>` : ''}
        ${f.formatos.length ? html`<div class="field-chips">${f.formatos.map((c) => html`<span class="fchip fchip--fmt">${c}</span>`)}</div>` : ''}
        ${f.observacoes ? html`<p class="fonte-obs">${f.observacoes}</p>` : ''}
      </div>
      <div>${f.exige_lai ? html`<span class="lai-flag lai-flag--sim">${icon('scale')}Exige LAI</span>` : html`<span class="lai-flag lai-flag--nao">${icon('check')}Aberto</span>`}</div>
    </article>`) : html`<p class="empty">Nenhuma fonte com esses filtros.</p>`);
  };
  byId('fontes-search').addEventListener('input', debounce(render));
  byId('fontes-esfera').addEventListener('change', render);
  byId('fontes-lai').addEventListener('change', render);
  inv.renderFontes = render;
  render();
}

async function initPncp() {
  const p = await loadPncp();
  inv.pncp = p;
  const r = p.resumo;
  byId('kpi-pncp-total').textContent = fmtInt(r.total_registros);
  byId('kpi-pncp-split').textContent = `${fmtInt(r.total_editais)} editais + ${fmtInt(r.total_contratos)} contratos · ${fmtInt((r.por_esfera || {}).Municipal)} municipais`;

  // gráficos (universo completo do resumo)
  const ufs = Object.entries(r.top_ufs || {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const ufL = ufs.map((x) => x[0]), ufV = ufs.map((x) => x[1]);
  const cUf = byId('chart-pncp-uf');
  cUf.setAttribute('aria-label', ariaSummary('Registros PNCP por UF', ufL, ufV));
  makeChart(cUf, (t) => ({ type: 'bar', data: { labels: ufL, datasets: [{ label: 'Registros', data: ufV, ...barStyle(t.series[0], false) }] }, options: ptOptions(t, { yTitle: 'registros' }) }));
  setHTML(byId('table-pncp-uf'), chartTable(ufL, [{ label: 'Registros', values: ufV }], { firstHeader: 'UF' }));
  const es = Object.entries(r.por_esfera || {}).sort((a, b) => b[1] - a[1]);
  const esL = es.map((x) => x[0]), esV = es.map((x) => x[1]);
  const cEs = byId('chart-pncp-esfera');
  cEs.setAttribute('aria-label', ariaSummary('Registros PNCP por esfera', esL, esV));
  makeChart(cEs, (t) => ({ type: 'bar', data: { labels: esL, datasets: [{ label: 'Registros', data: esV, ...barStyle(t.series[1], true) }] }, options: ptOptions(t, { horizontal: true, xTitle: 'registros' }) }));
  setHTML(byId('table-pncp-esfera'), chartTable(esL, [{ label: 'Registros', values: esV }], { firstHeader: 'Esfera' }));

  fillSelect(byId('pncp-uf'), uniqSorted(p.registros.map((x) => x.uf)).map((u) => [u, u]));
  fillSelect(byId('pncp-esfera'), uniqSorted(p.registros.map((x) => x.esfera)).map((u) => [u, u]));
  const reset = () => { inv.pncpLimit = 20; renderPncp(); };
  byId('pncp-search').addEventListener('input', debounce(reset));
  ['pncp-uf', 'pncp-tipo', 'pncp-esfera', 'pncp-sort', 'pncp-enriquecidos'].forEach((id) => byId(id).addEventListener('change', reset));
  byId('pncp-more').addEventListener('click', () => { inv.pncpLimit += 20; renderPncp(); });
  byId('pncp-list').addEventListener('click', (e) => {
    const o = e.target.closest('.pncp-obj');
    if (o) o.classList.toggle('is-clamped');
  });
  renderPncp();
}

function filteredPncp() {
  const p = inv.pncp;
  const q = byId('pncp-search').value, uf = byId('pncp-uf').value, tipo = byId('pncp-tipo').value, esf = byId('pncp-esfera').value;
  const enr = byId('pncp-enriquecidos').checked, sort = byId('pncp-sort').value;
  const list = p.registros.filter((r) => (!uf || r.uf === uf) && (!tipo || r.tipo_registro === tipo) && (!esf || r.esfera === esf) && (!enr || r.enriquecido) && (!q.trim() || matchQuery(r._search, q)));
  const cmp = {
    valor: (a, b) => (b._valor ?? -1) - (a._valor ?? -1),
    data: (a, b) => String(b.data_publicacao_pncp || '').localeCompare(String(a.data_publicacao_pncp || '')),
    anexos: (a, b) => (b.qtd_arquivos - a.qtd_arquivos) || ((b._valor ?? -1) - (a._valor ?? -1)),
  }[sort];
  return list.sort(cmp);
}

function renderPncp() {
  const list = filteredPncp();
  const shown = list.slice(0, inv.pncpLimit);
  const soma = list.reduce((s, r) => s + (r._valor || 0), 0);
  byId('pncp-count').textContent = `${fmtInt(list.length)} de ${fmtInt(inv.pncp.registros.length)} · ${fmtBRLCompact(soma)}`;
  setHTML(byId('pncp-list'), shown.length ? shown.map((r) => html`<article class="pncp-item">
    <div>
      <p class="pncp-top"><span class="tag ${r.tipo_registro === 'contrato' ? 'tag--accent' : ''}">${r.tipo_registro}</span>${r.enriquecido ? html`<span class="tag tag--ok">enriquecido</span>` : ''}<span>${r.modalidade || ''}</span><span>· ${r.municipio || '—'}/${r.uf || '—'}</span><span>· ${fmtDate(r.data_publicacao_pncp)}</span></p>
      <p class="pncp-org">${r.orgao_nome}</p>
      <p class="pncp-obj is-clamped" title="Clique para expandir">${r.objeto || r.titulo}</p>
      <p class="pncp-meta">
        ${r.fornecedor_nome ? html`<span><b>Fornecedor:</b> ${r.fornecedor_nome}${r.fornecedor_cnpj ? ` (${r.fornecedor_cnpj})` : ''}</span>` : ''}
        ${r.situacao ? html`<span><b>Situação:</b> ${r.situacao}</span>` : ''}
        ${r.data_vigencia_inicio ? html`<span><b>Vigência:</b> ${fmtDate(r.data_vigencia_inicio)} a ${fmtDate(r.data_vigencia_fim)}</span>` : ''}
        ${r.qtd_termos_aditivos ? html`<span><b>Aditivos:</b> ${r.qtd_termos_aditivos}</span>` : ''}
        <span class="mono">${r.numero_controle_pncp}</span>
      </p>
      ${r.arquivos.length ? html`<div class="pncp-files">${r.arquivos.slice(0, 6).map((a) => html`<a class="file-link" href="${safeUrl(a.url)}" target="_blank" rel="noopener">${icon('doc')}<span>${a.titulo || a.tipo || 'arquivo'}</span></a>`)}${r.arquivos.length > 6 ? html`<span class="small muted">+${r.arquivos.length - 6}</span>` : ''}</div>` : ''}
    </div>
    <div class="pncp-side">
      <span class="pncp-valor">${fmtBRLCompact(r._valor)}</span>
      <span class="pncp-valor-label">${r._valorLabel}</span>
      ${Number.isFinite(r._valor) ? html`<span class="small muted mono">${fmtBRL(r._valor)}</span>` : ''}
      ${r.link_pncp ? html`<a class="btn btn--ghost btn--sm" href="${safeUrl(r.link_pncp)}" target="_blank" rel="noopener">${icon('external')}Abrir no PNCP</a>` : ''}
    </div>
  </article>`) : html`<p class="empty">Nenhum registro com esses filtros.</p>`);
  byId('pncp-more').hidden = list.length <= shown.length;
  if (!byId('pncp-more').hidden) byId('pncp-more').textContent = `Mostrar mais (${fmtInt(list.length - shown.length)} restantes)`;
}

/* ================================================================== MERCADO */
const SEV_CLASS = { critica: 'sev--crit', alta: 'sev--high', 'media-alta': 'sev--midhigh', media: 'sev--mid' };
const mkt = { players: [], cat: '' };

async function initMercado() {
  await Promise.allSettled([safe('modelos de negócio', initNegocio), safe('players', initPlayers)]);
}

async function initNegocio() {
  const n = await loadNegocio();
  byId('negocio-nota').textContent = n.nota;
  if (n.fallback) {
    const b = byId('negocio-banner');
    setHTML(b, html`${icon('alert')}<div><p><strong>Usando cópia embutida.</strong> O arquivo <span class="mono">data/negocio_modelos.json</span> não carregou; os números abaixo são a cópia de 01/12/2026.</p></div>`);
    b.hidden = false;
  }
  const ms = n.modelos;
  const labels = ms.map((m) => `Modelo ${m._short.letra}`.trim() || m._short.curto);
  const margem = ms.map((m) => m.margem_bruta_pct), payback = ms.map((m) => m.payback_meses);
  const conserv = ms.map((m) => m.receita_ano2_conservador_brl), agress = ms.map((m) => m.receita_ano2_agressivo_brl);
  const pct = (v) => `${fmtInt(v)}%`;
  const c1 = byId('chart-negocio-margem');
  c1.setAttribute('aria-label', ariaSummary('Margem bruta por modelo', labels, margem, pct));
  makeChart(c1, (t) => {
    const opts = ptOptions(t, { tickFormat: pct });
    opts.scales.y.max = 100;
    return { type: 'bar', data: { labels, datasets: [{ label: 'Margem bruta', data: margem, ...barStyle(t.series[0], false) }] }, options: opts };
  });
  const c2 = byId('chart-negocio-payback');
  c2.setAttribute('aria-label', ariaSummary('Payback do CAC em meses', labels, payback));
  makeChart(c2, (t) => ({ type: 'bar', data: { labels, datasets: [{ label: 'Payback (meses)', data: payback, ...barStyle(t.series[2], false) }] }, options: ptOptions(t, { yTitle: 'meses' }) }));
  const c3 = byId('chart-negocio-receita');
  c3.setAttribute('aria-label', `${ariaSummary('Receita ano 2 conservador', labels, conserv, fmtBRLCompact)}. ${ariaSummary('Receita ano 2 agressivo', labels, agress, fmtBRLCompact)}`);
  makeChart(c3, (t) => ({ type: 'bar', data: { labels, datasets: [
    { label: 'Conservador', data: conserv, ...barStyle(t.series[0], false) },
    { label: 'Agressivo', data: agress, ...barStyle(t.series[1], false) },
  ] }, options: ptOptions(t, { legend: true, tickFormat: fmtBRLCompact }) }));
  setHTML(byId('table-negocio'), chartTable(ms.map((m) => m.nome), [
    { label: 'Margem bruta', values: margem, format: pct },
    { label: 'Payback (meses)', values: payback },
    { label: 'Receita ano 1 (cons.)', values: ms.map((m) => m.receita_ano1_conservador_brl), format: fmtBRLCompact },
    { label: 'Receita ano 2 (cons.)', values: conserv, format: fmtBRLCompact },
    { label: 'Receita ano 2 (agr.)', values: agress, format: fmtBRLCompact },
  ], { firstHeader: 'Modelo' }));
  setHTML(byId('modelos-list'), ms.map((m) => html`<article class="card modelo">
    <p class="eyebrow">${m._short.letra ? `Modelo ${m._short.letra}` : 'Modelo'} · ciclo de venda ${m.ciclo_venda_meses || '—'}</p>
    <h3>${m.nome}</h3>
    <p><strong>Cliente:</strong> ${m.icp}</p>
    <p><strong>Dor:</strong> ${m.dor_resolvida}</p>
    <dl class="kv">
      <div><dt>Ticket</dt><dd>${fmtBRLCompact(m.preco_mensal_brl)}</dd></div>
      <div><dt>Margem</dt><dd>${pct(m.margem_bruta_pct)}</dd></div>
      <div><dt>Payback</dt><dd>${fmtInt(m.payback_meses)} m</dd></div>
      <div><dt>CAC</dt><dd>${fmtBRLCompact(m.cac_brl)}</dd></div>
      <div><dt>LTV</dt><dd>${fmtBRLCompact(m.ltv_brl)}</dd></div>
      <div><dt>Capital</dt><dd>${fmtBRLCompact(m.capital_inicial_brl)}</dd></div>
    </dl>
    <p class="small">${m.preco_descricao}</p>
    ${m.barreiras_entrada ? html`<p class="small"><strong>Barreiras:</strong> ${m.barreiras_entrada}</p>` : ''}
    ${m.premissas ? html`<details class="more"><summary>Premissas</summary><p class="small">${m.premissas}</p></details>` : ''}
  </article>`));
  setHTML(byId('riscos-list'), n.riscos.map((r) => html`<article class="card risco">
    <h3><span class="sev ${SEV_CLASS[normText(r.severidade).replace(/\s+/g, '-')] || 'sev--mid'}">${r.severidade}</span>${r.titulo}</h3>
    <p>${r.descricao}</p>
    <p class="mit"><strong>Mitigação:</strong> ${r.mitigacao}</p>
  </article>`));
  // carreiras
  const cs = n.carreiras;
  const areas = cs.map((c) => wrapLabel(c.area, 16));
  const levels = [['junior_clt_brl', 'Júnior CLT'], ['pleno_brl', 'Pleno'], ['senior_brl', 'Sênior'], ['socio_consultor_brl', 'Sócio/consultor']];
  const cc = byId('chart-carreiras');
  cc.setAttribute('aria-label', levels.map(([k, l]) => ariaSummary(l, cs.map((c) => c.area), cs.map((c) => c[k]), fmtBRLCompact)).join('. '));
  makeChart(cc, (t) => ({ type: 'bar', data: { labels: areas, datasets: levels.map(([k, l], i) => ({ label: l, data: cs.map((c) => c[k]), ...barStyle(t.series[i], false) })) }, options: ptOptions(t, { legend: true, tickFormat: fmtBRLCompact }) }));
  setHTML(byId('carreiras-table'), chartTable(cs.map((c) => c.area), [
    ...levels.map(([k, l]) => ({ label: l, values: cs.map((c) => c[k]), format: fmtBRL })),
  ], { firstHeader: 'Área' }));
  if (n.premissas) byId('carreiras-nota').textContent = n.premissas;
}

async function initPlayers() {
  const players = await loadPlayers();
  mkt.players = players;
  fillSelect(byId('players-uf'), uniqSorted(players.map((p) => p.sede_uf)).map((u) => [u, u]));
  const counts = {};
  players.forEach((p) => { counts[p.categoria] = (counts[p.categoria] || 0) + 1; });
  renderChips(byId('players-categoria'), [
    { value: '', label: 'Todas', count: players.length },
    ...Object.entries(PLAYER_CATS).filter(([k]) => counts[k]).map(([k, l]) => ({ value: k, label: l, count: counts[k] })),
  ], '', (v) => { mkt.cat = v; renderPlayers(); });
  byId('players-search').addEventListener('input', debounce(renderPlayers));
  byId('players-uf').addEventListener('change', renderPlayers);
  renderPlayers();
}

function renderPlayers() {
  const q = byId('players-search').value, uf = byId('players-uf').value;
  const list = mkt.players.filter((p) => (!mkt.cat || p.categoria === mkt.cat) && (!uf || p.sede_uf === uf) && (!q.trim() || matchQuery(p._search, q)));
  byId('players-count').textContent = `${fmtInt(list.length)} de ${fmtInt(mkt.players.length)}`;
  setHTML(byId('players-list'), list.length ? list.map((p) => html`<article class="card player" id="player-${slugify(p.nome)}">
    <div class="player-head"><h3>${p.nome}</h3><span class="cat-badge cat-badge--${p.categoria}">${(PLAYER_CATS[p.categoria] || p.categoria).replace(/s$/, '')}</span></div>
    <p class="small muted">Sede: <span class="mono">${p.sede_uf}</span>${p.site ? html` · ${extLink(p.site, hostOf(p.site))}` : ''}</p>
    ${p.especialidades.length ? html`<div class="spec-chips">${p.especialidades.map((s) => html`<span>${s}</span>`)}</div>` : ''}
    ${p.obras_notaveis.length ? html`<p><strong>Obras:</strong> ${p.obras_notaveis.slice(0, 3).join(' · ')}</p>` : ''}
    ${p.perfil_vagas ? html`<details class="more"><summary>Perfil de vagas</summary><p>${p.perfil_vagas}</p></details>` : ''}
  </article>`) : html`<p class="empty">Nenhum player com esses filtros.</p>`);
}

/* ================================================================== ACADEMIA */
const acad = { data: null, grupo: '' };
const GRUPO_DOCENTE = { ativos: 'Ativos no SET', aposentados: 'Aposentados e históricos', outras: 'Citados sem vínculo SET' };

async function initAcademia() {
  const a = await loadAcademia();
  acad.data = a;
  // docentes
  fillSelect(byId('docentes-relevancia'), uniqSorted(a.professores.map((p) => p.relevancia_pontes)).map((r) => [r, r]));
  const gc = {};
  a.professores.forEach((p) => { gc[p._grupo] = (gc[p._grupo] || 0) + 1; });
  renderChips(byId('docentes-status'), [
    { value: '', label: 'Todos', count: a.professores.length },
    ...Object.entries(GRUPO_DOCENTE).filter(([k]) => gc[k]).map(([k, l]) => ({ value: k, label: l, count: gc[k] })),
  ], '', (v) => { acad.grupo = v; renderDocentes(); });
  byId('docentes-search').addEventListener('input', debounce(renderDocentes));
  byId('docentes-relevancia').addEventListener('change', renderDocentes);
  renderDocentes();

  // currículo
  const nDisc = a.universidades.reduce((s, u) => s + u.disciplinas_graduacao.length, 0);
  byId('curriculo-nota').textContent = `${fmtInt(a.universidades.length)} instituições · ${fmtInt(nDisc)} disciplinas de graduação levantadas. Carga contada só em disciplinas com “ponte” no nome.`;
  const withCarga = a.universidades.filter((u) => u._carga.total > 0).sort((x, y) => y._carga.total - x._carga.total);
  const ul = withCarga.map((u) => u._short), ob = withCarga.map((u) => u._carga.obrig), op = withCarga.map((u) => u._carga.opt);
  const cc = byId('chart-carga-pontes');
  cc.setAttribute('aria-label', `${ariaSummary('Obrigatória (h)', ul, ob)}. ${ariaSummary('Optativa (h)', ul, op)}`);
  makeChart(cc, (t) => ({ type: 'bar', data: { labels: ul, datasets: [
    { label: 'Obrigatória', data: ob, ...barStyle(t.series[0], true) },
    { label: 'Optativa', data: op, ...barStyle(t.series[1], true) },
  ] }, options: ptOptions(t, { horizontal: true, stacked: true, legend: true, xTitle: 'horas' }) }));
  setHTML(byId('table-carga-pontes'), chartTable(ul, [{ label: 'Obrigatória (h)', values: ob }, { label: 'Optativa (h)', values: op }], { firstHeader: 'Instituição' }));
  setHTML(byId('univ-list'), a.universidades.map((u, i) => html`<details class="card univ"${raw(i === 0 ? ' open' : '')}>
    <summary><span class="univ-name">${u.instituicao}</span><span class="univ-meta">${u.departamento || ''} · ${fmtInt(u.disciplinas_graduacao.length)} disciplinas · pontes: ${u._carga.total ? `${fmtInt(u._carga.total)} h` : 'sem carga publicada'}</span></summary>
    <div class="univ-body">
      <p class="small">${u.curso || ''}${u.verificacao ? html`<br><span class="muted">${u.verificacao}</span>` : ''}</p>
      ${u.disciplinas_graduacao.length ? html`<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Código</th><th scope="col">Disciplina</th><th scope="col">Caráter</th><th scope="col" class="num">Sem.</th><th scope="col" class="num">CH (h)</th><th scope="col">Docentes</th></tr></thead><tbody>
        ${u.disciplinas_graduacao.map((d) => html`<tr><td><span class="disc-code${PONTE_CODES.includes(d.codigo) || /\bpontes?\b/i.test(d.nome || '') ? ' disc-code--ponte' : ''}">${d.codigo}</span></td><td>${d.nome}${d.ementa_resumo ? html`<br><span class="small muted">${truncate(d.ementa_resumo, 220)}</span>` : ''}</td><td>${d.carater || '—'}</td><td class="num">${d.semestre_ideal ?? '—'}</td><td class="num">${d.carga_horaria_h ?? '—'}</td><td class="small">${(d.docentes || []).join(', ')}</td></tr>`)}
      </tbody></table></div>` : ''}
      ${u.pos_graduacao && u.pos_graduacao.achado ? html`<p class="small"><strong>Pós-graduação${u.pos_graduacao.programa ? ` (${u.pos_graduacao.programa})` : ''}:</strong> ${u.pos_graduacao.achado}</p>` : ''}
      ${u.laboratorio ? html`<p class="small"><strong>Laboratório:</strong> ${typeof u.laboratorio === 'string' ? u.laboratorio : JSON.stringify(u.laboratorio)}</p>` : ''}
      ${u.observacoes.length ? html`<ul class="tick-list small">${u.observacoes.map((o) => html`<li>${o}</li>`)}</ul>` : ''}
      ${u.fontes.length ? html`<p class="small muted">Fontes: ${u.fontes.map((f, k) => html`${k ? ' · ' : ''}${extLink(f, hostOf(f))}`)}</p>` : ''}
    </div>
  </details>`));

  // bibliografia
  fillSelect(byId('biblio-tema'), Object.entries(TEMA_LABELS).filter(([k]) => a.bibliografia.some((b) => b._tema === k)));
  fillSelect(byId('biblio-tipo'), uniqSorted(a.bibliografia.map((b) => b.tipo)).map((t) => [t, t]));
  const renderBib = () => {
    const q = byId('biblio-search').value, tema = byId('biblio-tema').value, tipo = byId('biblio-tipo').value;
    const list = a.bibliografia.filter((b) => (!tema || b._tema === tema) && (!tipo || b.tipo === tipo) && (!q.trim() || matchQuery(b._search, q)));
    byId('biblio-count').textContent = `${fmtInt(list.length)} de ${fmtInt(a.bibliografia.length)}`;
    setHTML(byId('biblio-list'), list.length ? list.map((b) => html`<div class="bib">
      <p class="bib-ref">${b.referencia}</p>
      <p class="bib-meta"><span class="tag">${b._temaLabel}</span><span class="tag">${b._grupoLabel}</span>${b.tipo ? html`<span>${b.tipo}</span>` : ''}${b.status_verificacao ? html`<span>· ${b.status_verificacao}</span>` : ''}${b.onde_aparece.length ? html`<span>· em ${b.onde_aparece.join(', ')}</span>` : ''}</p>
    </div>`) : html`<p class="empty">Nenhuma referência com esses filtros.</p>`);
  };
  byId('biblio-search').addEventListener('input', debounce(renderBib));
  byId('biblio-tema').addEventListener('change', renderBib);
  byId('biblio-tipo').addEventListener('change', renderBib);
  renderBib();

  // materiais
  byId('materiais-nota').textContent = a.materiais.nota;
  setHTML(byId('materiais-table'), html`<thead><tr><th scope="col">Sistema</th><th scope="col">Faixa de vão (m)</th><th scope="col">Onde vence</th><th scope="col">Limitações</th><th scope="col">Durabilidade e manutenção</th></tr></thead><tbody>
    ${a.materiais.sistemas.map((s) => html`<tr><th scope="row">${s.sistema}<br><span class="tag">${s.material}</span></th><td class="mono">${s.faixa_vao_indicativa_m}${s.base_da_faixa ? html`<br><span class="small muted">${s.base_da_faixa}</span>` : ''}</td><td>${s.onde_vence}</td><td>${s.limitacoes}</td><td>${s.durabilidade_manutencao}</td></tr>`)}
  </tbody>`);
  setHTML(byId('materiais-sintese'), a.materiais.sintese.map((s) => html`<li>${typeof s === 'string' ? s : JSON.stringify(s)}</li>`));
}

function renderDocentes() {
  const a = acad.data;
  const q = byId('docentes-search').value, rel = byId('docentes-relevancia').value;
  const list = a.professores.filter((p) => (!acad.grupo || p._grupo === acad.grupo) && (!rel || p.relevancia_pontes === rel) && (!q.trim() || matchQuery(p._search, q)))
    .sort((x, y) => (y._highlight - x._highlight) || (y._ponteCodes.length - x._ponteCodes.length) || x.nome.localeCompare(y.nome, 'pt-BR'));
  byId('docentes-count').textContent = `${fmtInt(list.length)} de ${fmtInt(a.professores.length)}`;
  setHTML(byId('docentes-list'), list.length ? list.map((p) => html`<article class="card docente${p._highlight ? ' is-highlight' : ''}" id="docente-${slugify(p.nome)}">
    <h3>${p.nome}</h3>
    <p>${p.cargo_registrado || ''}${p.status ? ` · ${p.status}` : ''} <span class="rel-badge rel-badge--${p._rel}">${p.relevancia_pontes}</span></p>
    ${p.disciplinas.length ? html`<div class="disc">${p.disciplinas.map((d) => html`<span class="disc-code${PONTE_CODES.includes(d.codigo) ? ' disc-code--ponte' : ''}" title="${d.nome}${d.papel ? ` — ${d.papel}` : ''}">${d.codigo}</span>`)}</div>` : ''}
    ${p.ligacao_com_pontes ? html`<p>${truncate(p.ligacao_com_pontes, 260)}</p>` : ''}
    ${p.linhas_pesquisa_registradas.length ? html`<p class="small muted">Linhas: ${p.linhas_pesquisa_registradas.join('; ')}</p>` : ''}
    ${(p.formacao.length || p.obras_referencia.length || p.fontes.length) ? html`<details class="more"><summary>Formação, obras e fontes</summary>
      ${p.formacao.length ? html`<ul class="tick-list small">${p.formacao.map((f) => html`<li>${f}</li>`)}</ul>` : ''}
      ${p.obras_referencia.length ? html`<p class="small"><strong>Obras de referência:</strong> ${p.obras_referencia.map((o) => (typeof o === 'string' ? o : (o.titulo || o.referencia || JSON.stringify(o)))).join(' · ')}</p>` : ''}
      ${p.fontes.length ? html`<p class="small muted">${p.fontes.map((f, k) => html`${k ? ' · ' : ''}${extLink(f, hostOf(f))}`)}</p>` : ''}
    </details>` : ''}
  </article>`) : html`<p class="empty">Nenhum docente com esses filtros.</p>`);
}

/* ================================================================== COLAPSOS */
const col = { data: null, regiao: '' };

async function initColapsos() {
  const c = await loadColapsos();
  col.data = c;
  // causas
  const withPct = c.causas.filter((x) => Number.isFinite(x.percentual));
  const estudos = uniqSorted(withPct.map((x) => x.estudo));
  const cl = withPct.map((x) => wrapLabel(x.causa, 34)), cv = withPct.map((x) => x.percentual);
  const pct = (v) => `${fmtNum(v, 0)}%`;
  const cc = byId('chart-causas');
  cc.setAttribute('aria-label', ariaSummary('Causas de falha, % de cada estudo', withPct.map((x) => `${x.causa} (${x.estudo})`), cv, pct));
  makeChart(cc, (t) => {
    const colors = withPct.map((x) => t.series[estudos.indexOf(x.estudo) % t.series.length]);
    const opts = ptOptions(t, { horizontal: true, tickFormat: pct, xTitle: '% do estudo' });
    opts.scales.x.max = 100;
    opts.scales.y.ticks.font = { family: t.font, size: 10.5 };
    opts.plugins.tooltip.callbacks = { title: (items) => withPct[items[0].dataIndex].causa, label: (item) => `${withPct[item.dataIndex].estudo}: ${pct(item.raw)}` };
    return { type: 'bar', data: { labels: cl, datasets: [{ label: '% do estudo', data: cv, ...barStyle(t.series[0], true), backgroundColor: colors, hoverBackgroundColor: colors }] }, options: opts };
  });
  setHTML(byId('table-causas'), html`<div class="table-wrap"><table class="mini-table"><thead><tr><th>Estudo</th><th>Causa</th><th class="num">%</th><th>Observação</th></tr></thead><tbody>${c.causas.map((x) => html`<tr><td>${x.estudo}</td><td>${x.causa}</td><td class="num">${Number.isFinite(x.percentual) ? pct(x.percentual) : '—'}</td><td class="small">${x.observacao || ''}</td></tr>`)}</tbody></table></div>`);
  // RS
  for (const panel of ['a', 'b']) {
    const s = c.rs[panel];
    const labels = s.map((x) => wrapLabel(x.label, 14)), vals = s.map((x) => x.value);
    const canvas = byId(`chart-rs-${panel}`);
    canvas.setAttribute('aria-label', ariaSummary(panel === 'a' ? 'RS, malha estadual e federal' : 'RS, carteira municipal e mista', s.map((x) => `${x.label} (${x.sub})`), vals));
    makeChart(canvas, (t) => {
      const opts = ptOptions(t, { horizontal: true, tickFormat: fmtInt });
      opts.plugins.tooltip.callbacks = { title: (items) => s[items[0].dataIndex].label, label: (item) => `${s[item.dataIndex].sub}: ${fmtInt(item.raw)}` };
      return { type: 'bar', data: { labels, datasets: [{ label: 'Contagem', data: vals, ...barStyle(panel === 'a' ? t.danger : t.series[3], true) }] }, options: opts };
    });
  }
  const allRs = [...c.rs.a, ...c.rs.b];
  setHTML(byId('table-rs'), html`<div class="table-wrap"><table class="mini-table"><thead><tr><th>Base</th><th>O que conta</th><th class="num">Contagem</th><th>Fonte</th></tr></thead><tbody>${allRs.map((x) => html`<tr><td>${x.label}</td><td>${x.sub}</td><td class="num">${fmtInt(x.value)}</td><td class="small">${x.rec.url ? extLink(x.rec.url, x.rec.fonte || hostOf(x.rec.url)) : x.rec.fonte}</td></tr>`)}</tbody></table></div>`);
  // regiões
  fillSelect(byId('regioes-regiao'), uniqSorted(c.regioes.map((r) => r.regiao)).map((r) => [r, r]));
  fillSelect(byId('regioes-jurisdicao'), uniqSorted(c.regioes.map((r) => r.jurisdicao)).map((r) => [r, r]));
  const renderReg = () => {
    const q = byId('regioes-search').value, rg = byId('regioes-regiao').value, j = byId('regioes-jurisdicao').value;
    const list = c.regioes.filter((r) => (!rg || r.regiao === rg) && (!j || r.jurisdicao === j) && (!q.trim() || matchQuery(r._search, q)));
    byId('regioes-count').textContent = `${fmtInt(list.length)} de ${fmtInt(c.regioes.length)}`;
    setHTML(byId('regioes-list'), list.length ? list.map((r) => html`<article class="regiao">
      <p class="regiao-where">${r.uf || '—'}<small>${r.regiao} · ${r.ano ?? '—'}</small></p>
      <div><p class="regiao-ind">${r.indicador}</p><p class="regiao-val">${r.valor}</p><p class="small muted">${r.evento} <span class="jur-badge">${r.jurisdicao}</span></p></div>
      <div><p class="regiao-conta">${r.o_que_conta}</p><p class="regiao-fonte">${r.url ? extLink(r.url, r.fonte || hostOf(r.url)) : r.fonte}</p></div>
    </article>`) : html`<p class="empty">Nenhum indicador com esses filtros.</p>`);
  };
  byId('regioes-search').addEventListener('input', debounce(renderReg));
  byId('regioes-regiao').addEventListener('change', renderReg);
  byId('regioes-jurisdicao').addEventListener('change', renderReg);
  renderReg();
  // casos
  const rc = {};
  c.casos.forEach((x) => { rc[x.regiao] = (rc[x.regiao] || 0) + 1; });
  renderChips(byId('casos-regiao'), [{ value: '', label: 'Todas', count: c.casos.length }, ...Object.keys(rc).sort().map((r) => ({ value: r, label: r, count: rc[r] }))], '', (v) => { col.regiao = v; renderCasos(); });
  renderCasos();
}

function renderCasos() {
  const list = col.data.casos.map((x, i) => ({ ...x, _i: i })).filter((x) => !col.regiao || x.regiao === col.regiao);
  setHTML(byId('casos-list'), list.map((x) => html`<article class="card caso" id="caso-${x._i}">
    <p class="caso-top"><span class="mono">${fmtDate(x.data)}</span><span>· ${x.uf.join('/')}</span><span class="jur-badge">${x.jurisdicao}</span></p>
    <h3>${x.nome}</h3>
    <dl><div><dt>Dano</dt><dd class="text-danger">${x.tipo_dano}</dd></div><div><dt>Vítimas</dt><dd>${x.vitimas}</dd></div><div><dt>Causa apurada</dt><dd>${x.causa_apurada}</dd></div></dl>
    <p class="src">${x.url ? extLink(x.url, x.fonte || hostOf(x.url)) : x.fonte}</p>
  </article>`));
}

/* ================================================================== BUSCA GLOBAL */
const search = { index: null, building: null, results: [], active: -1 };

function buildSearchIndex() {
  if (search.building) return search.building;
  search.building = (async () => {
    const [b, pl, ac, fo, pn, co] = await Promise.allSettled([loadBridges(), loadPlayers(), loadAcademia(), loadFontes(), loadPncp(), loadColapsos()]);
    const idx = [];
    const ok = (r) => (r.status === 'fulfilled' ? r.value : null);
    (ok(b)?.items || []).forEach((x) => idx.push({ group: 'Pontes da rota', title: x.nome, meta: `${x.rodovia} · ${x.municipio}`, s: x._search, go: () => goBridge(x.id) }));
    (ok(pl) || []).forEach((x) => idx.push({ group: 'Empresas', title: x.nome, meta: `${PLAYER_CATS[x.categoria] || x.categoria} · ${x.sede_uf}`, s: x._search, go: () => goFilter('mercado', 'players-search', x.nome, `player-${slugify(x.nome)}`) }));
    (ok(ac)?.professores || []).forEach((x) => idx.push({ group: 'Docentes', title: x.nome, meta: `${x.cargo_registrado || ''} · ${x.relevancia_pontes}`, s: x._search, go: () => goFilter('academia', 'docentes-search', x.nome, `docente-${slugify(x.nome)}`) }));
    (ok(fo) || []).forEach((x) => idx.push({ group: 'Fontes oficiais', title: x.sistema, meta: `${x.orgao} · ${x._grupo}`, s: x._search, go: () => goFilter('inventario', 'fontes-search', x.id, `fonte-${x.id}`) }));
    (ok(pn)?.registros || []).forEach((x) => idx.push({ group: 'Contratos e editais PNCP', title: truncate(x.objeto || x.titulo, 90), meta: `${x.orgao_nome} · ${x.uf} · ${fmtBRLCompact(x._valor)}`, s: x._search, go: () => goFilter('inventario', 'pncp-search', x.numero_controle_pncp, null, 'pncp-list') }));
    (ok(co)?.casos || []).forEach((x, i) => idx.push({ group: 'Colapsos', title: x.nome, meta: `${fmtDate(x.data)} · ${x.uf.join('/')}`, s: normText([x.nome, x.causa_apurada, x.tipo_dano, x.regiao].join(' ')), go: () => goCaso(i) }));
    search.index = idx;
    return idx;
  })();
  return search.building;
}

async function goBridge(id) {
  await activateTab('mapa');
  if (mapState.mode !== 'curated' && mapState.curated) showCurated({ fit: false });
  selectItem(id);
}

async function goFilter(tab, inputId, value, targetId, fallbackId) {
  await activateTab(tab);
  const input = byId(inputId);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  setTimeout(() => {
    const el = (targetId && byId(targetId)) || (fallbackId && byId(fallbackId)) || input;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 260);
}

async function goCaso(i) {
  await activateTab('colapsos');
  if (col.regiao) { col.regiao = ''; qsa('#casos-regiao .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.value === ''))); renderCasos(); }
  const el = byId(`caso-${i}`);
  if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); }
}

function closeSearch() {
  byId('global-search-results').hidden = true;
  byId('global-search').setAttribute('aria-expanded', 'false');
  byId('global-search').removeAttribute('aria-activedescendant');
  search.active = -1;
}

function renderSearch() {
  const q = byId('global-search').value;
  const box = byId('global-search-results');
  if (!q.trim()) { closeSearch(); return; }
  if (!search.index) {
    setHTML(box, html`<p class="sr-empty">Carregando índice…</p>`);
    box.hidden = false;
    buildSearchIndex().then(renderSearch);
    return;
  }
  const groups = new Map();
  for (const it of search.index) {
    if (!matchQuery(it.s + ' ' + normText(it.title), q)) continue;
    if (!groups.has(it.group)) groups.set(it.group, []);
    const g = groups.get(it.group);
    if (g.length < 6) g.push(it);
  }
  search.results = Array.from(groups.values()).flat();
  search.active = -1;
  let k = 0;
  setHTML(box, search.results.length ? Array.from(groups.entries()).map(([g, items]) => html`<div class="sr-group" role="group" aria-label="${g}"><p class="sr-group-title">${g}</p>${items.map((it) => html`<button type="button" class="sr-item" role="option" id="sr-${k}" data-i="${k++}" aria-selected="false"><span class="sr-item-title">${it.title}</span><span class="sr-item-meta">${it.meta}</span></button>`)}</div>`) : html`<p class="sr-empty">Nada encontrado para “${q}”.</p>`);
  box.hidden = false;
  byId('global-search').setAttribute('aria-expanded', 'true');
}

function setActiveResult(i) {
  const items = qsa('#global-search-results .sr-item');
  if (!items.length) return;
  search.active = (i + items.length) % items.length;
  items.forEach((el, j) => { el.classList.toggle('is-active', j === search.active); el.setAttribute('aria-selected', String(j === search.active)); });
  items[search.active].scrollIntoView({ block: 'nearest' });
  byId('global-search').setAttribute('aria-activedescendant', items[search.active].id);
}

function pickResult(i) {
  const it = search.results[i];
  if (!it) return;
  closeSearch();
  byId('global-search').blur();
  it.go();
}

function initSearch() {
  const input = byId('global-search');
  input.addEventListener('focus', () => { buildSearchIndex(); });
  input.addEventListener('input', debounce(renderSearch, 120));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (byId('global-search-results').hidden) renderSearch(); setActiveResult(search.active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveResult(search.active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); pickResult(search.active >= 0 ? search.active : 0); }
    else if (e.key === 'Escape') { if (input.value) input.value = ''; closeSearch(); }
  });
  byId('global-search-results').addEventListener('mousedown', (e) => e.preventDefault());
  byId('global-search-results').addEventListener('click', (e) => {
    const b = e.target.closest('.sr-item');
    if (b) pickResult(Number(b.dataset.i));
  });
  input.addEventListener('blur', () => setTimeout(closeSearch, 120));
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    input.focus();
    input.select();
  });
}

/* ================================================================== LEITOR DE MARKDOWN (pesquisas, dossiê, modelos) */
const DOCS = [
  ['./DOSSIE-OPENBRIDGES.md', 'Dossiê OpenBridges'],
  ['./INVENTARIO-OAE-BRASIL.md', 'Inventário de OAEs do Brasil'],
  ['./research/01-bases-dnit-juridico-tcu-crea.md', '01 · Bases DNIT, jurídico, TCU e CREA'],
  ['./research/02-mercado-players-carreira-colapsos.md', '02 · Mercado, players, carreira e colapsos'],
  ['./research/03-rota-sc-bauru-reconstituicao-tiete-fobia.md', '03 · Rota, reconstituição, Tietê e fobia'],
  ['./research/04-academia-set-eesc-poli-unicamp.md', '04 · Academia: SET, Poli e Unicamp'],
  ['./research/05-negocio-arquitetura-consolidado.md', '05 · Negócio e arquitetura'],
  ['./data/SCHEMA.md', 'Esquema dos dados (SCHEMA.md)'],
];

function ensureReader() {
  let dlg = byId('md-reader');
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'md-reader';
  dlg.className = 'md-reader card';
  dlg.setAttribute('aria-labelledby', 'md-reader-title');
  dlg.innerHTML = String(html`<div class="md-reader-head"><p class="eyebrow" id="md-reader-path"></p><h2 id="md-reader-title">Documento</h2>
    <div class="btn-row"><a class="btn btn--ghost btn--sm" id="md-reader-raw" href="#" target="_blank" rel="noopener">${icon('doc')}Arquivo .md</a><button type="button" class="btn btn--secondary btn--sm" id="md-reader-close">${icon('x')}Fechar</button></div></div>
    <div class="md md-reader-body" id="md-reader-body" tabindex="0"></div>`);
  document.body.appendChild(dlg);
  byId('md-reader-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  return dlg;
}

async function openDoc(path, title) {
  const dlg = ensureReader();
  byId('md-reader-path').textContent = path.replace(/^\.\//, '');
  byId('md-reader-title').textContent = title || path.split('/').pop();
  byId('md-reader-raw').href = path;
  setHTML(byId('md-reader-body'), html`<p class="muted">Carregando…</p>`);
  if (!dlg.open) { if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); }
  try {
    const md = await getText(path);
    const h1 = md.match(/^#\s+(.+)$/m);
    if (!title && h1) byId('md-reader-title').textContent = h1[1].trim();
    const body = byId('md-reader-body');
    body.innerHTML = renderMarkdown(md, { headingShift: 1 });
    // links relativos do documento (./x.md, ../data/…) passam a valer a partir da raiz do portal
    const docUrl = new URL(path, location.href);
    const root = new URL('./', location.href).pathname;
    qsa('a[href^="./"], a[href^="../"]', body).forEach((a) => {
      const u = new URL(a.getAttribute('href'), docUrl);
      if (u.origin === location.origin && u.pathname.startsWith(root)) a.setAttribute('href', './' + u.pathname.slice(root.length) + u.hash);
    });
    byId('md-reader-body').scrollTop = 0;
  } catch (err) {
    setHTML(byId('md-reader-body'), html`<p class="empty">Não foi possível abrir ${path}: ${err.message}</p>`);
  }
}

function initReader() {
  const grid = qs('#site-footer .footer-grid');
  if (grid) {
    const col0 = document.createElement('div');
    col0.innerHTML = String(html`<p class="footer-title">Ler a pesquisa no portal</p><ul class="dl-list">${DOCS.map(([p, t]) => html`<li><a href="${p}" data-md-reader>${t}</a></li>`)}</ul>`);
    grid.appendChild(col0);
  }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!/^\.\/[^?#]+\.md$/i.test(href) || a.hasAttribute('download')) return;
    e.preventDefault();
    const doc = DOCS.find(([p]) => p === href);
    openDoc(href, doc ? doc[1] : '');
  });
}

/* ================================================================== ações globais */
function initGlobalActions() {
  document.addEventListener('click', async (e) => {
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const src = qs(cp.dataset.copy);
      const ok = src ? await copyText(src.textContent.trim()) : false;
      toast(ok ? 'Query copiada.' : 'Não foi possível copiar.', { type: ok ? 'info' : 'error' });
      return;
    }
    const ct = e.target.closest('[data-copy-text]');
    if (ct) {
      const ok = await copyText(ct.dataset.copyText);
      toast(ok ? 'Coordenadas copiadas.' : 'Não foi possível copiar.', { type: ok ? 'info' : 'error' });
      return;
    }
    const lb = e.target.closest('[data-lai-bridge]');
    if (lb) { e.preventDefault(); openLaiByBridgeId(lb.dataset.laiBridge); }
  });
  byId('brand').addEventListener('click', (e) => {
    e.preventDefault();
    activateTab('mapa');
  });
}

/* ================================================================== partida */
tabInits.mapa = initMapTab;
tabInits.inventario = initInventario;
tabInits.mercado = initMercado;
tabInits.academia = initAcademia;
tabInits.colapsos = initColapsos;

function whenLeaflet() {
  if (window.L) return Promise.resolve();
  return new Promise((resolve) => {
    const s = qs('script[src*="leaflet"]');
    if (document.readyState === 'complete' || !s) { resolve(); return; }
    s.addEventListener('load', () => resolve(), { once: true });
    s.addEventListener('error', () => resolve(), { once: true });
    window.addEventListener('load', () => resolve(), { once: true });
  });
}

async function boot() {
  setStatus('loading', 'Carregando dados…');
  await safe('tema', initTheme);
  await safe('abas', initTabs);
  await safe('ações globais', initGlobalActions);
  await safe('busca', initSearch);
  await safe('leitor de markdown', initReader);
  await whenLeaflet();
  await routeHash();
  setStatus('ok', byId('status-text').textContent === 'Carregando dados…' ? 'Dados abertos de 01/12/2026' : byId('status-text').textContent);
  window.__obReady = true;
  document.documentElement.dataset.obReady = '1';
}

boot();
