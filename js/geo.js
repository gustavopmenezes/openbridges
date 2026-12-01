// OpenBridges — geometria e processamento de pontes (sem DOM; testável no Node)
// Porta do filtro de scripts/fetch_route_bridges.py para o navegador.

export const EARTH_R = 6371008.8;
const DEG = Math.PI / 180;
const M_PER_DEG_LAT = 111320;

export function haversineM(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * DEG;
  const dLon = (lon2 - lon1) * DEG;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function bearingDeg(lat1, lon1, lat2, lon2) {
  const y = Math.sin((lon2 - lon1) * DEG) * Math.cos(lat2 * DEG);
  const x = Math.cos(lat1 * DEG) * Math.sin(lat2 * DEG) - Math.sin(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.cos((lon2 - lon1) * DEG);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

/** Diferença angular sem sentido (0–90°): uma via e a rota alinhadas em qualquer direção. */
export function angleDiffUndirected(b1, b2) {
  const d = Math.abs(b1 - b2) % 180;
  return Math.min(d, 180 - d);
}

/** coords: [[lon, lat], ...] → distâncias acumuladas em metros. */
export function cumulativeDistances(coords) {
  const cum = new Float64Array(coords.length);
  for (let i = 1; i < coords.length; i++) {
    cum[i] = cum[i - 1] + haversineM(coords[i - 1][1], coords[i - 1][0], coords[i][1], coords[i][0]);
  }
  return cum;
}

export function polylineLengthM(latlon) {
  let s = 0;
  for (let i = 1; i < latlon.length; i++) s += haversineM(latlon[i - 1][0], latlon[i - 1][1], latlon[i][0], latlon[i][1]);
  return s;
}

/* ------------------------------------------------------------------ índice espacial da rota */
const cellKey = (a, b) => a * 100003 + b;

/**
 * Índice de segmentos da rota em grade (cellDeg ~ 1,1 km) para projetar pontos rapidamente.
 * coords: [[lon, lat], ...]
 */
export function buildRouteIndex(coords, cellDeg = 0.01) {
  const cum = cumulativeDistances(coords);
  const cells = new Map();
  for (let i = 0; i < coords.length - 1; i++) {
    const [lonA, latA] = coords[i];
    const [lonB, latB] = coords[i + 1];
    const r0 = Math.floor(Math.min(latA, latB) / cellDeg);
    const r1 = Math.floor(Math.max(latA, latB) / cellDeg);
    const c0 = Math.floor(Math.min(lonA, lonB) / cellDeg);
    const c1 = Math.floor(Math.max(lonA, lonB) / cellDeg);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const k = cellKey(r, c);
        let arr = cells.get(k);
        if (!arr) { arr = []; cells.set(k, arr); }
        arr.push(i);
      }
    }
  }
  return { coords, cum, cells, cellDeg, totalM: cum[cum.length - 1] || 0 };
}

function projectOnSegment(idx, i, lat, lon) {
  const [lonA, latA] = idx.coords[i];
  const [lonB, latB] = idx.coords[i + 1];
  const kx = Math.cos(lat * DEG) * M_PER_DEG_LAT;
  const ky = M_PER_DEG_LAT;
  const ax = (lonA - lon) * kx, ay = (latA - lat) * ky;
  const bx = (lonB - lon) * kx, by = (latB - lat) * ky;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? -(ax * dx + ay * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const px = ax + t * dx, py = ay + t * dy;
  const segLen = idx.cum[i + 1] - idx.cum[i];
  return { distM: Math.hypot(px, py), alongM: idx.cum[i] + t * segLen, seg: i };
}

/**
 * Projeta (lat, lon) na rota. Busca nas células vizinhas até searchM; se nada for encontrado,
 * devolve distM = Infinity. Com fullScan=true varre todos os segmentos (testes).
 */
export function projectToRoute(idx, lat, lon, { searchM = 250, fullScan = false } = {}) {
  let best = { distM: Infinity, alongM: NaN, seg: -1, bearing: NaN };
  const consider = (i) => {
    const p = projectOnSegment(idx, i, lat, lon);
    if (p.distM < best.distM) best = p;
  };
  if (fullScan) {
    for (let i = 0; i < idx.coords.length - 1; i++) consider(i);
  } else {
    const dLat = searchM / M_PER_DEG_LAT;
    const dLon = searchM / (M_PER_DEG_LAT * Math.max(0.2, Math.cos(lat * DEG)));
    const r0 = Math.floor((lat - dLat) / idx.cellDeg), r1 = Math.floor((lat + dLat) / idx.cellDeg);
    const c0 = Math.floor((lon - dLon) / idx.cellDeg), c1 = Math.floor((lon + dLon) / idx.cellDeg);
    const seen = new Set();
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const arr = idx.cells.get(cellKey(r, c));
        if (!arr) continue;
        for (const i of arr) {
          if (seen.has(i)) continue;
          seen.add(i);
          consider(i);
        }
      }
    }
  }
  if (best.seg >= 0) {
    const [lonA, latA] = idx.coords[best.seg];
    const [lonB, latB] = idx.coords[best.seg + 1];
    best.bearing = bearingDeg(latA, lonA, latB, lonB);
  }
  return best;
}

/* ------------------------------------------------------------------ simplificação e fatias */
/** Douglas–Peucker em metros (projeção local). coords: [[lon, lat], ...] */
export function simplifyDP(coords, tolM = 15) {
  if (coords.length <= 2) return coords.slice();
  const lat0 = coords[0][1];
  const kx = Math.cos(lat0 * DEG) * M_PER_DEG_LAT, ky = M_PER_DEG_LAT;
  const pts = coords.map(([lon, lat]) => [lon * kx, lat * ky]);
  const keep = new Uint8Array(coords.length);
  keep[0] = keep[coords.length - 1] = 1;
  const stack = [[0, coords.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [x1, y1] = pts[s], [x2, y2] = pts[e];
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1e-9;
    let maxD = -1, maxI = -1;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > maxD) { maxD = d; maxI = i; }
    }
    if (maxD > tolM && maxI > 0) {
      keep[maxI] = 1;
      stack.push([s, maxI], [maxI, e]);
    }
  }
  return coords.filter((_, i) => keep[i]);
}

/** Divide a polilinha em trechos de ~chunkM metros (os trechos compartilham o vértice de borda). */
export function chunkByDistance(coords, cum, chunkM = 10000) {
  const chunks = [];
  let start = 0;
  for (let i = 1; i < coords.length; i++) {
    if (cum[i] - cum[start] >= chunkM || i === coords.length - 1) {
      chunks.push(coords.slice(start, i + 1));
      start = i;
    }
  }
  if (!chunks.length && coords.length) chunks.push(coords.slice());
  return chunks;
}

/* ------------------------------------------------------------------ pontes OSM na rota */
export const NON_VEHICULAR = new Set([
  'footway', 'path', 'cycleway', 'pedestrian', 'steps', 'bridleway', 'track', 'corridor',
  'proposed', 'construction', 'platform', 'service', 'elevator', 'busway', 'raceway',
]);

/**
 * Filtra os ways de ponte efetivamente percorridos pela rota.
 * Critérios do script Python: meio ≤ 30 m, nós ≤ 38 m, desalinhamento ≤ 38°
 * (exceção para pontes curtas < 20 m: meio ≤ 16 m, nós ≤ 22 m, ângulo ≤ 52°).
 * ways: elementos Overpass { id, nodes, tags, geometry: [{lat, lon}] }
 */
export function filterOnRouteWays(ways, routeIdx) {
  const kept = [];
  let rejected = 0;
  for (const el of ways) {
    const geom = Array.isArray(el.geometry) ? el.geometry.filter((p) => p && Number.isFinite(p.lat) && Number.isFinite(p.lon)) : [];
    if (geom.length < 2) { rejected++; continue; }
    const tags = el.tags || {};
    if (NON_VEHICULAR.has(tags.highway)) { rejected++; continue; }
    const latlon = geom.map((p) => [p.lat, p.lon]);
    const lengthM = polylineLengthM(latlon);
    const mid = geom[Math.floor(geom.length / 2)];
    const a = geom[0], b = geom[geom.length - 1];
    const pA = projectToRoute(routeIdx, a.lat, a.lon);
    const pM = projectToRoute(routeIdx, mid.lat, mid.lon);
    const pB = projectToRoute(routeIdx, b.lat, b.lon);
    if (!Number.isFinite(pM.distM)) { rejected++; continue; }
    const maxNode = Math.max(pA.distM, pM.distM, pB.distM);
    const wayBearing = bearingDeg(a.lat, a.lon, b.lat, b.lon);
    const ang = angleDiffUndirected(wayBearing, pM.bearing);
    let onRoute = pM.distM <= 30 && maxNode <= 38 && ang <= 38;
    if (!onRoute && lengthM < 20 && pM.distM <= 16 && maxNode <= 22 && ang <= 52) onRoute = true;
    if (!onRoute) { rejected++; continue; }
    const kmA = Number.isFinite(pA.alongM) ? pA.alongM : pM.alongM;
    const kmB = Number.isFinite(pB.alongM) ? pB.alongM : pM.alongM;
    kept.push({
      osmId: el.id,
      nodes: Array.isArray(el.nodes) ? el.nodes : [],
      tags,
      latlon,
      lengthM,
      lat: mid.lat,
      lon: mid.lon,
      startM: Math.min(kmA, kmB),
      endM: Math.max(kmA, kmB),
      midM: pM.alongM,
      dMid: pM.distM,
      maxNodeD: maxNode,
      angDiff: ang,
    });
  }
  kept.sort((x, y) => x.startM - y.startM);
  return { kept, rejected };
}

function makeUF(n) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const union = (i, j) => { const a = find(i), b = find(j); if (a !== b) parent[b] = a; };
  return { find, union };
}

function groupsFrom(uf, n) {
  const map = new Map();
  for (let i = 0; i < n; i++) {
    const r = uf.find(i);
    if (!map.has(r)) map.set(r, []);
    map.get(r).push(i);
  }
  return Array.from(map.values());
}

/**
 * Agrupa ways em OAEs:
 *  1) trechos contíguos da mesma pista (nó comum ou extremidades ≤ 3,5 m, sem sobreposição) → soma extensões;
 *  2) pistas paralelas (sobreposição longitudinal, ou folga ≤ 45 m com centros a ≤ 60 m) → extensão = máx.
 */
export function clusterBridgeWays(kept) {
  const n = kept.length;
  if (!n) return [];
  const uf1 = makeUF(n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (kept[j].startM - kept[i].endM > 60) break;
      const A = kept[i], B = kept[j];
      const overlap = Math.min(A.endM, B.endM) - Math.max(A.startM, B.startM);
      if (overlap > 8) continue;
      let touch = A.nodes.length && B.nodes.length && (A.nodes[0] === B.nodes[B.nodes.length - 1] || A.nodes[A.nodes.length - 1] === B.nodes[0] || A.nodes[0] === B.nodes[0] || A.nodes[A.nodes.length - 1] === B.nodes[B.nodes.length - 1]);
      if (!touch) {
        const ends = [A.latlon[0], A.latlon[A.latlon.length - 1]];
        const ends2 = [B.latlon[0], B.latlon[B.latlon.length - 1]];
        touch = ends.some((p) => ends2.some((q) => haversineM(p[0], p[1], q[0], q[1]) <= 3.5));
      }
      if (touch) uf1.union(i, j);
    }
  }
  const stage1 = groupsFrom(uf1, n).map((idxs) => {
    const ways = idxs.map((i) => kept[i]);
    const longest = ways.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
    return {
      ways,
      startM: Math.min(...ways.map((w) => w.startM)),
      endM: Math.max(...ways.map((w) => w.endM)),
      lengthM: ways.reduce((s, w) => s + w.lengthM, 0),
      lat: longest.lat,
      lon: longest.lon,
    };
  }).sort((a, b) => a.startM - b.startM);

  const m = stage1.length;
  const uf2 = makeUF(m);
  for (let i = 0; i < m; i++) {
    for (let j = i + 1; j < m; j++) {
      const A = stage1[i], B = stage1[j];
      if (B.startM - A.endM > 60) break;
      const overlap = Math.min(A.endM, B.endM) - Math.max(A.startM, B.startM);
      const centerD = haversineM(A.lat, A.lon, B.lat, B.lon);
      if (overlap >= 0 || (overlap >= -45 && centerD <= 60)) uf2.union(i, j);
    }
  }
  return groupsFrom(uf2, m).map((idxs) => {
    const groups = idxs.map((i) => stage1[i]);
    const ways = groups.flatMap((g) => g.ways);
    const main = groups.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
    const longestWay = ways.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
    const named = [longestWay, ...ways].find((w) => w.tags && (w.tags.name || w.tags['bridge:name']));
    const startM = Math.min(...groups.map((g) => g.startM));
    const endM = Math.max(...groups.map((g) => g.endM));
    return {
      ways,
      osmIds: ways.map((w) => w.osmId),
      startM,
      endM,
      kmRota: (startM + endM) / 2 / 1000,
      lengthM: main.lengthM,
      pistaDupla: groups.length >= 2,
      pistas: groups.length,
      lat: main.lat,
      lon: main.lon,
      tags: longestWay.tags || {},
      name: named ? (named.tags['bridge:name'] || named.tags.name) : '',
    };
  }).sort((a, b) => a.startM - b.startM);
}

/* ------------------------------------------------------------------ cruzamento por proximidade */
export function distPointToPolylineM(lat, lon, latlon) {
  if (!latlon || !latlon.length) return Infinity;
  if (latlon.length === 1) return haversineM(lat, lon, latlon[0][0], latlon[0][1]);
  const kx = Math.cos(lat * DEG) * M_PER_DEG_LAT, ky = M_PER_DEG_LAT;
  let best = Infinity;
  for (let i = 0; i < latlon.length - 1; i++) {
    const ax = (latlon[i][1] - lon) * kx, ay = (latlon[i][0] - lat) * ky;
    const bx = (latlon[i + 1][1] - lon) * kx, by = (latlon[i + 1][0] - lat) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let t = len2 > 0 ? -(ax * dx + ay * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}

function clusterDistM(cluster, lat, lon) {
  let best = Infinity;
  for (const w of cluster.ways) {
    const d = distPointToPolylineM(lat, lon, w.latlon);
    if (d < best) best = d;
  }
  return best;
}

/** Grade simples de pontos: items com lat/lon numéricos. */
export function buildPointGrid(items, cellDeg = 0.02) {
  const cells = new Map();
  items.forEach((it, i) => {
    if (!Number.isFinite(it.lat) || !Number.isFinite(it.lon)) return;
    const k = cellKey(Math.floor(it.lat / cellDeg), Math.floor(it.lon / cellDeg));
    let arr = cells.get(k);
    if (!arr) { arr = []; cells.set(k, arr); }
    arr.push(i);
  });
  return { items, cells, cellDeg };
}

export function gridCandidates(grid, lat, lon, radiusM) {
  const dLat = radiusM / M_PER_DEG_LAT;
  const dLon = radiusM / (M_PER_DEG_LAT * Math.max(0.2, Math.cos(lat * DEG)));
  const r0 = Math.floor((lat - dLat) / grid.cellDeg), r1 = Math.floor((lat + dLat) / grid.cellDeg);
  const c0 = Math.floor((lon - dLon) / grid.cellDeg), c1 = Math.floor((lon + dLon) / grid.cellDeg);
  const out = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const arr = grid.cells.get(cellKey(r, c));
    if (arr) out.push(...arr);
  }
  return out;
}

/**
 * Cruza clusters OSM com pontos (base curada ou DNIT) a até maxM metros da geometria da ponte.
 * Cada ponto casa com no máximo um cluster (o mais próximo). Retorna Map(clusterIndex → {item, distM}).
 */
export function matchClustersToPoints(clusters, grid, maxM = 120) {
  const bestByPoint = new Map();
  clusters.forEach((cl, ci) => {
    const pad = Math.max(maxM, cl.lengthM / 2 + maxM);
    const cand = new Set(gridCandidates(grid, cl.lat, cl.lon, pad));
    for (const pi of cand) {
      const it = grid.items[pi];
      const d = clusterDistM(cl, it.lat, it.lon);
      if (d > maxM) continue;
      const prev = bestByPoint.get(pi);
      if (!prev || d < prev.distM) bestByPoint.set(pi, { ci, distM: d });
    }
  });
  const byCluster = new Map();
  for (const [pi, { ci, distM }] of bestByPoint) {
    const prev = byCluster.get(ci);
    if (!prev || distM < prev.distM) byCluster.set(ci, { item: grid.items[pi], distM });
  }
  return byCluster;
}

/** Ponto mais próximo da grade dentro de maxM (para o painel de detalhes). */
export function nearestInGrid(grid, lat, lon, maxM = 120) {
  let best = null;
  for (const pi of gridCandidates(grid, lat, lon, maxM)) {
    const it = grid.items[pi];
    const d = haversineM(lat, lon, it.lat, it.lon);
    if (d <= maxM && (!best || d < best.distM)) best = { item: it, distM: d };
  }
  return best;
}

export function boundsOf(latlonList) {
  let s = 90, w = 180, n = -90, e = -180;
  for (const [lat, lon] of latlonList) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (lat < s) s = lat; if (lat > n) n = lat;
    if (lon < w) w = lon; if (lon > e) e = lon;
  }
  return s > n ? null : [[s, w], [n, e]];
}
