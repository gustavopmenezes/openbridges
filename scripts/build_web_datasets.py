"""Gera versões leves dos datasets volumosos (DNIT VGeo e PNCP) para o portal web estático."""

from __future__ import annotations

import json
import os
import re
from collections import Counter
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
OAE_CODE_RE = re.compile(r"^OAE(\d{3})([A-Z]{2})")


def _fix_mojibake(val: object) -> str:
    s = str(val or "").strip()
    if "Ã" in s or "Â" in s:
        try:
            fixed = s.encode("latin-1").decode("utf-8")
            return fixed
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    return s


def build_dnit_vgeo_lite() -> dict:
    src_path = DATA_DIR / "dnit_vgeo_vw_oae.geojson"
    dst_path = DATA_DIR / "dnit_vgeo_lite.json"
    with src_path.open("r", encoding="utf-8") as fh:
        geojson = json.load(fh)

    uf_counts: Counter[str] = Counter()
    tipo_counts: Counter[str] = Counter()
    points: list[list] = []

    for feat in geojson.get("features", []):
        props = feat.get("properties") or {}
        geom = feat.get("geometry") or {}
        lat = props.get("Latitude")
        lon = props.get("Longitude")
        if lat is None or lon is None:
            coords = geom.get("coordinates") or []
            if coords and isinstance(coords[0], (list, tuple)):
                lon, lat = coords[0][0], coords[0][1]
            elif len(coords) >= 2:
                lon, lat = coords[0], coords[1]
        if lat is None or lon is None:
            continue

        cod_oae = _fix_mojibake(props.get("Codigo_OAE"))
        tipo = _fix_mojibake(props.get("Tipo_OAE") or "Não informado")
        m = OAE_CODE_RE.match(cod_oae)
        br = m.group(1) if m else ""
        uf = m.group(2) if m else "N/D"

        uf_counts[uf] += 1
        tipo_counts[tipo] += 1
        points.append([round(float(lat), 5), round(float(lon), 5), cod_oae, uf, br, tipo])

    payload = {
        "total": len(points),
        "uf_counts": dict(uf_counts.most_common()),
        "tipo_counts": dict(tipo_counts.most_common()),
        "fonte": "DNIT GeoServer VGeo (camada vgeo:vw_oae, WFS GetFeature)",
        "points": points,
    }
    with dst_path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
    return {"path": str(dst_path), "size_kb": dst_path.stat().st_size / 1024, "total": len(points)}


def _best_value(reg: dict) -> float:
    for key in ("valor_acumulado", "valor_global", "valor_total_homologado", "valor_total_estimado", "valor_inicial"):
        val = reg.get(key)
        if isinstance(val, (int, float)) and val > 0:
            return float(val)
    return 0.0


def _extract_list(obj: object) -> tuple[list, int]:
    if isinstance(obj, dict):
        lst = obj.get("lista")
        lst = lst if isinstance(lst, list) else []
        qty = obj.get("quantidade")
        return lst, int(qty) if isinstance(qty, int) else len(lst)
    if isinstance(obj, list):
        return obj, len(obj)
    return [], 0


def _slim_record(reg: dict) -> dict:
    orgao = reg.get("orgao") or {}
    fornecedor = reg.get("fornecedor") or {}
    arquivos_list, qtd_arquivos = _extract_list(reg.get("arquivos"))
    _, qtd_termos = _extract_list(reg.get("termos_aditivos"))
    arquivos = [
        {
            "titulo": a.get("titulo") or a.get("tipo_documento") or a.get("tipoDocumentoNome") or "Anexo",
            "tipo": a.get("tipo_documento") or a.get("tipoDocumentoNome") or "",
            "url": a.get("url_download") or a.get("url") or a.get("uri") or "",
        }
        for a in arquivos_list[:8]
        if isinstance(a, dict)
    ]
    return {
        "numero_controle_pncp": reg.get("numero_controle_pncp"),
        "tipo_registro": reg.get("tipo_registro"),
        "orgao_nome": orgao.get("nome") if isinstance(orgao, dict) else str(orgao),
        "esfera": orgao.get("esfera") if isinstance(orgao, dict) else None,
        "uf": reg.get("uf"),
        "municipio": reg.get("municipio"),
        "titulo": reg.get("titulo"),
        "objeto": (reg.get("objeto") or "")[:500],
        "modalidade": reg.get("modalidade"),
        "situacao": reg.get("situacao"),
        "valor_total_estimado": reg.get("valor_total_estimado"),
        "valor_total_homologado": reg.get("valor_total_homologado"),
        "valor_global": reg.get("valor_global"),
        "valor_acumulado": reg.get("valor_acumulado"),
        "data_publicacao_pncp": reg.get("data_publicacao_pncp"),
        "data_vigencia_inicio": reg.get("data_vigencia_inicio"),
        "data_vigencia_fim": reg.get("data_vigencia_fim"),
        "fornecedor_nome": fornecedor.get("nome") if isinstance(fornecedor, dict) else None,
        "fornecedor_cnpj": fornecedor.get("cnpj_cpf") if isinstance(fornecedor, dict) else None,
        "link_pncp": reg.get("link_pncp"),
        "enriquecido": bool(reg.get("enriquecido")),
        "qtd_arquivos": qtd_arquivos,
        "qtd_termos_aditivos": qtd_termos,
        "arquivos": arquivos,
    }


def build_pncp_web() -> dict:
    src_path = DATA_DIR / "licitacoes_oae_pncp.json"
    dst_path = DATA_DIR / "licitacoes_oae_pncp_web.json"
    with src_path.open("r", encoding="utf-8") as fh:
        raw = json.load(fh)

    regs = raw.get("registros") or []
    uf_counter: Counter[str] = Counter()
    esfera_counter: Counter[str] = Counter()
    tipo_counter: Counter[str] = Counter()
    soma_valores = 0.0

    for r in regs:
        uf = str(r.get("uf") or "N/D")
        uf_counter[uf] += 1
        tipo_counter[str(r.get("tipo_registro") or "outro")] += 1
        org = r.get("orgao") or {}
        if isinstance(org, dict) and org.get("esfera"):
            esfera_counter[str(org["esfera"])] += 1
        soma_valores += _best_value(r)

    enriched = [r for r in regs if r.get("enriquecido")]
    seen_ids = {r.get("numero_controle_pncp") for r in enriched}
    others = [r for r in regs if r.get("numero_controle_pncp") not in seen_ids]
    others.sort(key=lambda r: (_best_value(r), str(r.get("data_publicacao_pncp") or "")), reverse=True)

    selected = enriched + others[: max(0, 250 - len(enriched))]
    slimmed = [_slim_record(r) for r in selected]

    meta = raw.get("metadados") or {}
    payload = {
        "metadados": {
            "projeto": meta.get("projeto"),
            "coleta_inicio_utc": meta.get("coleta_inicio_utc"),
            "coleta_fim_utc": meta.get("coleta_fim_utc"),
            "endpoints": meta.get("endpoints"),
            "nota": "Subconjunto web (100 registros enriquecidos + 150 adicionais por maior valor/recentes) derivado de licitacoes_oae_pncp.json (2.011 registros).",
        },
        "resumo": {
            "total_registros": len(regs),
            "total_editais": tipo_counter.get("edital", 0),
            "total_contratos": tipo_counter.get("contrato", 0),
            "total_enriquecidos": len(enriched),
            "top_ufs": dict(uf_counter.most_common(12)),
            "por_esfera": dict(esfera_counter.most_common()),
            "soma_valores_informados_brl": round(soma_valores, 2),
        },
        "registros": slimmed,
    }
    with dst_path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
    return {"path": str(dst_path), "size_kb": dst_path.stat().st_size / 1024, "total": len(slimmed)}


if __name__ == "__main__":
    vgeo_info = build_dnit_vgeo_lite()
    pncp_info = build_pncp_web()
    print(json.dumps({"dnit_vgeo_lite": vgeo_info, "licitacoes_oae_pncp_web": pncp_info}, indent=2, ensure_ascii=False))
