#!/usr/bin/env python3
"""
OpenBridges - Frente 3: Coleta Georreferenciada Real (OSRM + Overpass OSM) e Curadoria Tecnica
Rota: Sao Carlos (EESC-USP) -> Bauru
  - Corredor principal de estudo: SP-310 -> SP-225 (Itirapina, Brotas, Dois Corregos, Jau, Pederneiras -> Bauru)
  - Rota alternativa OSRM: SP-310 -> SP-255 -> SP-225 (via Araraquara / Boa Esperanca do Sul / Jau -> Bauru)

Saidas geradas em C:\\dev\\openbridges\\data\\:
  - rota_sc_bauru_route.geojson   (FeatureCollection com geometria real da rota principal e alternativa)
  - rota_sc_bauru_bridges.geojson (FeatureCollection com todas as OAEs reais da rota + Ponte Campos Salles adjacente)

Uso:
  python fetch_route_bridges.py              # Consulta OSRM + Overpass ao vivo e gera ambos os GeoJSONs
  python fetch_route_bridges.py --from-raw   # Reaplica a curadoria tecnica sobre o cache bruto ja coletado
"""

from __future__ import annotations

import argparse
import json
import math
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(r"C:\dev\openbridges")
DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "OpenBridgesResearch/1.0"

ORIGIN_SC = (-47.8965, -22.0074)  # Sao Carlos (EESC-USP)
DEST_BAURU = (-49.0587, -22.3145)  # Bauru

# Consulta exata solicitada no escopo (OSRM direto com alternativas)
OSRM_URL_DIRECT = (
    f"https://router.project-osrm.org/route/v1/driving/"
    f"{ORIGIN_SC[0]},{ORIGIN_SC[1]};{DEST_BAURU[0]},{DEST_BAURU[1]}"
    f"?overview=full&geometries=geojson&alternatives=true&steps=true"
)

# Corredor especifico SP-310 -> SP-225 (Itirapina, Brotas, Dois Corregos, Jau, Pederneiras -> Bauru)
# Waypoint na pista oeste (sentido Bauru) da SP-225 sobre o Rio Jacare-Pepira em Brotas (-48.22876, -22.26324)
# com bearings=;280,45; para garantir trajeto 100% no eixo rodoviario principal sem desvio urbano ou retorno
OSRM_URL_SP310_SP225 = (
    f"https://router.project-osrm.org/route/v1/driving/"
    f"{ORIGIN_SC[0]},{ORIGIN_SC[1]};-48.22876,-22.26324;{DEST_BAURU[0]},{DEST_BAURU[1]}"
    f"?overview=full&geometries=geojson&alternatives=false&steps=true&bearings=;280,45;"
)

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
_PREFERRED_ENDPOINT_IDX = 0

# Ponte Campos Salles (Barra Bonita / Igaracu do Tiete) - ponto historico adjacente no Rio Tiete
CAMPOS_SALLES_BBOX = (-22.502, -48.565, -22.490, -48.550)

REQUIRED_BRIDGE_PROPERTIES = [
    "id",
    "nome",
    "rodovia",
    "km_rodovia",
    "km_rota",
    "municipio",
    "curso_agua_ou_obstaculo",
    "orgao_concessionaria",
    "extensao_m",
    "largura_m",
    "faixas",
    "tipologia_estrutural",
    "ano_construcao_ou_duplicacao",
    "classe_carga_estimada",
    "status_projeto",
    "nota_sgo_estimada",
    "previsao_manutencao",
    "solucao_adotada_porque",
    "confianca_dados",
    "street_view_url",
    "satellite_3d_url",
    "lat",
    "lon",
    "notas",
    "adjacente_tiete",
]


def http_get_json(url: str, timeout: int = 35) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def overpass_query(ql: str, timeout: int = 18) -> dict[str, Any]:
    global _PREFERRED_ENDPOINT_IDX
    data = urllib.parse.urlencode({"data": ql}).encode("utf-8")
    last_err: Exception | None = None
    ordered_indices = [
        (_PREFERRED_ENDPOINT_IDX + offset) % len(OVERPASS_ENDPOINTS)
        for offset in range(len(OVERPASS_ENDPOINTS))
    ]
    for attempt in range(2):
        for ep_idx in ordered_indices:
            endpoint = OVERPASS_ENDPOINTS[ep_idx]
            try:
                req = urllib.request.Request(
                    endpoint,
                    data=data,
                    headers={
                        "User-Agent": USER_AGENT,
                        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
                    },
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    payload = json.loads(resp.read().decode("utf-8"))
                    if "elements" in payload:
                        _PREFERRED_ENDPOINT_IDX = ep_idx
                        return payload
            except Exception as exc:
                last_err = exc
                print(f"  [Overpass] falha em {endpoint} (tentativa {attempt + 1}): {exc}")
                time.sleep(1.0)
        time.sleep(2.0)
    raise RuntimeError(f"Todas as tentativas Overpass falharam: {last_err}")


def haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(min(1.0, math.sqrt(a)))


def polyline_length_m(coords_lonlat: list[list[float]]) -> float:
    total = 0.0
    for i in range(len(coords_lonlat) - 1):
        lon1, lat1 = coords_lonlat[i]
        lon2, lat2 = coords_lonlat[i + 1]
        total += haversine_m(lat1, lon1, lat2, lon2)
    return total


def bearing_deg(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dl = math.radians(lon2 - lon1)
    y = math.sin(dl) * math.cos(p2)
    x = math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl)
    return (math.degrees(math.atan2(y, x)) + 360.0) % 360.0


def angle_diff_undirected(b1: float, b2: float) -> float:
    diff = abs(b1 - b2) % 180.0
    return min(diff, 180.0 - diff)


def build_cumdist_m(route_coords: list[list[float]]) -> list[float]:
    cum = [0.0]
    for i in range(len(route_coords) - 1):
        lon1, lat1 = route_coords[i]
        lon2, lat2 = route_coords[i + 1]
        cum.append(cum[-1] + haversine_m(lat1, lon1, lat2, lon2))
    return cum


def project_point_to_route(
    lat: float,
    lon: float,
    route_coords: list[list[float]],
    cumdist_m: list[float],
) -> tuple[float, float, float]:
    cos_lat = math.cos(math.radians(lat))
    m_per_deg_lat = 111132.0
    m_per_deg_lon = 111320.0 * cos_lat

    best_dist = float("inf")
    best_s_m = 0.0
    best_bearing = 0.0

    for i in range(len(route_coords) - 1):
        lon1, lat1 = route_coords[i]
        lon2, lat2 = route_coords[i + 1]
        if (
            abs(lat - lat1) > 0.03
            and abs(lat - lat2) > 0.03
            and abs(lon - lon1) > 0.03
            and abs(lon - lon2) > 0.03
        ):
            continue

        x1 = (lon1 - lon) * m_per_deg_lon
        y1 = (lat1 - lat) * m_per_deg_lat
        x2 = (lon2 - lon) * m_per_deg_lon
        y2 = (lat2 - lat) * m_per_deg_lat
        dx = x2 - x1
        dy = y2 - y1
        seg_len2 = dx * dx + dy * dy
        t = 0.0 if seg_len2 < 1e-9 else max(0.0, min(1.0, -(x1 * dx + y1 * dy) / seg_len2))
        px = x1 + t * dx
        py = y1 + t * dy
        dist = math.hypot(px, py)
        if dist < best_dist:
            best_dist = dist
            best_s_m = cumdist_m[i] + t * (cumdist_m[i + 1] - cumdist_m[i])
            best_bearing = bearing_deg(lat1, lon1, lat2, lon2)

    return best_dist, best_s_m / 1000.0, best_bearing


def extract_route_refs(route_obj: dict[str, Any]) -> list[str]:
    refs: list[str] = []
    seen = set()
    for leg in route_obj.get("legs", []):
        for step in leg.get("steps", []):
            ref = step.get("ref") or ""
            for token in [t.strip() for t in ref.split(";") if t.strip()]:
                if token not in seen:
                    seen.add(token)
                    refs.append(token)
    return refs


def route_passes_through_brotas(coords: list[list[float]]) -> bool:
    return any(-22.35 <= lat <= -22.22 and -48.35 <= lon <= -47.95 for lon, lat in coords)


def fetch_osrm_routes() -> tuple[dict[str, Any], list[list[float]], dict[str, Any]]:
    print("[1/5] Consultando OSRM (Sao Carlos -> Bauru)...")
    res_direct = http_get_json(OSRM_URL_DIRECT)
    direct_routes = res_direct.get("routes", [])
    if not direct_routes:
        raise RuntimeError("OSRM direto nao retornou rotas.")

    features: list[dict[str, Any]] = []
    found_sp225_corridor = False

    for idx, r in enumerate(direct_routes):
        refs = extract_route_refs(r)
        coords = r["geometry"]["coordinates"]
        dist_km = round(r["distance"] / 1000.0, 2)
        dur_min = round(r["duration"] / 60.0, 1)
        is_brotas = route_passes_through_brotas(coords)
        if is_brotas:
            found_sp225_corridor = True
        print(f"  OSRM direto #{idx + 1}: {dist_km} km, {dur_min} min | via_brotas={is_brotas} | refs={refs}")
        features.append(
            {
                "type": "Feature",
                "properties": {
                    "id": "rota-sc-bauru-sp310-sp225" if is_brotas else f"rota-sc-bauru-alt-osrm-{idx + 1}",
                    "nome": (
                        "Rota Principal São Carlos → Bauru (SP-310 → SP-225 via Itirapina, Brotas, Dois Córregos, Jaú, Pederneiras)"
                        if is_brotas
                        else "Rota Alternativa OSRM (SP-310 → SP-255 → SP-225 via Araraquara, Boa Esperança do Sul, Jaú, Pederneiras)"
                    ),
                    "rota_principal_estudo": is_brotas,
                    "corredor": "SP-310 -> SP-225" if is_brotas else "SP-310 -> SP-255 -> SP-225",
                    "distancia_km": dist_km,
                    "duracao_min": dur_min,
                    "duracao_formatada": f"{int(dur_min // 60)}h {int(round(dur_min % 60)):02d}min",
                    "rodovias_detectadas": refs,
                    "origem": "São Carlos (EESC-USP)",
                    "destino": "Bauru",
                    "fonte": "OSRM (OpenStreetMap)",
                    "coletado_em": datetime.now(timezone.utc).isoformat(),
                },
                "geometry": r["geometry"],
            }
        )

    if not found_sp225_corridor:
        print("  Obtendo rota principal SP-310 -> SP-225 (via Itirapina, Brotas, Dois Corregos, Jau, Pederneiras)...")
        res_225 = http_get_json(OSRM_URL_SP310_SP225)
        r225 = res_225["routes"][0]
        refs225 = extract_route_refs(r225)
        dist_km = round(r225["distance"] / 1000.0, 2)
        dur_min = round(r225["duration"] / 60.0, 1)
        print(f"  OSRM SP-310->SP-225: {dist_km} km, {dur_min} min | refs={refs225}")
        features.insert(
            0,
            {
                "type": "Feature",
                "properties": {
                    "id": "rota-sc-bauru-sp310-sp225",
                    "nome": "Rota Principal São Carlos → Bauru (SP-310 → SP-225 via Itirapina, Brotas, Dois Córregos, Jaú, Pederneiras)",
                    "rota_principal_estudo": True,
                    "corredor": "SP-310 -> SP-225",
                    "distancia_km": dist_km,
                    "duracao_min": dur_min,
                    "duracao_formatada": f"{int(dur_min // 60)}h {int(round(dur_min % 60)):02d}min",
                    "rodovias_detectadas": refs225,
                    "origem": "São Carlos (EESC-USP)",
                    "destino": "Bauru",
                    "fonte": "OSRM (OpenStreetMap) - corredor SP-310 -> SP-225",
                    "coletado_em": datetime.now(timezone.utc).isoformat(),
                },
                "geometry": r225["geometry"],
            },
        )
    else:
        features.sort(key=lambda f: not f["properties"]["rota_principal_estudo"])

    route_fc = {
        "type": "FeatureCollection",
        "name": "rota_sc_bauru_route",
        "metadata": {
            "descricao": "Geometria real da rota rodoviária São Carlos (EESC-USP) → Bauru (SP-310 → SP-225 e alternativa OSRM via SP-255)",
            "osrm_url_direta": OSRM_URL_DIRECT,
            "osrm_url_sp225": OSRM_URL_SP310_SP225,
            "coletado_em": datetime.now(timezone.utc).isoformat(),
            "total_rotas": len(features),
        },
        "features": features,
    }
    out_route = DATA_DIR / "rota_sc_bauru_route.geojson"
    out_route.write_text(json.dumps(route_fc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  Salvo: {out_route}")
    main_feat = features[0]
    return route_fc, main_feat["geometry"]["coordinates"], main_feat["properties"]


def build_route_bboxes(
    route_coords: list[list[float]], slices: int = 6, pad_deg: float = 0.006
) -> list[tuple[float, float, float, float]]:
    n = len(route_coords)
    step = max(1, n // slices)
    bboxes = []
    for i in range(0, n, step):
        seg = route_coords[i : min(n, i + step + 2)]
        if not seg:
            continue
        lats = [pt[1] for pt in seg]
        lons = [pt[0] for pt in seg]
        bboxes.append((min(lats) - pad_deg, min(lons) - pad_deg, max(lats) + pad_deg, max(lons) + pad_deg))
    return bboxes


def fetch_overpass_bridges_by_bboxes(route_coords: list[list[float]]) -> dict[int, dict[str, Any]]:
    print("[2/5] Consultando Overpass API (bboxes ao longo da rota SP-310 -> SP-225)...")
    bboxes = build_route_bboxes(route_coords, slices=6, pad_deg=0.006)
    all_bridge_ways: dict[int, dict[str, Any]] = {}
    union_lines = [
        f'  way["bridge"~"^(yes|viaduct|movable|cantilever|arch)$"]["highway"]({s:.5f},{w:.5f},{n:.5f},{e:.5f});'
        for s, w, n, e in bboxes
    ]
    ql = "[out:json][timeout:45];\n(\n" + "\n".join(union_lines) + "\n);\nout body geom;\n"
    data = overpass_query(ql)
    for el in data.get("elements", []):
        if el.get("type") == "way":
            all_bridge_ways[el["id"]] = el
    print(f"  -> Ways de pontes/viadutos retornados nos bboxes do corredor: {len(all_bridge_ways)}")
    return all_bridge_ways


def filter_on_route_ways(
    bridge_ways: dict[int, dict[str, Any]],
    route_coords: list[list[float]],
    cumdist_m: list[float],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    print("[3/5] Filtrando travessias efetivas da rota (distancia <= 30 m e alinhamento angular)...")
    kept: list[dict[str, Any]] = []
    rejected: list[dict[str, Any]] = []

    for wid, el in bridge_ways.items():
        geom = el.get("geometry", [])
        if len(geom) < 2:
            continue
        tags = el.get("tags", {})
        hw = tags.get("highway", "")
        if hw in {"footway", "path", "cycleway", "pedestrian", "steps", "bridleway", "track"}:
            rejected.append({"osm_id": wid, "reason": f"non_vehicular:{hw}", "tags": tags})
            continue

        coords_lonlat = [[p["lon"], p["lat"]] for p in geom]
        length_m = polyline_length_m(coords_lonlat)
        mid_pt = geom[len(geom) // 2]
        start_pt = geom[0]
        end_pt = geom[-1]

        d_start, km_start, _ = project_point_to_route(start_pt["lat"], start_pt["lon"], route_coords, cumdist_m)
        d_mid, km_mid, b_mid = project_point_to_route(mid_pt["lat"], mid_pt["lon"], route_coords, cumdist_m)
        d_end, km_end, _ = project_point_to_route(end_pt["lat"], end_pt["lon"], route_coords, cumdist_m)

        max_node_d = max(d_start, d_mid, d_end)
        way_bearing = bearing_deg(start_pt["lat"], start_pt["lon"], end_pt["lat"], end_pt["lon"])
        ang_diff = angle_diff_undirected(way_bearing, b_mid)

        on_route = d_mid <= 30.0 and max_node_d <= 38.0 and ang_diff <= 38.0
        if not on_route and length_m < 20.0 and d_mid <= 16.0 and max_node_d <= 22.0 and ang_diff <= 52.0:
            on_route = True

        rec = {
            "osm_id": wid,
            "nodes": el.get("nodes", []),
            "tags": tags,
            "coords_lonlat": coords_lonlat,
            "length_m": round(length_m, 1),
            "lat": round(mid_pt["lat"], 6),
            "lon": round(mid_pt["lon"], 6),
            "km_start": round(min(km_start, km_end), 3),
            "km_end": round(max(km_start, km_end), 3),
            "km_rota": round(km_mid, 3),
            "d_mid_m": round(d_mid, 1),
            "max_node_d_m": round(max_node_d, 1),
            "ang_diff_deg": round(ang_diff, 1),
            "way_bearing": round(way_bearing, 1),
            "near_waterways": [],
            "near_railways": [],
            "near_crossing_roads": [],
        }
        if on_route:
            kept.append(rec)
        else:
            rec["reason"] = f"off_route(d_mid={d_mid:.1f},max_d={max_node_d:.1f},ang={ang_diff:.1f})"
            rejected.append(rec)

    kept.sort(key=lambda x: x["km_rota"])
    print(f"  -> Ways na rota: {len(kept)} | Rejeitados: {len(rejected)}")
    return kept, rejected


def cluster_bridges(kept_ways: list[dict[str, Any]]) -> list[dict[str, Any]]:
    print("[4/5] Deduplicando segmentos contiguos e pistas paralelas de pista dupla...")
    n = len(kept_ways)
    parent = list(range(n))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(i: int, j: int) -> None:
        ri, rj = find(i), find(j)
        if ri != rj:
            parent[ri] = rj

    # Passo 1: unir segmentos contiguos da MESMA pista (sem sobreposicao longitudinal)
    for i in range(n):
        wi = kept_ways[i]
        ni = set(wi["nodes"])
        ci_s, ci_e = wi["coords_lonlat"][0], wi["coords_lonlat"][-1]
        for j in range(i + 1, n):
            wj = kept_ways[j]
            if abs(wi["km_rota"] - wj["km_rota"]) > 1.2:
                continue
            nj = set(wj["nodes"])
            overlap_km = min(wi["km_end"], wj["km_end"]) - max(wi["km_start"], wj["km_start"])
            if overlap_km > 0.008:
                continue
            cj_s, cj_e = wj["coords_lonlat"][0], wj["coords_lonlat"][-1]
            min_end_d = min(
                haversine_m(ci_s[1], ci_s[0], cj_s[1], cj_s[0]),
                haversine_m(ci_s[1], ci_s[0], cj_e[1], cj_e[0]),
                haversine_m(ci_e[1], ci_e[0], cj_s[1], cj_s[0]),
                haversine_m(ci_e[1], ci_e[0], cj_e[1], cj_e[0]),
            )
            if (ni & nj) or min_end_d <= 3.5:
                union(i, j)

    cw_map: dict[int, list[dict[str, Any]]] = {}
    for i in range(n):
        cw_map.setdefault(find(i), []).append(kept_ways[i])

    carriageways = []
    for members in cw_map.values():
        members.sort(key=lambda m: m["km_start"])
        total_len = round(sum(m["length_m"] for m in members), 1)
        km_s = min(m["km_start"] for m in members)
        km_e = max(m["km_end"] for m in members)
        w_sum = sum(max(1.0, m["length_m"]) for m in members)
        lat = round(sum(m["lat"] * max(1.0, m["length_m"]) for m in members) / w_sum, 6)
        lon = round(sum(m["lon"] * max(1.0, m["length_m"]) for m in members) / w_sum, 6)
        carriageways.append(
            {
                "members": members,
                "osm_ids": [m["osm_id"] for m in members],
                "length_m": total_len,
                "km_start": km_s,
                "km_end": km_e,
                "km_rota": round((km_s + km_e) / 2.0, 3),
                "lat": lat,
                "lon": lon,
            }
        )

    carriageways.sort(key=lambda c: c["km_rota"])

    # Passo 2: agrupar pistas paralelas (pista dupla)
    m = len(carriageways)
    p2 = list(range(m))

    def find2(i: int) -> int:
        while p2[i] != i:
            p2[i] = p2[p2[i]]
            i = p2[i]
        return i

    def union2(i: int, j: int) -> None:
        ri, rj = find2(i), find2(j)
        if ri != rj:
            p2[ri] = rj

    for i in range(m):
        ci = carriageways[i]
        for j in range(i + 1, m):
            cj = carriageways[j]
            overlap_km = min(ci["km_end"], cj["km_end"]) - max(ci["km_start"], cj["km_start"])
            dist_c = haversine_m(ci["lat"], ci["lon"], cj["lat"], cj["lon"])
            if overlap_km >= -0.045 or dist_c <= 55.0:
                union2(i, j)

    gmap: dict[int, list[dict[str, Any]]] = {}
    for i in range(m):
        gmap.setdefault(find2(i), []).append(carriageways[i])

    clusters = []
    for c_list in gmap.values():
        all_members = [mem for cw in c_list for mem in cw["members"]]
        osm_ids = sorted({oid for cw in c_list for oid in cw["osm_ids"]})
        max_len = round(max(cw["length_m"] for cw in c_list), 1)
        km_s = min(cw["km_start"] for cw in c_list)
        km_e = max(cw["km_end"] for cw in c_list)
        km_mid = round((km_s + km_e) / 2.0, 2)
        lat = round(sum(cw["lat"] for cw in c_list) / len(c_list), 6)
        lon = round(sum(cw["lon"] for cw in c_list) / len(c_list), 6)

        refs = sorted({m["tags"].get("ref", "") for m in all_members if m["tags"].get("ref")})
        names = sorted({m["tags"].get("name", "") for m in all_members if m["tags"].get("name")})
        bridge_names = sorted({m["tags"].get("bridge:name", "") for m in all_members if m["tags"].get("bridge:name")})
        highways = sorted({m["tags"].get("highway", "") for m in all_members if m["tags"].get("highway")})
        bridge_types = sorted({m["tags"].get("bridge", "") for m in all_members if m["tags"].get("bridge")})

        lanes_per_cw = []
        for cw in c_list:
            cw_lanes = [int(m["tags"]["lanes"]) for m in cw["members"] if str(m["tags"].get("lanes", "")).isdigit()]
            if cw_lanes:
                lanes_per_cw.append(max(cw_lanes))
        total_lanes = sum(lanes_per_cw) if lanes_per_cw else None

        clusters.append(
            {
                "km_rota": km_mid,
                "km_start": round(km_s, 3),
                "km_end": round(km_e, 3),
                "lat": lat,
                "lon": lon,
                "extensao_osm_m": max_len,
                "pistas_agrupadas": len(c_list),
                "pista_dupla": len(c_list) >= 2,
                "osm_ids": osm_ids,
                "refs": refs,
                "names": names,
                "bridge_names": bridge_names,
                "highways": highways,
                "bridge_types": bridge_types,
                "lanes_osm": total_lanes,
                "waterways": sorted({w for m in all_members for w in m["near_waterways"]}),
                "railways": sorted({r for m in all_members for r in m["near_railways"]}),
                "crossing_roads": sorted({r for m in all_members for r in m["near_crossing_roads"]}),
                "all_coords": [m["coords_lonlat"] for m in all_members],
            }
        )

    clusters.sort(key=lambda x: x["km_rota"])
    print(f"  -> OAEs deduplicadas na rota: {len(clusters)}")
    return clusters


def fetch_context_around_clusters(clusters: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not clusters:
        return []
    print("[4b/5] Consultando Overpass para rios, ferrovias e vias cruzadas sob cada OAE...")
    ctx_map: dict[int, dict[str, Any]] = {}

    wr_lines = []
    for c in clusters:
        lat, lon = c["lat"], c["lon"]
        d = 0.0010 if c["extensao_osm_m"] < 80 else 0.0030
        s, ww, n, e = lat - d, lon - d, lat + d, lon + d
        wr_lines.append(f'  way["waterway"]({s:.5f},{ww:.5f},{n:.5f},{e:.5f});')
        wr_lines.append(f'  way["railway"]({s:.5f},{ww:.5f},{n:.5f},{e:.5f});')
    try:
        ql_wr = "[out:json][timeout:30];\n(\n" + "\n".join(wr_lines) + "\n);\nout tags geom;\n"
        data_wr = overpass_query(ql_wr)
        for el in data_wr.get("elements", []):
            if el.get("type") == "way":
                ctx_map[el["id"]] = el
    except Exception as exc:
        print(f"  [Aviso] falha em waterways/railways: {exc}")

    rd_lines = []
    for c in clusters:
        lat, lon = c["lat"], c["lon"]
        d = 0.00055
        s, ww, n, e = lat - d, lon - d, lat + d, lon + d
        rd_lines.append(
            f'  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"]({s:.5f},{ww:.5f},{n:.5f},{e:.5f});'
        )
    try:
        ql_rd = "[out:json][timeout:30];\n(\n" + "\n".join(rd_lines) + "\n);\nout tags geom;\n"
        data_rd = overpass_query(ql_rd)
        for el in data_rd.get("elements", []):
            if el.get("type") == "way":
                ctx_map[el["id"]] = el
    except Exception as exc:
        print(f"  [Aviso] falha em vias cruzadas: {exc}")

    print(f"  -> Ways de contexto coletados: {len(ctx_map)}")
    return list(ctx_map.values())


def attach_context_to_clusters(clusters: list[dict[str, Any]], context_ways: list[dict[str, Any]]) -> None:
    ctx_indexed = []
    for cw in context_ways:
        geom = cw.get("geometry", [])
        if not geom:
            continue
        lats = [p["lat"] for p in geom]
        lons = [p["lon"] for p in geom]
        ctx_indexed.append(
            {
                "tags": cw.get("tags", {}),
                "geom": geom,
                "bbox": (min(lats), min(lons), max(lats), max(lons)),
            }
        )

    for c in clusters:
        coords_flat = [pt for line in c["all_coords"] for pt in line]
        margin = 0.0012
        b_min_lat = min(p[1] for p in coords_flat) - margin
        b_max_lat = max(p[1] for p in coords_flat) + margin
        b_min_lon = min(p[0] for p in coords_flat) - margin
        b_max_lon = max(p[0] for p in coords_flat) + margin
        sample_pts = coords_flat[:: max(1, len(coords_flat) // 8)]
        first_line = c["all_coords"][0]
        way_b = bearing_deg(first_line[0][1], first_line[0][0], first_line[-1][1], first_line[-1][0])
        refs_set = set(c["refs"])
        names_set = set(c["names"])

        waterways = set(c["waterways"])
        railways = set(c["railways"])
        crossing = set(c["crossing_roads"])

        for ctx in ctx_indexed:
            c_min_lat, c_min_lon, c_max_lat, c_max_lon = ctx["bbox"]
            if c_max_lat < b_min_lat or c_min_lat > b_max_lat or c_max_lon < b_min_lon or c_min_lon > b_max_lon:
                continue
            d_ctx = min(haversine_m(sp[1], sp[0], p["lat"], p["lon"]) for sp in sample_pts for p in ctx["geom"])
            if d_ctx > 55.0:
                continue
            ctags = ctx["tags"]
            if "waterway" in ctags:
                waterways.add(ctags.get("name") or f"waterway:{ctags.get('waterway')}")
            if "railway" in ctags:
                railways.add(ctags.get("name") or f"railway:{ctags.get('railway')}")
            if "highway" in ctags and ctags.get("bridge") not in {"yes", "viaduct"} and len(ctx["geom"]) >= 2:
                cb = bearing_deg(
                    ctx["geom"][0]["lat"], ctx["geom"][0]["lon"],
                    ctx["geom"][-1]["lat"], ctx["geom"][-1]["lon"],
                )
                if angle_diff_undirected(cb, way_b) >= 35.0:
                    cname = ctags.get("name") or ctags.get("ref") or ctags.get("highway")
                    if cname not in refs_set and cname not in names_set:
                        crossing.add(cname)

        c["waterways"] = sorted(waterways)
        c["railways"] = sorted(railways)
        c["crossing_roads"] = sorted(crossing)


def fetch_campos_salles_osm() -> list[dict[str, Any]]:
    print("[4c/5] Consultando Overpass API para Ponte Campos Salles (Barra Bonita / Igaracu do Tiete)...")
    s, w, n, e = CAMPOS_SALLES_BBOX
    ql = f'[out:json][timeout:30];way["bridge"]["highway"]({s},{w},{n},{e});out body geom;'
    data = overpass_query(ql)
    ways = [el for el in data.get("elements", []) if el.get("type") == "way"]
    print(f"  -> Ways de ponte encontrados em Barra Bonita / Igaracu do Tiete: {len(ways)}")
    return ways


def make_urls(lat: float, lon: float) -> tuple[str, str]:
    sv = f"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={lat:.6f},{lon:.6f}"
    sat = f"https://www.google.com/maps/@{lat:.6f},{lon:.6f},180m/data=!3m1!1e3"
    return sv, sat


# Curadoria tecnica verificada por ancora georreferenciada (km_rota aproximado e/ou OSM ID)
# Cada entrada sobrescreve com precisao os campos verificados em fontes oficiais (DER-SP, Eixo SP,
# Arteris ViaPaulista, EcoNoroeste, ViaRondon, Marinha do Brasil/CFTP, ALESP, Prefeitura de Barra Bonita)
CURATED_OVERRIDES: list[dict[str, Any]] = [
    {
        "match_km": 2.78,
        "nome": "Ponte sobre o Córrego do Gregório (Saída Centro São Carlos / Av. Alfredo Maffei)",
        "rodovia": "Via Urbana (Rua São Paulo / Av. Comendador Alfredo Maffei)",
        "km_rodovia": "Trecho urbano — Centro de São Carlos",
        "municipio": "São Carlos",
        "curso_agua_ou_obstaculo": "Córrego do Gregório (canalizado)",
        "orgao_concessionaria": "Prefeitura Municipal de São Carlos",
        "largura_m": 13.0,
        "faixas": 2,
        "tipologia_estrutural": "Ponte em laje/vigas de concreto armado moldado in loco sobre canal urbano",
        "ano_construcao_ou_duplicacao": "Décadas de 1970–1990 (readequações de macrodrenagem do Córrego do Gregório)",
        "classe_carga_estimada": "TB-36 / TB-45 (via arterial urbana)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 3,
        "previsao_manutencao": "Monitoramento de erosão/solapamento em cheias urbanas do Córrego do Gregório, drenagem e recuperação de guarda-corpos.",
        "solucao_adotada_porque": "Vão curto (~14 m) em ambiente urbano denso: tabuleiro baixo em concreto armado maximiza a seção hidráulica livre em eventos de enxurrada.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "Primeira travessia da rota após saída da EESC-USP rumo à SP-310 via Av. Com. Alfredo Maffei / Av. Getúlio Vargas. Trecho sujeito a alagamentos históricos no vale do Gregório.",
    },
    {
        "match_km": 9.97,
        "nome": "Ponte sobre o Córrego do Monjolinho (SP-310 Sul)",
        "rodovia": "SP-310 / BR-364 (Rodovia Washington Luís)",
        "km_rodovia": "km 224,7 (estimado por calibração)",
        "municipio": "São Carlos",
        "curso_agua_ou_obstaculo": "Córrego do Monjolinho (tributário sul)",
        "orgao_concessionaria": "Eixo SP (trecho SP-310 sul até km 227+800; interface com EcoNoroeste logo ao norte)",
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Ponte curta / galeria celular dupla em concreto armado (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação histórica SP-310 (década de 1970/1980) com revitalizações Centrovias/Eixo SP",
        "classe_carga_estimada": "TB-36 original / verificada para TB-45 (concessão paulista)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção periódica de juntas, guarda-rodas New Jersey e desobstrução hidráulica dos bueiros/encontros (NBR 9452).",
        "solucao_adotada_porque": "Vão reduzido (~11 m) sobre córrego de baixa vazão favorece tabuleiro rígido ou célula de concreto armado com manutenção mínima.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "No OSM apenas uma das pistas apresenta tag bridge=yes neste ponto, porém a SP-310 opera integralmente em pista dupla (2+2 faixas). A divisa contratual EcoNoroeste / Eixo SP na SP-310 localiza-se no km 227+800, 3 km ao norte.",
    },
    {
        "match_km": 11.01,
        "nome": "Viaduto de Retorno e Acesso Sul de São Carlos (SP-310)",
        "rodovia": "SP-310 / BR-364 (Rodovia Washington Luís)",
        "km_rodovia": "km 223,6 (estimado por calibração)",
        "municipio": "São Carlos",
        "curso_agua_ou_obstaculo": "Passagem inferior / dispositivo de retorno (alça SP-310)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas de concreto protendido sobre pilares de concreto armado (pista dupla)",
        "ano_construcao_ou_duplicacao": "Readequação de dispositivos SP-310 (Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Substituição cíclica de juntas de dilatação elastoméricas e inspeção de aparelhos de apoio de neoprene fretado.",
        "solucao_adotada_porque": "Transposição em desnível para retorno e acesso rural/industrial sem interferir no fluxo expresso da SP-310; vigas pré-moldadas aceleram montagem sobre tráfego.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "OAE em pista dupla (4 faixas, 2 tabuleiros paralelos de ~42,4 m no OSM) na saída sul de São Carlos.",
    },
    {
        "match_km": 12.75,
        "nome": "Ponte sobre o Córrego São João / São José (SP-310)",
        "rodovia": "SP-310 / BR-364 (Rodovia Washington Luís)",
        "km_rodovia": "km 221,9 (estimado por calibração)",
        "municipio": "São Carlos",
        "curso_agua_ou_obstaculo": "Córrego São João / São José (sub-bacia do Jacaré-Guaçu)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Ponte em vigas de concreto armado/protendido em pista dupla (2 tabuleiros paralelos)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-310 (reabilitações Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-36 / TB-45",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção de cabeceiras contra erosão pluvial, limpeza de drenos de tabuleiro e proteção de armaduras.",
        "solucao_adotada_porque": "Vão de ~33 m sobre vale encaixado de córrego tributário da bacia do Jacaré-Guaçu exige superestrutura em vigas longitudinais elevadas.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "Mapeada em pista dupla no OSM (extensão 32,7 m). Integra a drenagem da bacia do Rio Jacaré-Guaçu.",
    },
    {
        "match_km": 20.62,
        "nome": "Ponte sobre o Ribeirão do Feijão (Divisa São Carlos / Itirapina — SP-310)",
        "rodovia": "SP-310 / BR-364 (Rodovia Washington Luís)",
        "km_rodovia": "km 214,0 (verificado)",
        "municipio": "Divisa São Carlos / Itirapina",
        "curso_agua_ou_obstaculo": "Ribeirão do Feijão (formador do Rio Jacaré-Guaçu)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Ponte rodoviária em vigas de concreto armado/protendido em pista dupla (2 obras paralelas)",
        "ano_construcao_ou_duplicacao": "Implantação/duplicação SP-310 (décadas de 1970–1980) com conservação contínua Centrovias/Eixo SP",
        "classe_carga_estimada": "TB-36 original / adequada a TB-45",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Monitoramento de encontros e pilares em área de manancial (Ribeirão do Feijão abastece São Carlos), manutenção de juntas e defensas para contenção de derramamento de cargas perigosas.",
        "solucao_adotada_porque": "Travessia sobre manancial estratégico em vale aberto (~34 m), demandando vão livre sem interferência excessiva no leito e contenção lateral reforçada.",
        "confianca_dados": "verificado",
        "notas": "Ponto de referência hidrográfico e administrativo (divisa São Carlos–Itirapina, km 214 da SP-310). O Ribeirão do Feijão junta-se ao Rio do Lobo formando o Rio Jacaré-Guaçu.",
    },
    {
        "match_km": 24.15,
        "nome": "Ponte sobre o Córrego das Cobras (SP-310 — Itirapina)",
        "rodovia": "SP-310 / BR-364 (Rodovia Washington Luís)",
        "km_rodovia": "km 210,5 (estimado por calibração)",
        "municipio": "Itirapina",
        "curso_agua_ou_obstaculo": "Córrego das Cobras",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Ponte curta em concreto armado em pista dupla",
        "ano_construcao_ou_duplicacao": "Duplicação SP-310 (conservação Eixo SP)",
        "classe_carga_estimada": "TB-36 / TB-45",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Limpeza periódica de drenagem e inspeção rotineira NBR 9452.",
        "solucao_adotada_porque": "Vão curto (~14,5 m) sobre córrego de planalto em solos arenosos de Itirapina, priorizando proteção de taludes contra erosão.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "Localizada cerca de 4 km antes do trevo SP-310/SP-225 em Itirapina.",
    },
    {
        "match_km": 34.13,
        "nome": "Viaduto da SP-225 sobre a Ferrovia Paulista (Itirapina)",
        "rodovia": "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)",
        "km_rodovia": "km 96,7 (estimado por calibração)",
        "municipio": "Itirapina",
        "curso_agua_ou_obstaculo": "Linha Tronco Ferrovia Paulista (Rumo Malha Paulista) e vale adjacente",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto extenso em múltiplos vãos de vigas pré-moldadas de concreto protendido sobre pilares em pórtico (pista dupla)",
        "ano_construcao_ou_duplicacao": "Implantação original DER-SP / duplicação SP-225 (anos 2000, Centrovias / atual Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção de juntas de dilatação em múltiplos vãos, aparelhos de apoio elastoméricos e gabarito ferroviário inferior.",
        "solucao_adotada_porque": "A transposição oblíqua da ferrovia ativa em Itirapina e o desnível topográfico exigiram viaduto longo (até ~274 m na pista mapeada) com pré-moldados protendidos para evitar interdição ferroviária durante a obra.",
        "confianca_dados": "verificado",
        "notas": "Segunda maior extensão mapeada no OSM em toda a rota (274,1 m em uma pista e 52,4 m no segmento estritamente sobre a ferrovia na pista paralela, refletindo heterogeneidade de mapeamento OSM nas rampas de aproximação).",
    },
    {
        "match_km": 66.29,
        "nome": "Viaduto sobre o Ramal Ferroviário Itirapina–Panorama (Brotas)",
        "rodovia": "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)",
        "km_rodovia": "km 128,9 (estimado por calibração)",
        "municipio": "Brotas",
        "curso_agua_ou_obstaculo": "Ramal Ferroviário Itirapina–Panorama (antiga Cia. Paulista)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas de concreto protendido (pista dupla, 2 obras paralelas)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (Centrovias, início anos 2000; atual Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção rotineira de juntas, guarda-rodas e drenagem superficial (NBR 9452).",
        "solucao_adotada_porque": "Passagem superior sobre faixa ferroviária histórica com vão aproximado de 43 m para garantir gabarito e ângulo de esconsidade adequados.",
        "confianca_dados": "verificado",
        "notas": "Localizado no contorno rodoviário de Brotas, pouco antes do acesso principal da cidade e da travessia do Rio Jacaré-Pepira.",
    },
    {
        "match_km": 68.58,
        "nome": "Ponte sobre o Córrego da Lagoa Seca (SP-225 — Brotas)",
        "rodovia": "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)",
        "km_rodovia": "km 131,2 (estimado por calibração)",
        "municipio": "Brotas",
        "curso_agua_ou_obstaculo": "Córrego da Lagoa Seca",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Ponte em vigas de concreto protendido pré-moldado (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (anos 2000, Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Controle de erosão em encontros, limpeza de drenagem e inspeção de juntas.",
        "solucao_adotada_porque": "Vão único ou em 2 tramos (~28,4 m) padronizado em pré-moldados para agilizar a duplicação da SP-225.",
        "confianca_dados": "estimado_satelite_osm",
        "notas": "Travessia hídrica em pista dupla no município de Brotas (sub-bacia do Jacaré-Pepira).",
    },
    {
        "match_km": 79.42,
        "nome": "Ponte sobre o Rio Jacaré-Pepira (SP-225 — Brotas)",
        "rodovia": "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)",
        "km_rodovia": "km 142,0 (verificado)",
        "municipio": "Brotas",
        "curso_agua_ou_obstaculo": "Rio Jacaré-Pepira",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Ponte em múltiplos vãos de vigas pré-moldadas de concreto protendido sobre pilares de concreto armado (pista dupla — 2 pontes paralelas)",
        "ano_construcao_ou_duplicacao": "Ponte original reforçada/alargada + obra paralela na duplicação SP-225 (Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188 — reforçada/duplicada)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Monitoramento de solapamento de pilares no leito do Rio Jacaré-Pepira, manutenção de juntas de dilatação e inspeção especial quinquenal (NBR 9452).",
        "solucao_adotada_porque": "A extensa várzea e a calha do Rio Jacaré-Pepira (~191 m de travessia) tornam ideal uma sequência modular de vãos isostáticos/contínuos em vigas protendidas pré-moldadas, minimizando escoramento no rio preservado.",
        "confianca_dados": "verificado",
        "notas": "Principal travessia hídrica entre Itirapina e Jaú (km 142 da SP-225, ~190,8 m na pista oeste e 178,4 m na pista leste no OSM). Rio ícone do ecoturismo de Brotas; a praça de pedágio de Dois Córregos situa-se logo adiante no km 143+800.",
    },
    {
        "match_km": 97.02,
        "nome": "Viaduto de Acesso a Dois Córregos (Via Dr. Fernando de Oliveira Simões — SP-225)",
        "rodovia": "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)",
        "km_rodovia": "km 159,6 (estimado por calibração)",
        "municipio": "Dois Córregos",
        "curso_agua_ou_obstaculo": "Via de Acesso Doutor Fernando de Oliveira Simões (acesso principal a Dois Córregos)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto rodoviário em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção de juntas, guarda-rodas e sinalização de gabarito vertical na passagem inferior.",
        "solucao_adotada_porque": "Eliminação de cruzamento em nível no principal acesso urbano de Dois Córregos (~35,5 m em pista dupla).",
        "confianca_dados": "verificado",
        "notas": "Dispositivo principal de ligação entre a SP-225 e a área urbana de Dois Córregos.",
    },
    {
        "match_km": 115.25,
        "nome": "Viaduto do Entroncamento SP-225 / SP-255 (Acesso Leste de Jaú)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Entroncamento Jaú)",
        "km_rodovia": "km 177,5 (estimado por calibração)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Entroncamento Rod. Eng. Paulo Nilo Romano (SP-225) / Rod. Com. João Ribeiro de Barros (SP-255)",
        "orgao_concessionaria": "Arteris ViaPaulista / Eixo SP (interface de concessões)",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto de interconexão em vigas pré-moldadas de concreto protendido (pista dupla)",
        "ano_construcao_ou_duplicacao": "Implantação do Contorno Rodoviário de Jaú / duplicação (anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção de juntas de dilatação, aparelhos de apoio e reparos de pavimento nas lajes de aproximação.",
        "solucao_adotada_porque": "Obra de ~74 m em esconsidade acentuada para separar em dois níveis dois grandes corredores rodoviários paulistas (SP-225 e SP-255).",
        "confianca_dados": "verificado",
        "notas": "Marca o início do trecho concorrente pelo Contorno Rodoviário Antônio Prado Galvão de Barros em Jaú (onde também converge a rota alternativa vinda de Araraquara pela SP-255).",
    },
    {
        "match_km": 116.32,
        "nome": "Viaduto Antônio Manoel Caseiro (Contorno de Jaú — SP-255/SP-225)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Contorno Rodoviário Antônio Prado Galvão de Barros)",
        "km_rodovia": "km 178,9 (verificado)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Via arterial secundária de acesso urbano a Jaú",
        "orgao_concessionaria": "Arteris ViaPaulista (interface Eixo SP)",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto urbano-rodoviário em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Contorno de Jaú (início dos anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Conservação de juntas, drenagem e proteção contra colisões em pilares centrais.",
        "solucao_adotada_porque": "Transposição de acesso urbano de Jaú (~50,4 m) mantendo velocidade diretriz rodoviária no contorno.",
        "confianca_dados": "verificado",
        "notas": "Integra a sequência de 5 OAEs do Contorno Rodoviário Antônio Prado Galvão de Barros (Jaú).",
    },
    {
        "match_km": 117.14,
        "nome": "Viaduto Irmãos Carinhato (Av. Adelina Malpelli Sanzovo — Contorno de Jaú)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Contorno Rodoviário Antônio Prado Galvão de Barros)",
        "km_rodovia": "km 179,5 (verificado)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Avenida Adelina Malpelli Sanzovo / Rua Fernando Almeida Prado Júnior",
        "orgao_concessionaria": "Arteris ViaPaulista (interface Eixo SP)",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto rodoviário em concreto protendido pré-moldado (pista dupla)",
        "ano_construcao_ou_duplicacao": "Contorno de Jaú (início dos anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Manutenção preventiva de juntas, drenos e revestimento asfáltico.",
        "solucao_adotada_porque": "Passagem superior de ~38,5 m sobre avenida urbana de Jaú para segregar tráfego local e rodoviário.",
        "confianca_dados": "verificado",
        "notas": "Denominação oficial confirmada em registros viários do Contorno de Jaú (km 179,5).",
    },
    {
        "match_km": 118.22,
        "nome": "Ponte sobre o Rio Jaú / Trevo Ides Baptista Gatto (Contorno de Jaú)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Contorno Rodoviário Antônio Prado Galvão de Barros)",
        "km_rodovia": "km 180,5 (verificado)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Rio Jaú e alça viária marginal (Trevo Ides Baptista Gatto)",
        "orgao_concessionaria": "Arteris ViaPaulista (interface Eixo SP)",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Ponte-viaduto em múltiplos vãos de vigas pré-moldadas de concreto protendido sobre pilares de concreto armado (pista dupla)",
        "ano_construcao_ou_duplicacao": "Contorno de Jaú (início dos anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Monitoramento de fundações na várzea do Rio Jaú, drenagem pluvial e juntas elastoméricas (NBR 9452).",
        "solucao_adotada_porque": "A transposição simultânea da calha do Rio Jaú e de vias marginais exigiu estrutura contínua/modular de ~119,4 m em pista dupla.",
        "confianca_dados": "verificado",
        "notas": "Quarta maior OAE da rota (~119,4 m na pista principal e 116,5 m na pista paralela no OSM), no km 180,5 do Contorno de Jaú.",
    },
    {
        "match_km": 119.87,
        "nome": "Viaduto Giordano Sanzovo (Rua João Ávila Franco — Contorno de Jaú)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Contorno Rodoviário Antônio Prado Galvão de Barros)",
        "km_rodovia": "km 181,3 (verificado)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Rua João Ávila Franco / Rua Léo Araújo de Melo",
        "orgao_concessionaria": "Arteris ViaPaulista (interface Eixo SP)",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Contorno de Jaú (início dos anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção periódica NBR 9452 de juntas, aparelhos de apoio e contenções de aterro.",
        "solucao_adotada_porque": "Passagem superior (~41,2 m) garantindo continuidade urbana dos bairros periféricos de Jaú sob o contorno.",
        "confianca_dados": "verificado",
        "notas": "Denominação oficial registrada no Contorno de Jaú (km 181,3).",
    },
    {
        "match_km": 120.88,
        "nome": "Viaduto Eugênio Espricigo (Av. Caetano Perlati — Contorno de Jaú)",
        "rodovia": "SP-255 / SP-225 / BR-369 (Contorno Rodoviário Antônio Prado Galvão de Barros)",
        "km_rodovia": "km 182,0 (verificado)",
        "municipio": "Jaú",
        "curso_agua_ou_obstaculo": "Avenida Caetano Perlati / Av. Inácio Curi / Av. Ver. Manoel Galvão",
        "orgao_concessionaria": "Arteris ViaPaulista / Eixo SP (transição para SP-225 oeste)",
        "largura_m": 22.8,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Contorno de Jaú (início dos anos 2000)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Manutenção de juntas, guarda-rodas e controle de recalque nas lajes de transição.",
        "solucao_adotada_porque": "Passagem superior (~37,5 m) na saída oeste de Jaú, fechando o anel rodoviário rumo à SP-225/Pederneiras.",
        "confianca_dados": "verificado",
        "notas": "Último grande viaduto do Contorno de Jaú antes da retomada do trecho exclusivo da SP-225 sentido Pederneiras/Bauru.",
    },
    {
        "match_km": 137.59,
        "nome": "Ponte Prefeito Michel Neme (Ponte sobre o Rio Tietê — SP-225 Jaú–Pederneiras)",
        "rodovia": "SP-225 / BR-369 (Rodovia Comandante João Ribeiro de Barros)",
        "km_rodovia": "km 199,8 (verificado — ALESP / DER-SP / Marinha km 25,2 da carta)",
        "municipio": "Divisa Jaú / Pederneiras",
        "curso_agua_ou_obstaculo": "Rio Tietê / Reservatório de Bariri (Hidrovia Tietê-Paraná)",
        "orgao_concessionaria": "Eixo SP (rodovia) / Departamento Hidroviário-SEMIL e Marinha do Brasil-CFTP (hidrovia)",
        "extensao_m": 300.8,
        "largura_m": 23.6,
        "faixas": 4,
        "tipologia_estrutural": "Ponte rodoviária em concreto protendido em pista dupla (2 obras paralelas): vão central navegável em viga-caixão celular / balanço sucessivo (41 m no roteiro hidroviário original; ampliação até ~70 m na obra duplicada) + vãos de aproximação em vigas protendidas sobre tubulões/estacas submersas [reconstituído]",
        "ano_construcao_ou_duplicacao": "Ponte original DER-SP (interditada em dez/1997 após avarias/choques de barcaças; desmontada a partir de nov/2003); nova ponte duplicada entregue em set/2001 (Centrovias / atual Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188 — obra de 2001; original projetada sob TB-36)",
        "status_projeto": "reconstituido",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Plano prioritário NBR 9452: inspeção subaquática de fundações e dolfins/defensas anticolisão de comboios fluviais, substituição periódica de juntas de dilatação de grande movimentação, desobstrução de drenagem de tabuleiro e monitoramento de fissuração/protensão no vão navegável.",
        "solucao_adotada_porque": "A travessia da Hidrovia Tietê-Paraná sobre lâmina d'água profunda do Reservatório de Bariri exige pilares escassos, gabarito vertical mínimo de 7,4 m acima da cota 427,50 m.s.n.m. e vão navegável livre (>= 41 m a ~70 m), inviabilizando cimbramento convencional sobre o canal e impondo concreto protendido (balanço sucessivo / pré-moldado protendido) com proteção de pilares contra impacto de barcaças.",
        "confianca_dados": "verificado",
        "notas": "Grande OAE emblemática da rota São Carlos → Bauru (alvo do estudo de reconstituição estrutural preliminar da Frente 3). Extensão medida no OSM sobre o espelho d'água principal: 300,8 m (pista leste) e 297,0 m (pista oeste); registros de imprensa/obra de 2003 citam ~526 m considerando a travessia total com aproximações na calha do reservatório. A praça de pedágio de Jaú fica imediatamente antes, no km 199+400. A ponte ferroviária Ayrosa Galvão situa-se nas proximidades sobre o mesmo reservatório.",
    },
    {
        "match_km": 141.02,
        "nome": "Viaduto sobre a Rodovia Osni Mateus (SP-261 — Pederneiras)",
        "rodovia": "SP-225 / BR-369 (Rodovia Comandante João Ribeiro de Barros)",
        "km_rodovia": "km 203,2 (estimado por calibração)",
        "municipio": "Pederneiras",
        "curso_agua_ou_obstaculo": "Rodovia Osni Mateus (SP-261 — ligação Pederneiras / Macatuba / Lençóis Paulista)",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto rodoviário em vigas pré-moldadas de concreto protendido (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (inaugurada em set/2001 — Centrovias; atual Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção rotineira de juntas, aparelhos de apoio e sinalização de altura livre sobre a SP-261.",
        "solucao_adotada_porque": "Intersecção em dois níveis (~38,9 m) entre duas rodovias estaduais estratégicas (SP-225 e SP-261) logo após o Rio Tietê, atendendo ao acesso do polo multimodal de Pederneiras.",
        "confianca_dados": "verificado",
        "notas": "Localizado 3,4 km a oeste da Ponte Prefeito Michel Neme, próximo ao acesso ao Terminal Intermodal de Pederneiras (Hidrovia Tietê-Paraná + ferrovia + rodovia).",
    },
    {
        "match_km": 142.54,
        "nome": "Viaduto sobre Av. Vicentina Martins Dário / Estrada Saltino (Pederneiras)",
        "rodovia": "SP-225 / BR-369 (Rodovia Comandante João Ribeiro de Barros)",
        "km_rodovia": "km 204,7 (estimado por calibração)",
        "municipio": "Pederneiras",
        "curso_agua_ou_obstaculo": "Avenida Vicentina Martins Dário / Estrada Saltino",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (set/2001 — Centrovias / atual Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Manutenção periódica de juntas, drenagem e guarda-rodas (NBR 9452).",
        "solucao_adotada_porque": "Passagem superior (~30,2 m) no acesso urbano principal de Pederneiras (próximo ao km 205, onde ocorreu a cerimônia de entrega da duplicação em 2001).",
        "confianca_dados": "verificado",
        "notas": "Região do km 205 da SP-225, marco da solenidade de inauguração da duplicação Jaú–Pederneiras–Bauru em setembro de 2001.",
    },
    {
        "match_km": 148.39,
        "nome": "Viaduto sobre a Rodovia Vicinal João dos Santos (Pederneiras)",
        "rodovia": "SP-225 / BR-369 (Rodovia Comandante João Ribeiro de Barros)",
        "km_rodovia": "km 210,6 (estimado por calibração)",
        "municipio": "Pederneiras",
        "curso_agua_ou_obstaculo": "Rodovia Vicinal João dos Santos",
        "orgao_concessionaria": "Eixo SP",
        "largura_m": 23.0,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto em vigas pré-moldadas protendidas (pista dupla)",
        "ano_construcao_ou_duplicacao": "Duplicação SP-225 (2001 — Centrovias / Eixo SP)",
        "classe_carga_estimada": "TB-45 (NBR 7188)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção rotineira NBR 9452 de juntas e taludes dos encontros.",
        "solucao_adotada_porque": "Separação em nível (~33,4 m) de vicinal agrícola de escoamento sucroenergético em Pederneiras.",
        "confianca_dados": "verificado",
        "notas": "Pista dupla (4 faixas) em excelente padrão geométrico na SP-225.",
    },
    {
        "match_km": 172.29,
        "nome": "Viaduto da Avenida Rodrigues Alves sobre a SP-300 (Rodovia Marechal Rondon — Bauru)",
        "rodovia": "Av. Rodrigues Alves / SPA 228/225 sobre SP-300 (Rodovia Marechal Rondon)",
        "km_rodovia": "Acesso urbano de Bauru (cruzamento SP-300 km ~338)",
        "municipio": "Bauru",
        "curso_agua_ou_obstaculo": "Rodovia Marechal Rondon (SP-300) e vias marginais de Bauru",
        "orgao_concessionaria": "ViaRondon (SP-300) / Prefeitura de Bauru (Emdurb) — interface com Eixo SP (SPA 228/225)",
        "largura_m": 21.0,
        "faixas": 4,
        "tipologia_estrutural": "Viaduto urbano-rodoviário em múltiplos vãos de concreto protendido (pista dupla — 2 tabuleiros paralelos)",
        "ano_construcao_ou_duplicacao": "Implantação original SP-300/acesso Bauru com reformas e adequações recentes de marginais (ViaRondon)",
        "classe_carga_estimada": "TB-45 (NBR 7188 — corredor de acesso pesado a Bauru)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 3,
        "previsao_manutencao": "Reabilitação periódica de juntas de dilatação, pavimentação sob alto VDM urbano-rodoviário e acompanhamento de reformas de marginais da SP-300.",
        "solucao_adotada_porque": "Transposição longa (~164,4 m no OSM) sobre o eixo expresso da SP-300 e suas marginais, ligando a chegada da SP-225 diretamente ao eixo estrutural central da Av. Rodrigues Alves (próximo à bacia do Rio Bauru).",
        "confianca_dados": "verificado",
        "notas": "Terceira maior OAE da rota (~164,4 m pista sentido centro e 158,8 m pista sentido rodovia no OSM). Alvo recorrente de intervenções da ViaRondon em conjunto com a Emdurb nas obras das vias marginais da SP-300 em Bauru.",
    },
]


def infer_municipality(km_rota: float, lat: float, lon: float) -> str:
    if km_rota < 20.0:
        return "São Carlos"
    if km_rota < 21.5:
        return "Divisa São Carlos / Itirapina"
    if km_rota < 50.0:
        return "Itirapina"
    if km_rota < 84.0:
        return "Brotas"
    if km_rota < 106.0:
        return "Dois Córregos"
    if km_rota < 137.0:
        return "Jaú"
    if km_rota < 138.5:
        return "Divisa Jaú / Pederneiras"
    if km_rota < 156.0:
        return "Pederneiras"
    return "Bauru"


def estimate_highway_km(km_rota: float, refs: list[str], names: list[str]) -> tuple[str, str, str]:
    ref_str = ";".join(refs)
    name_str = " ".join(names)
    if "SP-310" in ref_str:
        km_est = round(214.0 + (20.62 - km_rota), 1)
        conc = "EcoNoroeste" if km_est > 227.8 else "Eixo SP"
        return "SP-310 / BR-364 (Rodovia Washington Luís)", f"km {km_est:.1f} (estimado por calibração)".replace(".", ","), conc
    if "SP-255" in ref_str or "Contorno" in name_str:
        km_est = round(180.5 + (km_rota - 118.22), 1)
        return "SP-255 / SP-225 / BR-369 (Contorno de Jaú)", f"km {km_est:.1f} (estimado por calibração)".replace(".", ","), "Arteris ViaPaulista (interface Eixo SP)"
    if "SP-225" in ref_str:
        if km_rota < 118.0:
            km_est = round(142.0 + (km_rota - 79.42), 1)
            rod = "SP-225 / BR-369 (Rodovia Engenheiro Paulo Nilo Romano)"
        else:
            km_est = round(199.8 + (km_rota - 137.59), 1)
            rod = "SP-225 / BR-369 (Rodovia Comandante João Ribeiro de Barros)"
        return rod, f"km {km_est:.1f} (estimado por calibração)".replace(".", ","), "Eixo SP"
    if km_rota < 5.0:
        return "Via Urbana (São Carlos)", "Trecho urbano", "Prefeitura Municipal de São Carlos"
    return "Via Urbana (Bauru)", "Trecho urbano", "Prefeitura Municipal de Bauru"


def find_override(km_rota: float) -> dict[str, Any] | None:
    best = None
    best_diff = 0.65
    for ov in CURATED_OVERRIDES:
        diff = abs(km_rota - ov["match_km"])
        if diff < best_diff:
            best_diff = diff
            best = ov
    return best


def enrich_cluster(idx: int, c: dict[str, Any]) -> dict[str, Any]:
    km_rota = c["km_rota"]
    lat = c["lat"]
    lon = c["lon"]
    ext_osm = c["extensao_osm_m"]
    sv_url, sat_url = make_urls(lat, lon)

    rodovia, km_rodovia, concessionaria = estimate_highway_km(km_rota, c["refs"], c["names"])
    municipio = infer_municipality(km_rota, lat, lon)

    # Identifica obstaculo a partir do contexto OSM
    water = [w for w in c["waterways"] if not w.startswith("waterway:")]
    water_generic = [w for w in c["waterways"] if w.startswith("waterway:")]
    rail = [r for r in c["railways"] if not r.startswith("railway:")]
    cross_named = [r for r in c["crossing_roads"] if r not in {"primary", "secondary", "tertiary", "unclassified", "residential"}]
    cross_generic = [r for r in c["crossing_roads"] if r in {"primary", "secondary", "tertiary", "unclassified", "residential"}]

    if water:
        obstaculo = ", ".join(water)
        kind = "Ponte"
        short_obs = obstaculo
    elif rail:
        obstaculo = f"Linha férrea ({', '.join(rail)})"
        kind = "Viaduto"
        short_obs = f"Linha Férrea ({', '.join(rail)})"
    elif cross_named:
        obstaculo = f"Passagem sobre {', '.join(cross_named[:2])}"
        kind = "Viaduto"
        short_obs = cross_named[0]
    elif water_generic:
        obstaculo = "Córrego tributário sem denominação oficial no OSM (sub-bacia local)"
        kind = "Ponte"
        short_obs = "Córrego Tributário"
    elif cross_generic:
        tipo_via = {
            "primary": "rodovia / acesso principal",
            "secondary": "via de acesso secundário",
            "tertiary": "estrada vicinal / terciária",
            "unclassified": "estrada vicinal rural",
            "residential": "via urbana local",
        }
        short_map = {
            "primary": "Acesso Principal",
            "secondary": "Acesso Secundário",
            "tertiary": "Estrada Vicinal",
            "unclassified": "Estrada Vicinal Rural",
            "residential": "Via Urbana",
        }
        obstaculo = f"Passagem sobre {tipo_via.get(cross_generic[0], 'via transversal')}"
        kind = "Viaduto"
        short_obs = short_map.get(cross_generic[0], "Via Transversal")
    else:
        obstaculo = "Passagem inferior rural / dispositivo viário ou talvegue (identificado via OSM/satélite)"
        kind = "Viaduto"
        short_obs = "Passagem Inferior / Talvegue"

    is_dual = c["pista_dupla"] or ("SP-310" in rodovia or "SP-225" in rodovia or "SP-255" in rodovia)
    faixas = c["lanes_osm"] if c["lanes_osm"] else (4 if is_dual else 2)
    if is_dual and faixas < 4:
        faixas = 4
    largura_m = 23.0 if faixas >= 4 else 11.5

    if kind == "Ponte" and ext_osm < 20.0:
        tipologia = "Ponte curta / galeria celular em concreto armado (pista dupla)" if is_dual else "Ponte curta em concreto armado"
        solucao = f"Vão reduzido ({ext_osm:.1f} m) permite tabuleiro rígido ou galeria celular em concreto armado com baixo custo de manutenção."
    elif ext_osm >= 60.0:
        tipologia = "OAE em múltiplos vãos de vigas pré-moldadas de concreto protendido sobre pilares de concreto armado (pista dupla)"
        solucao = f"Extensão elevada ({ext_osm:.1f} m) favorece modulação em vigas protendidas pré-moldadas para reduzir escoramento e prazo executivo."
    else:
        tipologia = "OAE em vigas pré-moldadas de concreto protendido (pista dupla — 2 tabuleiros paralelos)" if is_dual else "OAE em vigas de concreto armado/protendido"
        solucao = f"Vão intermediário ({ext_osm:.1f} m) típico do padrão DER-SP/concessionárias, resolvido em vigas pré-moldadas sobre encontros em aterro reforçado."

    km_short = km_rodovia.split(" (")[0]
    rod_short = rodovia.split(" ")[0]
    nome_default = f"{kind} sobre {short_obs} ({rod_short} {km_short} — {municipio})"

    props: dict[str, Any] = {
        "id": f"sc-bauru-{idx:02d}",
        "nome": nome_default,
        "rodovia": rodovia,
        "km_rodovia": km_rodovia,
        "km_rota": km_rota,
        "municipio": municipio,
        "curso_agua_ou_obstaculo": obstaculo,
        "orgao_concessionaria": concessionaria,
        "extensao_m": ext_osm,
        "largura_m": largura_m,
        "faixas": faixas,
        "tipologia_estrutural": tipologia,
        "ano_construcao_ou_duplicacao": (
            "Duplicação SP-310 (décadas de 1970–1980; modernizações Eixo SP)"
            if "SP-310" in rodovia
            else "Duplicação SP-225 (início dos anos 2000 — Centrovias; gestão atual Eixo SP)"
        ),
        "classe_carga_estimada": "TB-45 (NBR 7188 — rodovia estadual concessionada)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 4,
        "previsao_manutencao": "Inspeção rotineira anual (NBR 9452), substituição periódica de juntas de dilatação, limpeza de drenagem e monitoramento de taludes/encontros.",
        "solucao_adotada_porque": solucao,
        "confianca_dados": "estimado_satelite_osm",
        "street_view_url": sv_url,
        "satellite_3d_url": sat_url,
        "lat": lat,
        "lon": lon,
        "notas": f"Extraída automaticamente via Overpass OSM (ways {c['osm_ids']}; {c['pistas_agrupadas']} pista(s) mapeada(s) como bridge no OSM; extensão geodésica OSM = {ext_osm:.1f} m).",
        "adjacente_tiete": False,
        "pista_dupla": is_dual,
        "pistas_agrupadas_osm": c["pistas_agrupadas"],
        "extensao_osm_m": ext_osm,
        "osm_ids": c["osm_ids"],
    }

    ov = find_override(km_rota)
    if ov:
        for k, v in ov.items():
            if k != "match_km":
                props[k] = v

    return {
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [lon, lat]},
        "properties": props,
    }


def build_campos_salles_feature(cs_ways: list[dict[str, Any]]) -> dict[str, Any]:
    # Usa a coordenada real do OSM way 211561513 ("Ponte Campos Salles") se capturado
    lat, lon = -22.500032, -48.561235
    osm_ids = [211561513, 211561509]
    ext_osm = 162.1
    for w in cs_ways:
        tags = w.get("tags", {})
        if "Campos Salles" in tags.get("name", ""):
            lat = w.get("lat") or lat
            lon = w.get("lon") or lon
            ext_osm = w.get("length_m") or ext_osm
            osm_ids = [w["osm_id"]]
            break

    sv_url, sat_url = make_urls(lat, lon)
    props = {
        "id": "tiete-adj-campos-salles",
        "nome": "Ponte Campos Salles (Ponte dos Arcos — Barra Bonita / Igaraçu do Tietê)",
        "rodovia": "Ligação Urbana / Acesso Histórico Barra Bonita – Igaraçu do Tietê (fora do eixo SP-225)",
        "km_rodovia": "Adjacente (~27 km a montante na calha do Rio Tietê / ~26 km ao sul de Jaú)",
        "km_rota": None,
        "municipio": "Divisa Barra Bonita / Igaraçu do Tietê",
        "curso_agua_ou_obstaculo": "Rio Tietê (trecho turístico / eclusa de Barra Bonita)",
        "orgao_concessionaria": "Prefeituras de Barra Bonita e Igaraçu do Tietê / CONDEPHAAT (Patrimônio Tombado)",
        "extensao_m": 149.6,
        "largura_m": 6.4,
        "faixas": 2,
        "tipologia_estrutural": "Treliça metálica alemã (MAN — Maschinenfabrik Augsburg-Nürnberg) em 3 vãos fixos com vigas semi-parabólicas de 45 m (altura ~6,33 m ao centro) + vão central levadiço ('alçapão') de 12 m sobre pilares de alvenaria/concreto",
        "ano_construcao_ou_duplicacao": "Inaugurada em 05/03/1915 (idealizada por Campos Salles em 1911; tombada pelo CONDEPHAAT em dez/2015)",
        "classe_carga_estimada": "Restrita a veículos leves e pedestres (preservação patrimonial; concebida para cargas de 1915)",
        "status_projeto": "falta-projeto",
        "nota_sgo_estimada": 3,
        "previsao_manutencao": "Conservação patrimonial contínua: tratamento anticorrosivo e pintura da treliça metálica rebitada, inspeção de rebites/chapas de nó, restrição rigorosa de peso e monitoramento de pilares históricos.",
        "solucao_adotada_porque": "Em 1911–1915 o Rio Tietê não possuía barragens nem eclusas e sofria grandes cheias; a estrutura metálica importada da Alemanha (MAN) com trecho central levadiço ('alçapão' de 12 m) substituiu balsas precárias, escoou o café regional até as ferrovias e preservou a navegação de vapores.",
        "confianca_dados": "verificado",
        "street_view_url": sv_url,
        "satellite_3d_url": sat_url,
        "lat": round(lat, 6),
        "lon": round(lon, 6),
        "notas": f"Ponto de interesse histórico e técnico adjacente no Rio Tietê (marcado com adjacente_tiete=true) incluído na investigação sobre as lendas de pontes do Tietê contadas na região Jaú–Bauru–Barra Bonita. Extensão oficial documentada = 149,6 m (OSM way principal = {ext_osm:.1f} m). Campos Salles faleceu em 1913 antes da inauguração; não há registro histórico de suicídio de engenheiro nesta obra.",
        "adjacente_tiete": True,
        "pista_dupla": False,
        "pistas_agrupadas_osm": 1,
        "extensao_osm_m": ext_osm,
        "osm_ids": osm_ids,
    }
    return {
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [round(lon, 6), round(lat, 6)]},
        "properties": props,
    }


def validate_bridges_geojson(fc: dict[str, Any]) -> None:
    assert fc.get("type") == "FeatureCollection", "GeoJSON raiz deve ser FeatureCollection"
    feats = fc.get("features", [])
    assert len(feats) > 0, "FeatureCollection nao pode estar vazia"
    valid_status = {"projeto-oficial", "reconstituido", "falta-projeto"}
    valid_conf = {"verificado", "estimado_satelite_osm"}
    seen_ids = set()

    for f in feats:
        props = f["properties"]
        for key in REQUIRED_BRIDGE_PROPERTIES:
            assert key in props, f"Propriedade obrigatoria ausente: {key} em {props.get('id')}"
        assert props["id"] not in seen_ids, f"ID duplicado: {props['id']}"
        seen_ids.add(props["id"])
        assert props["status_projeto"] in valid_status, f"status_projeto invalido: {props['status_projeto']}"
        assert props["confianca_dados"] in valid_conf, f"confianca_dados invalido: {props['confianca_dados']}"
        assert isinstance(props["adjacente_tiete"], bool), "adjacente_tiete deve ser bool"
        assert props["street_view_url"].startswith("https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=")
        assert props["satellite_3d_url"].startswith("https://www.google.com/maps/@")
        assert f["geometry"]["type"] == "Point"


def build_and_save_bridges_geojson(raw_dump: dict[str, Any]) -> dict[str, Any]:
    clusters = raw_dump["clusters"]
    cs_ways = raw_dump.get("campos_salles_osm", [])

    features = [enrich_cluster(idx, c) for idx, c in enumerate(clusters, start=1)]
    features.append(build_campos_salles_feature(cs_ways))

    route_count = sum(1 for f in features if not f["properties"]["adjacente_tiete"])
    adj_count = sum(1 for f in features if f["properties"]["adjacente_tiete"])
    verif_count = sum(1 for f in features if f["properties"]["confianca_dados"] == "verificado")

    bridges_fc = {
        "type": "FeatureCollection",
        "name": "rota_sc_bauru_bridges",
        "metadata": {
            "descricao": "Inventário georreferenciado real das OAEs (pontes e viadutos) da rota São Carlos (EESC-USP) → Bauru (SP-310 → SP-225), acrescido da Ponte Campos Salles (ponto histórico adjacente no Rio Tietê).",
            "rota_referencia_km": raw_dump["route_summary"]["distancia_km"],
            "total_features": len(features),
            "total_oaes_na_rota": route_count,
            "total_adjacentes_tiete": adj_count,
            "total_confianca_verificada": verif_count,
            "total_confianca_estimado_satelite_osm": len(features) - verif_count,
            "fontes": [
                "OSRM (OpenStreetMap Routing Machine)",
                "Overpass API / OpenStreetMap",
                "DER-SP / ARTESP / Eixo SP / Arteris ViaPaulista / EcoNoroeste / ViaRondon",
                "Marinha do Brasil (Capitania Fluvial do Tietê-Paraná - Roteiro da Hidrovia Tietê-Paraná)",
                "CONDEPHAAT / Prefeitura de Barra Bonita",
            ],
            "gerado_em": datetime.now(timezone.utc).isoformat(),
        },
        "features": features,
    }
    validate_bridges_geojson(bridges_fc)

    out_path = DATA_DIR / "rota_sc_bauru_bridges.geojson"
    out_path.write_text(json.dumps(bridges_fc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[OK] Salvo e validado: {out_path} "
        f"({route_count} OAEs na rota + {adj_count} adjacente no Tietê = {len(features)} features; "
        f"{verif_count} verificadas)"
    )
    return bridges_fc


def main() -> None:
    parser = argparse.ArgumentParser(description="Coleta OSRM + Overpass e gera GeoJSONs da rota SC -> Bauru.")
    parser.add_argument(
        "--from-raw",
        action="store_true",
        help="Reutiliza o cache bruto recente em data/rota_sc_bauru_bridges_raw.json sem consultar Overpass novamente.",
    )
    args = parser.parse_args()

    raw_path = DATA_DIR / "rota_sc_bauru_bridges_raw.json"

    if args.from_raw and raw_path.exists():
        print(f"[Modo --from-raw] Lendo coleta bruta de {raw_path}...")
        raw_dump = json.loads(raw_path.read_text(encoding="utf-8"))
    else:
        _, main_coords, main_props = fetch_osrm_routes()
        cumdist_m = build_cumdist_m(main_coords)
        bridge_ways = fetch_overpass_bridges_by_bboxes(main_coords)
        kept_ways, rejected_ways = filter_on_route_ways(bridge_ways, main_coords, cumdist_m)
        clusters = cluster_bridges(kept_ways)
        context_ways = fetch_context_around_clusters(clusters)
        attach_context_to_clusters(clusters, context_ways)
        cs_ways_raw = fetch_campos_salles_osm()

        cs_info = []
        for w in cs_ways_raw:
            geom = w.get("geometry", [])
            coords = [[p["lon"], p["lat"]] for p in geom]
            cs_info.append(
                {
                    "osm_id": w["id"],
                    "tags": w.get("tags", {}),
                    "length_m": round(polyline_length_m(coords), 1) if len(coords) >= 2 else 0.0,
                    "lat": round(geom[len(geom) // 2]["lat"], 6) if geom else None,
                    "lon": round(geom[len(geom) // 2]["lon"], 6) if geom else None,
                }
            )

        raw_dump = {
            "route_summary": main_props,
            "total_overpass_bridge_ways": len(bridge_ways),
            "kept_ways_count": len(kept_ways),
            "rejected_ways_count": len(rejected_ways),
            "clusters_count": len(clusters),
            "clusters": clusters,
            "campos_salles_osm": cs_info,
        }
        raw_path.write_text(json.dumps(raw_dump, ensure_ascii=False, indent=2), encoding="utf-8")

    bridges_fc = build_and_save_bridges_geojson(raw_dump)

    print("\n=== INVENTÁRIO FINAL DE OAEs (rota_sc_bauru_bridges.geojson) ===")
    for feat in bridges_fc["features"]:
        p = feat["properties"]
        km_txt = f"{p['km_rota']:6.2f}" if p["km_rota"] is not None else "  ADJ "
        print(
            f"{p['id']:24s} | km_rota={km_txt} | ext={p['extensao_m']:6.1f}m | "
            f"conf={p['confianca_dados']:21s} | status={p['status_projeto']:13s} | {p['nome']}"
        )


if __name__ == "__main__":
    main()
