#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
OpenBridges - Frente 1 - Coleta real de licitações/contratos de Obras de Arte
Especiais (OAEs: pontes, viadutos, passarelas) no PNCP + inventário OAE do
GeoServer público do DNIT (camada vgeo:vw_oae, a mesma usada pelo VGeo).

Somente biblioteca padrão (urllib). Nada é inventado: todo registro gravado vem
de uma resposta HTTP 200 da API pública; toda chamada fica registrada com URL,
status HTTP e horário em metadados.requisicoes.

Endpoints usados (todos testados em 01/12/2026):
  PNCP (Portal Nacional de Contratações Públicas, Lei 14.133/2021 art. 174)
    Busca textual ..... GET https://pncp.gov.br/api/search/?q=...&tipos_documento=edital|contrato
    Detalhe compra .... GET https://pncp.gov.br/api/consulta/v1/orgaos/{cnpj}/compras/{ano}/{seq}
    Itens ............. GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/compras/{ano}/{seq}/itens
    Vencedor/item ..... GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/compras/{ano}/{seq}/itens/{n}/resultados
    Anexos compra ..... GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/compras/{ano}/{seq}/arquivos
    Detalhe contrato .. GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/contratos/{ano}/{seq}
    Termos aditivos ... GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/contratos/{ano}/{seq}/termos  (204 = sem termos)
    Anexos contrato ... GET https://pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/contratos/{ano}/{seq}/arquivos
  DNIT
    WFS (GeoServer) ... GET https://servicos.dnit.gov.br/dnitgeo/geoserver/vgeo/ows?service=WFS&version=2.0.0
                            &request=GetFeature&typeNames=vgeo:vw_oae&outputFormat=application/json
    Localizar km SNV .. GET https://servicos.dnit.gov.br/sgplan/apigeo/rotas/localizarkm?lat=..&lng=..&r=..&data=AAAA-MM-DD

Uso:
  python fetch_pncp_oae.py                  # coleta padrão (PNCP + WFS DNIT)
  python fetch_pncp_oae.py --max-enrich 300 # enriquece mais registros (anexos, vencedor, aditivos)
  python fetch_pncp_oae.py --skip-wfs       # só PNCP

Saídas (em ../data relativo a este script):
  licitacoes_oae_pncp.json      registros PNCP filtrados + metadados + log de requisições
  dnit_vgeo_vw_oae.geojson      camada vgeo:vw_oae completa, como servida pelo DNIT
  dnit_vgeo_vw_oae_resumo.json  estatísticas, validação do Codigo_OAE e amostra BR/km via apigeo
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")  # -I ignora PYTHONIOENCODING no Windows
except Exception:
    pass

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0 Safari/537.36 OpenBridges-research/1.0")
PNCP_SEARCH = "https://pncp.gov.br/api/search/"
PNCP_CONSULTA = "https://pncp.gov.br/api/consulta/v1"
PNCP_API = "https://pncp.gov.br/api/pncp/v1"
PNCP_APP = "https://pncp.gov.br/app"
DNIT_WFS = "https://servicos.dnit.gov.br/dnitgeo/geoserver/vgeo/ows"
DNIT_KM = "https://servicos.dnit.gov.br/sgplan/apigeo/rotas/localizarkm"

# Consultas entre aspas = frase exata no motor de busca do PNCP (testado: sem aspas
# "ponte obra de arte especial" devolve qualquer documento com uma das palavras).
QUERIES = [
    '"obra de arte especial"',
    '"obras de arte especiais"',
    '"OAE"',
    '"ponte sobre"',
    '"viaduto"',
    '"recuperação de ponte"',
    '"construção de ponte"',
    '"passarela"',
]
DOC_TYPES = ["edital", "contrato"]

# ---------------------------------------------------------------- filtros ---
def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "")
    return "".join(c for c in s if not unicodedata.combining(c)).lower()

# Municípios cujo nome contém ponte/viaduto (geravam falso positivo nos testes)
RX_HOMONIMOS = re.compile(
    r"\b(ponte nova|ponte alta( do tocantins| do norte| do bom jesus)?|ponte serrada|"
    r"pontes e lacerda|ponte branca|ponte preta|pontes gestal|tres pontes|viadutos|"
    r"ponte de pedra|ponte firme|pontal)\b")
RX_POS = re.compile(
    r"\b(pontes?|viadutos?|passarelas?|obras? de arte especia(?:l|is)|oaes?|pontilh(?:ao|oes))\b")
RX_FORTE = re.compile(r"\b(obras? de arte especia(?:l|is)|oaes?)\b")
RX_ENG = re.compile(
    r"(constru|recupera|refor[cç]|reabilit|inspe[cç]|projet|execu[cç]|manuten|substitui|alarg|"
    r"duplica|implanta|elabora|supervis|monitora|laudo|conserva|obra|engenharia|restaura|amplia|"
    r"vistoria|diagnost|estrutur|fundac|concreto|madeira|metalic)")
RX_NEG = re.compile(
    r"(realizacao de eventos|estruturas? para eventos|eventos (culturais|festivos|esportivos|comemorativos)|"
    r"locacao de (estrutura|equipamento|palco|tenda|banheiro)|materia(l|is) esportiv|"
    r"\bgrafic|generos aliment|hospitalar|material de limpeza|material de expediente|"
    r"iluminacao travessia urbana|\bkits?\b|uniformes|instrumentos musicais|odontolog|medicament|"
    r"\bpneus\b|combustive|apresentacao artistica|\bshow\b|merenda|passarelas? cobert|"
    r"ponte rolante|safena|radio ?enlace|ponte (wireless|de rede)|\btoldos?\b|\bbarracas?\b)")
RX_RODOVIARIO = re.compile(
    r"(dnit|departamento nacional de infra|estradas de rodagem|\bder\b|\bdeer\b|\bdaer\b|"
    r"departamento estadual de infra|departamento de edificacoes e estradas|infraestrutura|"
    r"\bsiurb\b|goinfra|agetop|dersa|\bdertins\b|deracre|\bdeinfra\b|\bseinfra\b|\bsinfra\b|"
    r"obras publicas|\bsop\b|\bseop\b|\bsetrans\b)")

CATEGORIAS = [
    ("projeto", r"(elabora[cç]ao de (estudos|projeto)|projetos? (basico|executivo)|anteprojeto|contratacao integrada|semi-?integrada)"),
    ("inspecao_laudo", r"(inspe[cç]|laudo|vistoria|diagnost|monitora|avaliacao estrutural|analise de conformidade)"),
    ("construcao", r"(constru[cç]|implanta[cç]|nova ponte|duplica[cç]ao d[oa] (ponte|viaduto)|"
                   r"execu[cç]ao d[ae]s? (obras? d[ae]s? )?(ponte|viaduto|passarela))"),
    ("recuperacao_reforco", r"(recupera|refor[cç]|reabilit|restaura|substitui|alargamento|manuten|reparo|conserva)"),
    ("supervisao", r"(supervis|gerenciamento|fiscaliza[cç]ao)"),
    ("aquisicao_material", r"(aquisi[cç]ao|fornecimento)( \w+)? de (madeira|vigas|aduelas|materia|tubos|pre-?moldad)"),
]
CATEGORIAS = [(n, re.compile(p)) for n, p in CATEGORIAS]


def avaliar(texto: str, orgao: str) -> dict:
    """Relevância OAE: precisa de termo de OAE (fora de nome de município) + termo
    de engenharia/obra e nenhum termo de exclusão. Score só ordena o enriquecimento."""
    t = RX_HOMONIMOS.sub(" ", _norm(texto))
    o = _norm(orgao)
    pos = sorted(set(m.group(0) for m in RX_POS.finditer(t)))
    eng = bool(RX_ENG.search(t))
    neg = sorted(set(m.group(0) for m in RX_NEG.finditer(t)))
    relevante = bool(pos) and eng and not neg
    score = 0
    if RX_FORTE.search(t):
        score += 3
    if re.search(r"\b(br|sp|mg|pr|rs|sc|go|ba|pe|ce|ma|pa|mt|ms|to|ro|ac|am|rr|ap|pi|rn|pb|al|se|es|rj|df)[- ]?\d{2,3}\b", t) or "rodovia" in t or re.search(r"\bkm\b", t):
        score += 2
    if re.search(r"(ponte|viaduto) sobre", t):
        score += 1
    if RX_RODOVIARIO.search(o):
        score += 3
    cats = [n for n, rx in CATEGORIAS if rx.search(t)]
    return {"relevante": relevante, "score": score, "termos_oae": pos,
            "termos_exclusao": neg, "categorias": cats or ["outros"]}

# ------------------------------------------------------------------- HTTP ---
class Http:
    def __init__(self, pause: float = 0.35, timeout: int = 60):
        self.pause = pause
        self.timeout = timeout
        self.log: list[dict] = []

    def get(self, url: str, accept: str = "application/json", want_json: bool = True,
            tag: str = "", retries: int = 1, timeout: int | None = None):
        last = None
        for tentativa in range(retries + 1):
            t0 = time.time()
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept})
            entry = {"url": url, "tag": tag, "quando_utc": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")}
            try:
                with urllib.request.urlopen(req, timeout=timeout or self.timeout) as r:
                    body = r.read()
                    entry.update(http_status=r.status, bytes=len(body), ms=int((time.time() - t0) * 1000),
                                 content_type=r.headers.get("Content-Type"))
                    self.log.append(entry)
                    time.sleep(self.pause)
                    if r.status == 204 or not body:
                        return r.status, None
                    if want_json:
                        return r.status, json.loads(body.decode("utf-8"))
                    return r.status, body
            except urllib.error.HTTPError as e:
                entry.update(http_status=e.code, ms=int((time.time() - t0) * 1000), erro=str(e.reason)[:200])
                self.log.append(entry)
                last = (e.code, None)
                if e.code in (400, 401, 403, 404, 410):
                    break
            except Exception as e:  # timeout, DNS, SSL, JSON inválido
                entry.update(http_status=None, ms=int((time.time() - t0) * 1000), erro=f"{type(e).__name__}: {str(e)[:200]}")
                self.log.append(entry)
                last = (None, None)
            time.sleep(self.pause * (2 + tentativa * 2))
        return last if last else (None, None)

# ------------------------------------------------------------------- PNCP ---
def buscar(http: Http, q: str, tipo: str, max_pages: int, tam: int):
    itens, total = [], None
    for pagina in range(1, max_pages + 1):
        url = PNCP_SEARCH + "?" + urllib.parse.urlencode({
            "q": q, "tipos_documento": tipo, "ordenacao": "-data",
            "pagina": pagina, "tam_pagina": tam, "status": "todos"})
        st, d = http.get(url, tag=f"search:{tipo}:{q}:p{pagina}")
        if st != 200 or not isinstance(d, dict):
            break
        total = d.get("total")
        lote = d.get("items") or []
        for it in lote:
            it["_consulta"] = q
        itens.extend(lote)
        if len(lote) < tam or (total is not None and pagina * tam >= total):
            break
    return itens, total


def link_app(item_url: str, tipo: str) -> str:
    # item_url: /compras/{cnpj}/{ano}/{seq}  |  /contratos/{cnpj}/{ano}/{seq}
    partes = item_url.strip("/").split("/")
    if len(partes) == 4:
        rota = "editais" if partes[0] == "compras" else partes[0]
        return f"{PNCP_APP}/{rota}/{partes[1]}/{partes[2]}/{partes[3]}"
    return PNCP_APP + item_url


def resumo_arquivos(lst) -> list[dict]:
    out = []
    for a in lst or []:
        out.append({
            "titulo": a.get("titulo"),
            "tipo_documento": a.get("tipoDocumentoNome") or a.get("tipoDocumentoDescricao"),
            "data_publicacao_pncp": a.get("dataPublicacaoPncp"),
            "ativo": a.get("statusAtivo"),
            "url_download": a.get("url") or a.get("uri"),
        })
    return out


def enriquecer_compra(http: Http, r: dict, c: str, a: str, s: str, max_itens_resultado: int = 3):
    base = f"{PNCP_API}/orgaos/{c}/compras/{a}/{s}"
    det_url = f"{PNCP_CONSULTA}/orgaos/{c}/compras/{a}/{s}"
    st, det = http.get(det_url, tag="compra:detalhe")
    r["api"]["detalhe"] = {"url": det_url, "http_status": st}
    if st == 200 and isinstance(det, dict):
        r["situacao"] = det.get("situacaoCompraNome") or r["situacao"]
        r["modalidade"] = det.get("modalidadeNome") or r["modalidade"]
        r["modo_disputa"] = det.get("modoDisputaNome")
        r["processo"] = det.get("processo")
        r["numero_compra"] = det.get("numeroCompra")
        r["srp_registro_precos"] = det.get("srp")
        r["valor_total_estimado"] = det.get("valorTotalEstimado", r["valor_total_estimado"])
        r["valor_total_homologado"] = det.get("valorTotalHomologado", r["valor_total_homologado"])
        r["data_abertura_proposta"] = det.get("dataAberturaProposta")
        r["data_encerramento_proposta"] = det.get("dataEncerramentoProposta")
        r["amparo_legal"] = (det.get("amparoLegal") or {}).get("nome") or r.get("amparo_legal")
        r["link_sistema_origem"] = det.get("linkSistemaOrigem") or r.get("link_sistema_origem")
        r["link_processo_eletronico"] = det.get("linkProcessoEletronico") or r.get("link_processo_eletronico")
        r["orcamento_sigiloso"] = det.get("orcamentoSigilosoDescricao")
    arq_url = base + "/arquivos"
    st, arq = http.get(arq_url, tag="compra:arquivos")
    r["arquivos"] = {"api_url": arq_url, "http_status": st,
                     "quantidade": len(arq) if isinstance(arq, list) else 0,
                     "lista": resumo_arquivos(arq if isinstance(arq, list) else [])}
    it_url = base + "/itens?pagina=1&tamanhoPagina=50"
    st, itens = http.get(it_url, tag="compra:itens")
    r["api"]["itens"] = {"url": it_url, "http_status": st,
                         "quantidade": len(itens) if isinstance(itens, list) else 0}
    vencedores = []
    if isinstance(itens, list):
        for item in itens[:max_itens_resultado]:
            n = item.get("numeroItem")
            if n is None or item.get("temResultado") is False:
                continue
            res_url = f"{base}/itens/{n}/resultados"
            st2, res = http.get(res_url, tag="compra:resultados")
            if st2 == 200 and isinstance(res, list):
                for v in res:
                    vencedores.append({
                        "item": n,
                        "descricao_item": (item.get("descricao") or "")[:300],
                        "fornecedor": v.get("nomeRazaoSocialFornecedor"),
                        "cnpj_cpf": v.get("niFornecedor"),
                        "porte": v.get("porteFornecedorNome"),
                        "valor_total_homologado": v.get("valorTotalHomologado"),
                        "percentual_desconto": v.get("percentualDesconto"),
                        "data_resultado": v.get("dataResultado"),
                        "api_url": res_url,
                    })
            else:
                vencedores.append({"item": n, "api_url": res_url, "http_status": st2})
    r["vencedores"] = vencedores


def enriquecer_contrato(http: Http, r: dict, c: str, a: str, s: str):
    base = f"{PNCP_API}/orgaos/{c}/contratos/{a}/{s}"
    st, det = http.get(base, tag="contrato:detalhe")
    r["api"]["detalhe"] = {"url": base, "http_status": st}
    if st == 200 and isinstance(det, dict):
        r["processo"] = det.get("processo")
        r["numero_contrato"] = det.get("numeroContratoEmpenho")
        r["categoria_processo"] = (det.get("categoriaProcesso") or {}).get("nome")
        r["valor_inicial"] = det.get("valorInicial")
        r["valor_global"] = det.get("valorGlobal", r.get("valor_global"))
        r["valor_acumulado"] = det.get("valorAcumulado")
        r["data_assinatura"] = det.get("dataAssinatura", r.get("data_assinatura"))
        r["data_vigencia_inicio"] = det.get("dataVigenciaInicio", r.get("data_vigencia_inicio"))
        r["data_vigencia_fim"] = det.get("dataVigenciaFim", r.get("data_vigencia_fim"))
        r["numero_controle_pncp_compra"] = det.get("numeroControlePncpCompra")
        r["fornecedor"] = {"nome": det.get("nomeRazaoSocialFornecedor") or (r.get("fornecedor") or {}).get("nome"),
                           "cnpj_cpf": det.get("niFornecedor") or (r.get("fornecedor") or {}).get("cnpj_cpf")}
        if det.get("numeroControlePncpCompra"):
            m = re.match(r"(\d{14})-1-0*(\d+)/(\d{4})", det["numeroControlePncpCompra"])
            if m:
                r["link_pncp_compra_origem"] = f"{PNCP_APP}/editais/{m.group(1)}/{m.group(3)}/{m.group(2)}"
    t_url = base + "/termos"
    st, termos = http.get(t_url, tag="contrato:termos")
    lst = termos if isinstance(termos, list) else []
    r["termos_aditivos"] = {
        "api_url": t_url, "http_status": st,
        "observacao": "HTTP 204 = PNCP não tem termo aditivo/apostilamento publicado para este contrato" if st == 204 else None,
        "quantidade": len(lst),
        "lista": [{
            "tipo": t.get("tipoTermoContratoNome"), "numero": t.get("numeroTermoContrato"),
            "data_assinatura": t.get("dataAssinatura"), "vigencia_fim": t.get("dataVigenciaFim"),
            "prazo_aditado_dias": t.get("prazoAditadoDias"), "valor_acrescido": t.get("valorAcrescido"),
            "valor_global": t.get("valorGlobal"), "altera_valor": t.get("qualificacaoAcrescimoSupressao"),
            "altera_vigencia": t.get("qualificacaoVigencia"), "reajuste": t.get("qualificacaoReajuste"),
            "objeto": (t.get("objetoTermoContrato") or "")[:300]} for t in lst]}
    a_url = base + "/arquivos"
    st, arq = http.get(a_url, tag="contrato:arquivos")
    r["arquivos"] = {"api_url": a_url, "http_status": st,
                     "quantidade": len(arq) if isinstance(arq, list) else 0,
                     "lista": resumo_arquivos(arq if isinstance(arq, list) else [])}


def registro_base(it: dict, aval: dict) -> dict:
    tipo = "contrato" if (it.get("item_url") or "").startswith("/contratos/") else "edital"
    c, a, s = (it.get("item_url") or "///").strip("/").split("/")[1:4]
    r = {
        "numero_controle_pncp": it.get("numero_controle_pncp"),
        "tipo_registro": tipo,
        "document_type_pncp": it.get("document_type"),
        "tipo_instrumento_pncp": it.get("tipo_contrato_nome") if tipo == "contrato" else it.get("tipo_nome"),
        "orgao": {"cnpj": it.get("orgao_cnpj"), "nome": it.get("orgao_nome"),
                  "esfera": it.get("esfera_nome"), "poder": it.get("poder_nome")},
        "unidade": {"codigo": it.get("unidade_codigo"), "nome": it.get("unidade_nome")},
        "uf": it.get("uf"),
        "municipio": it.get("municipio_nome"),
        "codigo_ibge": it.get("codigo_ibge"),
        "titulo": it.get("title"),
        "objeto": (it.get("description") or "").strip(),
        "modalidade": it.get("modalidade_licitacao_nome"),
        "amparo_legal": "; ".join(it.get("amparo_legal_nome") or []) or None,
        "situacao": it.get("situacao_nome"),
        "cancelado": it.get("cancelado"),
        "tem_resultado": it.get("tem_resultado"),
        "valor_total_estimado": it.get("valor_total_estimado"),
        "valor_total_homologado": it.get("valor_total_homologado"),
        "valor_global": it.get("valor_global"),
        "data_publicacao_pncp": it.get("data_publicacao_pncp"),
        "data_atualizacao_pncp": it.get("data_atualizacao_pncp"),
        "data_assinatura": it.get("data_assinatura"),
        # No índice de busca, em editais esses campos trazem a janela do certame, não vigência de contrato
        "data_vigencia_inicio": it.get("data_inicio_vigencia") if tipo == "contrato" else None,
        "data_vigencia_fim": it.get("data_fim_vigencia") if tipo == "contrato" else None,
        "indice_janela_edital": ({"inicio": it.get("data_inicio_vigencia"), "fim": it.get("data_fim_vigencia")}
                                 if tipo == "edital" and (it.get("data_inicio_vigencia") or it.get("data_fim_vigencia")) else None),
        "fornecedor": ({"nome": it.get("fornecedor_nome"), "cnpj_cpf": it.get("fornecedor_ni")}
                       if it.get("fornecedor_nome") else None),
        "link_pncp": link_app(it.get("item_url") or "", tipo),
        "link_pncp_formato": "rota do app PNCP derivada de item_url (/compras->/app/editais, /contratos->/app/contratos)",
        "link_sistema_origem": it.get("link_sistema_origem"),
        "link_processo_eletronico": it.get("link_processo_eletronico"),
        "fonte_orcamentaria": it.get("fonte_orcamentaria_nome"),
        "possui_emenda_parlamentar": it.get("possui_emenda_parlamentar"),
        "api": {"chave": {"cnpj": c, "ano": a, "sequencial": s}},
        "relevancia_oae": aval,
        "consultas_que_encontraram": sorted(set(it.get("_consultas", [it.get("_consulta")]))),
        "enriquecido": False,
    }
    return r

ESTRATOS = {"Federal": 0.4, "Estadual": 0.3, "Municipal": 0.3}  # Distrital conta como Estadual


def selecionar_estratificado(registros: list[dict], n_total: int) -> list[dict]:
    """Amostra de enriquecimento estratificada por esfera (federal/estadual/municipal),
    alternando contrato/edital dentro de cada esfera; sobra completa pela ordem de score."""
    def esfera(r):
        e = (r["orgao"].get("esfera") or "").strip()
        return "Estadual" if e == "Distrital" else e
    escolhidos, ids = [], set()
    for esf, frac in ESTRATOS.items():
        cota = round(n_total * frac)
        c = [r for r in registros if esfera(r) == esf and r["tipo_registro"] == "contrato"]
        e = [r for r in registros if esfera(r) == esf and r["tipo_registro"] == "edital"]
        i = j = 0
        pegos = 0
        while pegos < cota and (i < len(c) or j < len(e)):
            if i < len(c) and (pegos % 2 == 0 or j >= len(e)):
                r = c[i]; i += 1
            else:
                r = e[j]; j += 1
            if id(r) not in ids:
                escolhidos.append(r); ids.add(id(r)); pegos += 1
    for r in registros:
        if len(escolhidos) >= n_total:
            break
        if id(r) not in ids:
            escolhidos.append(r); ids.add(id(r))
    return escolhidos[:n_total]


def corrige_mojibake(s):
    """O GeoServer do DNIT serve alguns textos com dupla codificação (ex.: 'PontilhÃ£o').
    Confirmado nos bytes crus da resposta em 01/12/2026. Só corrige quando a reversão é válida."""
    if isinstance(s, str) and ("Ã" in s or "Â" in s):
        try:
            return s.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            return s
    return s

# -------------------------------------------------------------------- WFS ---
RX_COD = re.compile(r"^OAE(\d{3})([A-Z]{2})([NS])(\d{6})([WE])(\d{6})$")


def coletar_wfs(http: Http, out_dir: Path, km_amostra: int, data_ref: str) -> dict:
    res = {"camada": "vgeo:vw_oae", "servico": DNIT_WFS}
    caps = DNIT_WFS + "?service=WFS&version=2.0.0&request=DescribeFeatureType&typeNames=vgeo:vw_oae"
    st, xml = http.get(caps, accept="application/xml", want_json=False, tag="wfs:describe")
    res["describe_url"], res["describe_http_status"] = caps, st
    if st == 200 and xml:
        res["schema"] = re.findall(r'name="([^"]+)"[^>]*type="([^"]+)"', xml.decode("utf-8", "replace"))
    url = (DNIT_WFS + "?service=WFS&version=2.0.0&request=GetFeature&typeNames=vgeo:vw_oae"
           "&outputFormat=application/json&srsName=EPSG:4674")
    st, gj = http.get(url, tag="wfs:getfeature", retries=2, timeout=240)
    res["getfeature_url"], res["getfeature_http_status"] = url, st
    if st != 200 or not isinstance(gj, dict):
        res["erro"] = "WFS indisponível nesta execução; ver metadados.requisicoes"
        return res
    feats = gj.get("features") or []
    (out_dir / "dnit_vgeo_vw_oae.geojson").write_text(json.dumps(gj, ensure_ascii=False), encoding="utf-8")
    res["arquivo_geojson"] = "data/dnit_vgeo_vw_oae.geojson"
    res["total_features"] = len(feats)
    res["numberMatched"] = gj.get("numberMatched") or gj.get("totalFeatures")
    res["crs"] = (gj.get("crs") or {}).get("properties", {}).get("name")
    props = [f.get("properties") or {} for f in feats]
    res["por_tipo_oae"] = Counter(corrige_mojibake(p.get("Tipo_OAE")) for p in props).most_common()
    res["observacao_codificacao"] = ("O servidor do DNIT entrega Tipo_OAE com dupla codificação UTF-8 em alguns valores "
                                     "(ex.: 'PontilhÃ£o'). O GeoJSON foi gravado como servido; este resumo mostra o texto corrigido.")
    res["com_codigo_sgo"] = sum(1 for p in props if p.get("Codigo_SGO"))
    # Validação empírica: Codigo_OAE = OAE + BR(3) + UF(2) + N/S + lat(6: 2 int + 4 dec) + W/E + lon(6)
    ok = bad = nao_parseado = 0
    por_uf, por_br, exemplos_divergentes = Counter(), Counter(), []
    for p in props:
        m = RX_COD.match(p.get("Codigo_OAE") or "")
        if not m:
            nao_parseado += 1
            continue
        br, uf, ns, la, ew, lo = m.groups()
        lat = (int(la[:2]) + int(la[2:]) / 1e4) * (-1 if ns == "S" else 1)
        lon = (int(lo[:2]) + int(lo[2:]) / 1e4) * (-1 if ew == "W" else 1)
        por_uf[uf] += 1
        por_br[br] += 1
        try:
            if abs(lat - float(p["Latitude"])) < 2e-3 and abs(lon - float(p["Longitude"])) < 2e-3:
                ok += 1
            else:
                bad += 1
                if len(exemplos_divergentes) < 5:
                    exemplos_divergentes.append({"Codigo_OAE": p.get("Codigo_OAE"), "Latitude": p.get("Latitude"), "Longitude": p.get("Longitude")})
        except (TypeError, ValueError, KeyError):
            bad += 1
    res["validacao_codigo_oae"] = {
        "hipotese": "Codigo_OAE = 'OAE' + BR(3 dígitos) + UF(2) + N/S + lat(2 int + 4 dec) + W/E + lon(2 int + 4 dec)",
        "coordenada_confere_com_Latitude_Longitude": ok, "nao_confere": bad, "fora_do_padrao": nao_parseado,
        "exemplos_divergentes": exemplos_divergentes,
        "observacao": "Inferência empírica: o DNIT não documenta publicamente esse formato."}
    res["por_uf_derivada_do_codigo"] = sorted(por_uf.items())
    res["top20_br_derivada_do_codigo"] = por_br.most_common(20)
    # Amostra de localização BR/km no SNV via apigeo (mesma API do botão 'localizar km' do VGeo)
    amostra = []
    if km_amostra > 0 and feats:
        passo = max(1, len(feats) // km_amostra)
        for f in feats[::passo][:km_amostra]:
            p = f["properties"]
            u = DNIT_KM + "?" + urllib.parse.urlencode({"lat": p["Latitude"], "lng": p["Longitude"], "r": 250, "data": data_ref})
            st2, km = http.get(u, tag="apigeo:localizarkm")
            amostra.append({"Codigo_OAE": p.get("Codigo_OAE"), "Codigo_SGO": p.get("Codigo_SGO"),
                            "Tipo_OAE": corrige_mojibake(p.get("Tipo_OAE")), "Latitude": p.get("Latitude"), "Longitude": p.get("Longitude"),
                            "api_url": u, "http_status": st2,
                            "snv": [{"br": k.get("br"), "uf": k.get("uf"), "tipo_trecho": k.get("sg_tp_trecho"),
                                     "km": round(float(k["km"]), 3) if k.get("km") else None, "versao_snv": k.get("versao")}
                                    for k in (km or [])] if isinstance(km, list) else None})
    res["amostra_localizacao_km_snv"] = amostra
    return res

# ------------------------------------------------------------------- main ---
def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out-dir", default=str(Path(__file__).resolve().parent.parent / "data"))
    ap.add_argument("--max-pages", type=int, default=3, help="páginas por consulta x tipo")
    ap.add_argument("--page-size", type=int, default=100)
    ap.add_argument("--max-enrich", type=int, default=100, help="registros a enriquecer (anexos, vencedor, aditivos)")
    ap.add_argument("--skip-wfs", action="store_true")
    ap.add_argument("--km-amostra", type=int, default=25, help="OAEs do WFS a localizar (BR/km) na apigeo")
    ap.add_argument("--pause", type=float, default=0.35)
    args = ap.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    http = Http(pause=args.pause)
    inicio = dt.datetime.now(dt.timezone.utc)
    print(f"[{inicio.isoformat(timespec='seconds')}] coleta PNCP iniciada -> {out_dir}")

    brutos, totais = {}, []
    for tipo in DOC_TYPES:
        for q in QUERIES:
            itens, total = buscar(http, q, tipo, args.max_pages, args.page_size)
            totais.append({"consulta": q, "tipo_documento": tipo, "total_no_indice": total, "baixados": len(itens)})
            print(f"  busca {tipo:8s} {q:28s} total={total} baixados={len(itens)}")
            for it in itens:
                k = it.get("numero_controle_pncp") or it.get("id")
                if k in brutos:
                    brutos[k].setdefault("_consultas", [brutos[k].get("_consulta")]).append(q)
                else:
                    it["_consultas"] = [q]
                    brutos[k] = it

    registros, descartados = [], Counter()
    for it in brutos.values():
        aval = avaliar(f"{it.get('title') or ''} {it.get('description') or ''}", it.get("orgao_nome") or "")
        if not aval["relevante"]:
            descartados["sem_termo_oae" if not aval["termos_oae"] else
                        ("termo_exclusao" if aval["termos_exclusao"] else "sem_termo_engenharia")] += 1
            continue
        if not it.get("item_url"):
            descartados["sem_item_url"] += 1
            continue
        registros.append(registro_base(it, aval))

    registros.sort(key=lambda r: r["data_publicacao_pncp"] or "", reverse=True)
    registros.sort(key=lambda r: -r["relevancia_oae"]["score"])  # estável: score desc, data desc
    selecionados = selecionar_estratificado(registros, args.max_enrich)
    print(f"  relevantes={len(registros)}; enriquecendo {len(selecionados)} "
          f"{dict(Counter((r['orgao']['esfera'], r['tipo_registro']) for r in selecionados))}", flush=True)
    for i, r in enumerate(selecionados, 1):
        ch = r["api"]["chave"]
        try:
            if r["tipo_registro"] == "contrato":
                enriquecer_contrato(http, r, ch["cnpj"], ch["ano"], ch["sequencial"])
            else:
                enriquecer_compra(http, r, ch["cnpj"], ch["ano"], ch["sequencial"])
            r["enriquecido"] = True
        except Exception as e:  # nunca derruba a coleta
            r["erro_enriquecimento"] = f"{type(e).__name__}: {e}"[:300]
        if i % 10 == 0:
            print(f"    {i}/{len(selecionados)} enriquecidos")

    ordem = {id(r): n for n, r in enumerate(selecionados)}
    registros.sort(key=lambda r: (0 if r["enriquecido"] else 1, ordem.get(id(r), 0),
                                  -r["relevancia_oae"]["score"]))

    wfs = None
    if not args.skip_wfs:
        print("  WFS DNIT vgeo:vw_oae ...")
        wfs = coletar_wfs(http, out_dir, args.km_amostra, inicio.date().isoformat())
        wfs["coletado_em_utc"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
        (out_dir / "dnit_vgeo_vw_oae_resumo.json").write_text(json.dumps(wfs, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"    features={wfs.get('total_features')} status={wfs.get('getfeature_http_status')}")

    fim = dt.datetime.now(dt.timezone.utc)
    status_count = Counter(str(e.get("http_status")) for e in http.log)
    saida = {
        "metadados": {
            "projeto": "OpenBridges - Frente 1",
            "descricao": "Licitações e contratos de Obras de Arte Especiais (pontes, viadutos, passarelas) "
                         "publicados no PNCP. Registros reais da API pública; nenhum dado sintético.",
            "coleta_inicio_utc": inicio.isoformat(timespec="seconds"),
            "coleta_fim_utc": fim.isoformat(timespec="seconds"),
            "fuso_referencia": "UTC (Brasília = UTC-3)",
            "script": "scripts/fetch_pncp_oae.py",
            "endpoints": {
                "busca": PNCP_SEARCH + "?q=<frase entre aspas>&tipos_documento=edital|contrato&ordenacao=-data&pagina=N&tam_pagina=100&status=todos",
                "detalhe_compra": PNCP_CONSULTA + "/orgaos/{cnpj}/compras/{ano}/{sequencial}",
                "itens_compra": PNCP_API + "/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens",
                "resultado_item": PNCP_API + "/orgaos/{cnpj}/compras/{ano}/{sequencial}/itens/{numeroItem}/resultados",
                "arquivos_compra": PNCP_API + "/orgaos/{cnpj}/compras/{ano}/{sequencial}/arquivos",
                "detalhe_contrato": PNCP_API + "/orgaos/{cnpj}/contratos/{ano}/{sequencial}",
                "termos_contrato": PNCP_API + "/orgaos/{cnpj}/contratos/{ano}/{sequencial}/termos",
                "arquivos_contrato": PNCP_API + "/orgaos/{cnpj}/contratos/{ano}/{sequencial}/arquivos",
                "observacao_403": "GET /api/consulta/v1/orgaos/{cnpj}/contratos/{ano}/{seq} devolveu HTTP 403 nos testes; "
                                  "por isso o detalhe de contrato usa /api/pncp/v1.",
            },
            "consultas": QUERIES,
            "tipos_documento": DOC_TYPES,
            "totais_por_consulta": totais,
            "filtro_relevancia": {
                "regra": "termo OAE (ponte, viaduto, passarela, obra de arte especial, OAE, pontilhão) "
                         "fora de nome de município homônimo + termo de engenharia/obra, sem termo de exclusão",
                "regex_homonimos": RX_HOMONIMOS.pattern,
                "regex_oae": RX_POS.pattern,
                "regex_engenharia": RX_ENG.pattern,
                "regex_exclusao": RX_NEG.pattern,
            },
            "contagens": {
                "itens_brutos_unicos": len(brutos),
                "descartados": dict(descartados),
                "registros_relevantes": len(registros),
                "registros_enriquecidos": sum(1 for r in registros if r["enriquecido"]),
                "por_tipo": dict(Counter(r["tipo_registro"] for r in registros)),
                "por_esfera": dict(Counter(r["orgao"].get("esfera") for r in registros)),
                "enriquecidos_por_esfera_e_tipo": {f"{a}/{b}": n for (a, b), n in Counter(
                    (r["orgao"].get("esfera"), r["tipo_registro"]) for r in registros if r["enriquecido"]).items()},
                "por_uf": dict(sorted(Counter(r["uf"] for r in registros).items(), key=lambda x: -x[1])),
                "por_categoria": dict(Counter(c for r in registros for c in r["relevancia_oae"]["categorias"])),
                "com_anexos": sum(1 for r in registros if (r.get("arquivos") or {}).get("quantidade")),
                "contratos_com_termo_aditivo": sum(1 for r in registros if (r.get("termos_aditivos") or {}).get("quantidade")),
            },
            "amostra_enriquecida": "estratificada por esfera (40% federal, 30% estadual/distrital, 30% municipal), "
                                   "alternando contrato e edital; dentro de cada estrato, maior score de relevância e "
                                   "publicação mais recente primeiro. Enriquecer = detalhe + anexos + vencedor (editais) "
                                   "ou detalhe + termos aditivos + anexos (contratos).",
            "requisicoes_por_status_http": dict(status_count),
            "wfs_dnit_resumo": ({k: wfs.get(k) for k in ("camada", "getfeature_url", "getfeature_http_status",
                                                         "total_features", "crs", "arquivo_geojson")}
                                if wfs else "não executado (--skip-wfs)"),
            "dicionario_campos": {
                "tipo_registro": "edital (compra/contratação: editais, avisos e atos de contratação direta) ou contrato",
                "valor_total_estimado / valor_total_homologado": "da compra (editais)",
                "valor_global / valor_inicial": "do contrato",
                "data_vigencia_inicio / data_vigencia_fim": "só contratos (prazo previsto)",
                "indice_janela_edital": "editais: campos data_inicio_vigencia/data_fim_vigencia do índice de busca, que em compras "
                                        "correspondem à janela do certame, não à vigência de contrato",
                "vencedores": "editais enriquecidos: resultado por item (/itens/{n}/resultados), até 3 itens",
                "termos_aditivos": "contratos enriquecidos: /termos (HTTP 204 = nenhum termo publicado)",
                "arquivos": "anexos publicados no PNCP com URL de download direto",
                "link_pncp": "página do registro no app do PNCP",
                "link_pncp_compra_origem": "contratos: página da compra que originou o contrato",
            },
            "limitacoes": [
                "A busca do PNCP é textual e só cobre o que o órgão publicou no PNCP (obrigatório para a Lei 14.133/2021; "
                "contratações antigas pela Lei 8.666/93 e muitos municípios aparecem de forma incompleta).",
                "Os campos de data do índice de busca e da API de consulta vêm sem fuso explícito (horário de Brasília).",
                "Prazo previsto = vigência do contrato; data real de conclusão da obra NÃO é publicada no PNCP "
                "(ver ObrasGov.br / SUPRA-DNIT / LAI).",
                "Registros não enriquecidos trazem apenas os campos do índice de busca; rode com --max-enrich maior.",
            ],
            "requisicoes": http.log,
        },
        "registros": registros,
    }
    out = out_dir / "licitacoes_oae_pncp.json"
    out.write_text(json.dumps(saida, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[{fim.isoformat(timespec='seconds')}] gravado {out} | relevantes={len(registros)} | "
          f"enriquecidos={saida['metadados']['contagens']['registros_enriquecidos']} | requisições={len(http.log)} {dict(status_count)}")
    return 0 if len(registros) >= 25 else 2


if __name__ == "__main__":
    sys.exit(main())
