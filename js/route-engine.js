// OpenBridges — motor do widget "Pontes na Minha Rota": Nominatim → OSRM → Overpass → cruzamento.
// Rede via fetch; processamento delegado a geo.js (sem DOM).
import {
  cumulativeDistances, chunkByDistance, simplifyDP, buildRouteIndex,
  filterOnRouteWays, clusterBridgeWays, buildPointGrid, matchClustersToPoints,
} from './geo.js';

export const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
export const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving/';
export const OVERPASS_ENDPOINTS = [
  { url: 'https://overpass-api.de/api/interpreter', label: 'overpass-api.de' },
  { url: 'https://overpass.kumi.systems/api/interpreter', label: 'overpass.kumi.systems' },
  { url: 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', label: 'maps.mail.ru' },
];

const placeKey = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').trim();

/** Coordenadas fixas dos percursos prontos (São Carlos = EESC-USP, como na pesquisa 03). */
export const PRESET_PLACES = new Map([
  ['sao carlos, sp', { lat: -22.0074, lon: -47.8965, label: 'São Carlos, SP (EESC-USP)' }],
  ['bauru, sp', { lat: -22.3145, lon: -49.0587, label: 'Bauru, SP' }],
  ['sao paulo, sp', { lat: -23.5506507, lon: -46.6333824, label: 'São Paulo, SP' }],
  ['marilia, sp', { lat: -22.2172002, lon: -49.9500061, label: 'Marília, SP' }],
  ['porto alegre, rs', { lat: -30.0324999, lon: -51.2303767, label: 'Porto Alegre, RS' }],
  ['lajeado, rs', { lat: -29.4671522, lon: -51.9624046, label: 'Lajeado, RS' }],
]);

export class NetError extends Error {
  constructor(kind, message, status = 0) {
    super(message);
    this.name = 'NetError';
    this.kind = kind; // timeout | rate | busy | http | network | notfound | noroute | aborted
    this.status = status;
  }
}

const sleep = (ms, signal) => new Promise((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  if (signal) signal.addEventListener('abort', () => { clearTimeout(t); reject(new NetError('aborted', 'Cancelado')); }, { once: true });
});

async function fetchWithTimeout(url, { timeoutMs = 20000, signal, ...init } = {}) {
  const ctrl = new AbortController();
  let timedOut = false;
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, timeoutMs);
  const onAbort = () => ctrl.abort();
  if (signal) {
    if (signal.aborted) ctrl.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch (err) {
    if (timedOut) throw new NetError('timeout', 'O servidor demorou demais para responder.');
    if (signal && signal.aborted) throw new NetError('aborted', 'Cancelado');
    throw new NetError('network', 'Falha de rede ou bloqueio do navegador ao acessar o serviço.');
  } finally {
    clearTimeout(t);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}

/* ------------------------------------------------------------------ 1. geocodificação */
export function parseLatLon(q) {
  const m = String(q || '').trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]), lon = Number(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat, lon };
}

const GEO_CACHE_KEY = 'ob-geocode-v1';
function cacheRead() {
  try { return typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem(GEO_CACHE_KEY) || '{}') : {}; } catch { return {}; }
}
function cacheWrite(obj) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(obj)); } catch { /* ignora */ }
}

let lastNominatimAt = 0;

/** Resolve um texto em coordenadas. Preset e "lat, lon" não usam a rede; Nominatim respeita 1 req/s. */
export async function geocode(query, { signal } = {}) {
  const q = String(query || '').trim();
  if (!q) throw new NetError('notfound', 'Informe origem e destino.');
  const key = placeKey(q);
  if (PRESET_PLACES.has(key)) return { ...PRESET_PLACES.get(key), source: 'preset' };
  const ll = parseLatLon(q);
  if (ll) return { ...ll, label: `${ll.lat.toFixed(5)}, ${ll.lon.toFixed(5)}`, source: 'coords' };
  const cache = cacheRead();
  if (cache[key]) return { ...cache[key], source: 'cache' };

  const wait = lastNominatimAt + 1100 - Date.now();
  if (wait > 0) await sleep(wait, signal);
  lastNominatimAt = Date.now();
  const url = `${NOMINATIM_URL}?format=json&countrycodes=br&limit=1&accept-language=pt-BR&q=${encodeURIComponent(q)}`;
  const res = await fetchWithTimeout(url, { timeoutMs: 15000, signal, headers: { Accept: 'application/json' } });
  if (res.status === 429) throw new NetError('rate', 'O Nominatim limitou as consultas (HTTP 429). Aguarde alguns segundos.', 429);
  if (!res.ok) throw new NetError('http', `O Nominatim respondeu HTTP ${res.status}.`, res.status);
  let arr;
  try { arr = await res.json(); } catch { throw new NetError('http', 'Resposta inválida do Nominatim.'); }
  if (!Array.isArray(arr) || !arr.length) throw new NetError('notfound', `Não encontrei “${q}” no Brasil. Tente “Cidade, UF” ou “lat, lon”.`);
  const hit = { lat: Number(arr[0].lat), lon: Number(arr[0].lon), label: String(arr[0].display_name || q) };
  if (!Number.isFinite(hit.lat) || !Number.isFinite(hit.lon)) throw new NetError('notfound', `Coordenadas inválidas para “${q}”.`);
  cache[key] = hit;
  cacheWrite(cache);
  return { ...hit, source: 'nominatim' };
}

/* ------------------------------------------------------------------ 2. rota OSRM */
export async function osrmRoute(a, b, { signal } = {}) {
  const url = `${OSRM_URL}${a.lon.toFixed(6)},${a.lat.toFixed(6)};${b.lon.toFixed(6)},${b.lat.toFixed(6)}?overview=full&geometries=geojson&alternatives=false&steps=false`;
  const res = await fetchWithTimeout(url, { timeoutMs: 25000, signal });
  if (res.status === 429) throw new NetError('rate', 'O OSRM público limitou as consultas (HTTP 429).', 429);
  let data;
  try { data = await res.json(); } catch { throw new NetError('http', `O OSRM respondeu HTTP ${res.status}.`, res.status); }
  if (!res.ok || data.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes.length) {
    throw new NetError('noroute', data && data.message ? `OSRM: ${data.message}` : 'O OSRM não encontrou rota de carro entre os pontos.', res.status);
  }
  const r = data.routes[0];
  const coords = (r.geometry && r.geometry.coordinates) || [];
  if (coords.length < 2) throw new NetError('noroute', 'Rota sem geometria.');
  return { coords, distanceKm: r.distance / 1000, durationMin: r.duration / 60 };
}

/* ------------------------------------------------------------------ 3. Overpass */
const BRIDGE_FILTER = '["bridge"~"^(yes|viaduct|movable|cantilever|arch|covered|trestle)$"]["highway"]["highway"!~"^(footway|path|cycleway|pedestrian|steps|bridleway|track|corridor|proposed|construction|platform|service|elevator|busway|raceway)$"]';

/**
 * Fatia a rota em trechos compactos (~10 km), simplifica cada um e monta consultas
 * `way[bridge][highway](around:R, polilinha)`. Rotas longas viram vários lotes.
 */
export function buildOverpassBatches(coords, { chunkM = 10000, radiusM = 45, tolM = 12, perQuery = 24, timeoutS = 90 } = {}) {
  const cum = cumulativeDistances(coords);
  const chunks = chunkByDistance(coords, cum, chunkM).map((c) => simplifyDP(c, tolM));
  const lines = chunks.map((c) => `  way${BRIDGE_FILTER}(around:${radiusM},${c.map(([lon, lat]) => `${lat.toFixed(6)},${lon.toFixed(6)}`).join(',')});`);
  const batches = [];
  for (let i = 0; i < lines.length; i += perQuery) {
    batches.push(`[out:json][timeout:${timeoutS}];\n(\n${lines.slice(i, i + perQuery).join('\n')}\n);\nout body geom qt;`);
  }
  return { batches, chunks: chunks.length, points: chunks.reduce((s, c) => s + c.length, 0), lengthKm: (cum[cum.length - 1] || 0) / 1000 };
}

export async function overpassFetch(ql, endpointUrl, { signal, timeoutMs = 80000 } = {}) {
  const res = await fetchWithTimeout(endpointUrl, {
    method: 'POST',
    timeoutMs,
    signal,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
    body: 'data=' + encodeURIComponent(ql),
  });
  if (res.status === 429) throw new NetError('rate', 'O Overpass limitou as consultas deste IP (HTTP 429).', 429);
  if (res.status === 504 || res.status === 503 || res.status === 502) throw new NetError('busy', `O servidor Overpass está sobrecarregado (HTTP ${res.status}).`, res.status);
  if (!res.ok) throw new NetError('http', `O Overpass respondeu HTTP ${res.status}.`, res.status);
  let data;
  try { data = await res.json(); } catch { throw new NetError('busy', 'O Overpass devolveu uma resposta incompleta (provável timeout do servidor).'); }
  if (data && typeof data.remark === 'string' && /runtime error|timed out|out of memory|too busy/i.test(data.remark)) {
    throw new NetError('busy', `O Overpass interrompeu a consulta: ${data.remark.slice(0, 140)}`);
  }
  return Array.isArray(data.elements) ? data.elements : [];
}

/** Executa os lotes em sequência no endpoint escolhido; devolve ways únicos. */
export async function fetchBridgeWays(batches, endpointUrl, { signal, onBatch } = {}) {
  const byId = new Map();
  for (let i = 0; i < batches.length; i++) {
    if (onBatch) onBatch(i + 1, batches.length);
    const els = await overpassFetch(batches[i], endpointUrl, { signal });
    for (const e of els) if (e && e.type === 'way' && !byId.has(e.id)) byId.set(e.id, e);
    if (i < batches.length - 1) await sleep(800, signal);
  }
  return Array.from(byId.values());
}

/* ------------------------------------------------------------------ 4. processamento e cruzamento */
export function bridgeTipo(cluster) {
  const t = cluster.tags || {};
  if (t.bridge === 'viaduct' || /viaduto/i.test(cluster.name || '')) return 'Viaduto';
  if (/pontilh/i.test(cluster.name || '')) return 'Pontilhão';
  return 'Ponte';
}

/**
 * ways (Overpass) + rota → OAEs agrupadas, com km na rota e cruzamento (≤ 120 m)
 * com a base curada OpenBridges e com o DNIT VGeo (se o grid for passado).
 */
export function processBridges(ways, routeCoords, { curated = [], vgeoGrid = null, maxMatchM = 120 } = {}) {
  const idx = buildRouteIndex(routeCoords);
  const { kept, rejected } = filterOnRouteWays(ways, idx);
  const clusters = clusterBridgeWays(kept);
  const curatedGrid = buildPointGrid(curated.filter((b) => Number.isFinite(b.lat) && Number.isFinite(b.lon)), 0.02);
  const cm = matchClustersToPoints(clusters, curatedGrid, maxMatchM);
  const dm = vgeoGrid ? matchClustersToPoints(clusters, vgeoGrid, maxMatchM) : new Map();
  const items = clusters.map((cl, i) => ({
    ...cl,
    tipo: bridgeTipo(cl),
    curated: cm.has(i) ? cm.get(i).item : null,
    curatedDistM: cm.has(i) ? cm.get(i).distM : null,
    dnit: dm.has(i) ? dm.get(i).item : null,
    dnitDistM: dm.has(i) ? dm.get(i).distM : null,
  }));
  return {
    items,
    routeKm: idx.totalM / 1000,
    stats: {
      ways: ways.length,
      onRoute: kept.length,
      rejected,
      oaes: items.length,
      curated: items.filter((x) => x.curated).length,
      dnit: items.filter((x) => x.dnit).length,
      osmOnly: items.filter((x) => !x.curated && !x.dnit).length,
    },
  };
}
