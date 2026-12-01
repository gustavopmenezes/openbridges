"""Gera data/painel.json: market share (contratos PNCP), custos e pontos (DNIT VGeo + rota SC-Bauru)."""
import json, re, collections, statistics, pathlib
D = pathlib.Path(__file__).resolve().parent.parent / "data"
big = json.load(open(D/"licitacoes_oae_pncp.json", encoding="utf8"))["registros"]

def norm(n):
    n = re.sub(r"\s+", " ", (n or "").upper()).strip()
    return re.sub(r"[ .,-]*(LTDA|S/?A|EIRELI|ME|EPP)\.?$", "", n).strip()

import sys
ESTRITO = "--estrito" in sys.argv
OAE = re.compile(r"PONTE|VIADUTO|OBRA[S]? DE ARTE|OAES?|PASSARELA|PONTILH", re.I)
NAO = re.compile(r"TECNOLOGIA DA INFORMA|PAVIMENTA|DUPLICA|ADEQUA[CÇ][AÃ]O DE CAPACIDADE|RESTAURA[CÇ][AÃ]O COM MELHORAMENTOS|PAVIMENTO R[IÍ]GIDO|IMPLANTA[CÇ][AÃ]O DA RODOVIA", re.I)
contratos = [x for x in big if x.get("tipo_registro") == "contrato" and x.get("fornecedor") and (x.get("valor_global") or 0) > 0
             and not x.get("cancelado") and (x.get("relevancia_oae") or {}).get("relevante", True)
             and not re.search(r"TECNOLOGIA DA INFORMA", x.get("objeto") or "", re.I)
             and (not ESTRITO or (OAE.search(x.get("objeto") or "") and not NAO.search(x.get("objeto") or "")))]
tot = sum(x["valor_global"] for x in contratos)
by = collections.defaultdict(lambda: {"valor": 0.0, "n": 0, "ufs": set(), "cnpj": ""})
for x in contratos:
    k = norm(x["fornecedor"].get("nome")); b = by[k]
    b["valor"] += x["valor_global"]; b["n"] += 1; b["ufs"].add(x.get("uf") or "?"); b["cnpj"] = x["fornecedor"].get("cnpj_cpf", "")
rank = sorted(by.items(), key=lambda kv: -kv[1]["valor"])
top = [{"nome": k, "valor": round(v["valor"], 2), "n": v["n"], "share": v["valor"]/tot, "ufs": sorted(v["ufs"]), "cnpj": v["cnpj"]} for k, v in rank[:20]]
vals = sorted(by.values(), key=lambda v: -v["valor"])
hhi = sum((v["valor"]/tot*100)**2 for v in vals)
cr4 = sum(v["valor"] for v in vals[:4])/tot; cr10 = sum(v["valor"] for v in vals[:10])/tot

uf = collections.defaultdict(lambda: [0.0, 0]); esf = collections.defaultdict(lambda: [0.0, 0]); cat = collections.defaultdict(lambda: [0.0, 0])
for x in contratos:
    uf[x.get("uf") or "?"][0] += x["valor_global"]; uf[x.get("uf") or "?"][1] += 1
    e = (x.get("orgao") or {}).get("esfera") or "?"; esf[e][0] += x["valor_global"]; esf[e][1] += 1
    for c in ((x.get("relevancia_oae") or {}).get("categorias") or ["outros"])[:1]:
        cat[c][0] += x["valor_global"]; cat[c][1] += 1
valores = [x["valor_global"] for x in contratos]
faixas = [(0, 1e5), (1e5, 5e5), (5e5, 1e6), (1e6, 5e6), (5e6, 2e7), (2e7, 1e8), (1e8, 1e13)]
hist = [{"de": a, "ate": b, "n": sum(a <= v < b for v in valores)} for a, b in faixas]
# desconto homologado x estimado nos editais
desc = [1 - x["valor_total_homologado"]/x["valor_total_estimado"] for x in big
        if (x.get("valor_total_estimado") or 0) > 0 and (x.get("valor_total_homologado") or 0) > 0
        and 0 < x["valor_total_homologado"] <= x["valor_total_estimado"]*1.5]
maiores = sorted(contratos, key=lambda x: -x["valor_global"])[:15]
maiores = [{"fornecedor": norm(x["fornecedor"]["nome"]), "valor": x["valor_global"], "uf": x.get("uf"), "orgao": (x.get("orgao") or {}).get("nome"),
            "objeto": re.sub(r"\s+", " ", x.get("objeto") or "")[:220], "data": x.get("data_assinatura"), "link": x.get("link_pncp")} for x in maiores]

v = json.load(open(D/"dnit_vgeo_lite.json", encoding="utf8"))
pts = [[round(p[0], 4), round(p[1], 4), p[3], p[4], p[5]] for p in v["points"]]
rota = json.load(open(D/"rota_sc_bauru_bridges.geojson", encoding="utf8"))
rp = []
for f in rota["features"]:
    p = f["properties"]; g = f["geometry"]["coordinates"]
    if f["geometry"]["type"] != "Point": g = g[0] if isinstance(g[0][0], (int, float)) else g[0][0]
    rp.append({"lat": g[1], "lon": g[0], "nome": p.get("nome"), "rodovia": p.get("rodovia"), "km": p.get("km_rota"),
               "ext": p.get("extensao_m"), "larg": p.get("largura_m"), "faixas": p.get("faixas"), "tipo": p.get("tipologia_estrutural"),
               "status": p.get("status_projeto"), "orgao": p.get("orgao_concessionaria")})
rt = json.load(open(D/"rota_sc_bauru_route.geojson", encoding="utf8"))
line = []
for f in rt["features"]:
    if f["geometry"]["type"] == "LineString": line += f["geometry"]["coordinates"]
line = [[round(c[1], 4), round(c[0], 4)] for c in line[::max(1, len(line)//600)]]

out = {"gerado": __import__("datetime").date.today().isoformat(),
       "fonte_contratos": "PNCP, contratos de OAE (pontes/viadutos) coletados em 01/12/2026; valor_global do contrato",
       "mercado": {"total_brl": tot, "n_contratos": len(contratos), "n_fornecedores": len(by), "hhi": hhi, "cr4": cr4, "cr10": cr10, "top": top},
       "custos": {"por_uf": sorted([{"uf": k, "valor": a, "n": n} for k, (a, n) in uf.items()], key=lambda r: -r["valor"]),
                  "por_esfera": sorted([{"esfera": k, "valor": a, "n": n} for k, (a, n) in esf.items()], key=lambda r: -r["valor"]),
                  "por_categoria": sorted([{"cat": k, "valor": a, "n": n} for k, (a, n) in cat.items()], key=lambda r: -r["valor"]),
                  "mediana": statistics.median(valores), "media": statistics.mean(valores), "hist": hist,
                  "desconto_mediano": statistics.median(desc) if desc else None, "n_desconto": len(desc), "maiores": maiores},
       "pontos": {"total": v["total"], "tipo_counts": v["tipo_counts"], "uf_counts": v["uf_counts"], "dnit": pts, "rota": rp, "rota_linha": line,
                  "fonte": v["fonte"]}}
json.dump(out, open(D/("painel_estrito.json" if ESTRITO else "painel.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(len(contratos), tot, len(by), round(hhi), cr4, cr10, len(rp), len(line))
print([ (t["nome"][:30], round(t["share"]*100,1)) for t in top[:8]])
print(out["custos"]["por_categoria"][:6], out["custos"]["mediana"], out["custos"]["desconto_mediano"], len(desc))
