# OpenBridges — Frente 1: bases oficiais de OAEs, coleta real no PNCP, mecanismos jurídicos, TCU e CREA/CONFEA

**Data da pesquisa e das coletas:** 01/12/2026 (horário de Brasília; registros de coleta em UTC).
**Regra de evidência:** tudo que aparece como fato foi conferido nesta data por chamada HTTP/API, pelo texto oficial da norma (Planalto/ALESP) ou pelo inteiro teor do documento (PDF do TCU, Relatório de Gestão do DNIT). O que não foi conferido está marcado **[não verificado]** ou **[não inspecionado em profundidade]**.

Arquivos desta frente:

| Arquivo | Conteúdo |
|---|---|
| `research/01-bases-dnit-juridico-tcu-crea.md` | este relatório |
| `data/fontes_oficiais.json` | 36 fontes oficiais com URL, formatos, campos disponíveis/ausentes, se exige LAI e status HTTP |
| `data/licitacoes_oae_pncp.json` | coleta real do PNCP (ver §4) |
| `data/dnit_vgeo_vw_oae.geojson` | inventário público de OAEs do DNIT, como servido pelo GeoServer (8.373 feições) |
| `data/dnit_vgeo_vw_oae_resumo.json` | estatísticas, validação do `Codigo_OAE` e amostra BR/km via API do DNIT |
| `scripts/fetch_pncp_oae.py` | script de coleta (só biblioteca padrão) |
| `templates-lai/01..04-*.md` | 3 pedidos LAI e 1 recurso prontos |

---

## 0. Resumo — o que importa primeiro

1. **O único inventário aberto e georreferenciado das OAEs federais é a camada `vgeo:vw_oae` do GeoServer do DNIT**: 8.373 pontos, mas só com código, tipo, coordenadas e ângulo. BR e UF vêm embutidos no `Codigo_OAE` (padrão confirmado em 97,5% das feições) e o km pode ser obtido pela API `apigeo/rotas/localizarkm` (25 de 25 OAEs localizadas). Extensão, largura, faixas, vão, trem-tipo, sistema estrutural, ano e **nota de condição não estão abertos**.
2. **A condição das pontes fica no SGE** (Sistema de Gerenciamento de Estruturas, sucessor do SGO), sistema interno. O DNIT só publica agregados, por ordem do TCU: no Relatório de Gestão 2024 são **6.833 OAEs no SGE, 178 críticas (2,6%) e 758 ruins (11,1%)**. O portal de dados abertos do DNIT (CKAN, 12 conjuntos) **não tem nenhum conjunto de OAE**.
3. **PNCP funciona como fonte de custo, fornecedor, aditivos e PDFs** (editais, minutas e, às vezes, o projeto — ex.: projeto de reforço completo, em 4 volumes, da Ponte Milton Guilherme na BR-174/MT), sem chave de API. A coleta real (§4) gravou **2.011 registros relevantes**, 100 deles enriquecidos com anexos, vencedor e aditivos. **Prazo real de conclusão não está no PNCP**; ele sai do CKAN do DNIT (término previsto × término atualizado) e da API do ObrasGov (datas previstas × efetivas, paralisações).
4. **Concessões:** a ANTT publica no CKAN o conjunto "Pontes e similares", mas **só o dicionário de dados** (sem dados e sem campo de condição); a ARTESP não publica relatórios de inspeção de OAE. O caminho é a LAI ao **poder concedente** (templates 03 e 04).
5. **TCU:** a cadeia sobre OAEs do DNIT começa com o colapso de ponte na BR-116 (Acórdão 2864/2010) e passa pela auditoria operacional do Acórdão **725/2012-Plenário** (SGO cobrindo ~25% das OAEs e parado desde 2004; só 41% das unidades locais inspecionavam a cada ≤2 anos) e pelos monitoramentos 1336/2013 e 1185/2020 (em 2017, apenas **38 inspeções rotineiras** no ano). Em 2026, o TCU auditou a reconstrução da **Ponte JK** (Acórdão 1791/2026, contrato + aditivos de R$ 174,6 mi) e mandou revogar licitação do DNIT para ponte da BR-153 que duplicava obrigação da concessionária (Acórdão 2776/2026).
6. **Jurídico:** projetos de engenharia contratados pela Administração têm os direitos patrimoniais cedidos a ela (Lei 14.133/2021, art. 93; Lei 8.666/1993, art. 111), e todo projeto anexo a edital deve ser publicado sem cadastro (Lei 14.133, art. 25, §3º). "Direito autoral" não é fundamento válido para negar acesso. Sigilo por segurança exige classificação formal (TCI).
7. **CREA/CONFEA:** a ART é obrigatória em toda obra de engenharia (Lei 6.496/1977), mas **não existe base aberta de ARTs por obra**; a consulta é pontual, por número. O Confea propôs consulta pública georreferenciada de ARTs (2025, ainda proposta) e, em 07/10/2026, apresentou ao TCU o "Observatório Nacional de Infraestrutura" (foco inicial em pontes e viadutos) e assinou com o Tribunal um Termo de Compromisso Cidadão sobre monitoramento de pontes.

---

## 1. DNIT

### 1.1 Inventário aberto: GeoServer `vgeo:vw_oae` (verificado)

- **Endpoint:** `https://servicos.dnit.gov.br/dnitgeo/geoserver/vgeo/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=vgeo:vw_oae&outputFormat=application/json` — HTTP 200, CRS EPSG:4674 (SIRGAS 2000), geometria MultiPoint.
- **Esquema completo (DescribeFeatureType):** `id_oae`, `geom`, `Codigo_OAE`, `Codigo_SGO`, `Tipo_OAE`, `Latitude`, `Longitude`, `Angulo`, `dt_ini`, `dt_fim`. Nada além disso.
- **Contagem:** 8.373 feições — Ponte 5.795; Viaduto 1.870; Pontilhão 363; Ponte de Madeira 227; Passagem Inferior 50; Passagem de Animais 39; Passagem de Pedestre 17; Túnel 8; Passagem Superior 4. `Codigo_SGO` preenchido em 5.022 (60%).
- **`Codigo_OAE` codifica BR, UF e coordenadas** (ex.: `OAE317ACS099433W674902` = BR-317, AC, 9,9433° S, 67,4902° W). Teste em todas as feições: a coordenada do código confere com `Latitude/Longitude` em **8.164 de 8.373 (97,5%)**; 192 divergem (ex.: BR-156/AP) e 17 fogem do padrão. É inferência empírica, não documentação oficial.
- **Distribuição por UF (derivada do código):** MG 1.378; RS 692; PE 669; RJ 571; BA 546; PA 404; SC 398; GO 347; CE 321; PB 299 (demais no resumo JSON). BRs com mais OAEs: 101 (951), 116 (601), 230 (339), 381 (308), 153 (297).
- **Km de cada OAE:** a API usada pelo VGeo, `https://servicos.dnit.gov.br/sgplan/apigeo/rotas/localizarkm?lat=..&lng=..&r=250&data=AAAA-MM-DD`, devolve `br`, `uf`, `km`, tipo de trecho e versão do SNV (ex.: primeira OAE → BR-317/AC, km 48,498, SNV 202610A). Amostra sistemática de 25 OAEs: 25 localizadas.
- **Defeito na fonte:** o servidor entrega `Tipo_OAE` com dupla codificação UTF-8 em alguns valores (bytes `c3 83 c2 a3` → "PontilhÃ£o"), confirmado na resposta crua. O GeoJSON foi gravado como servido; o resumo traz o texto corrigido.
- **Outras camadas úteis no mesmo GeoServer** (73 no total): `vw_snv_rod` (SNV, 343.892 segmentos com histórico de versões), `tb_obras_diretas` (136 obras com contrato, empresa, BR, km, datas e supervisora), `tb_obras_andamento_fisico` (1.096 trechos), `tb_obras_delegadas` (23), `vw_unid_local`, `vw_pnct_*` (contagem de tráfego).

### 1.2 SGO → SGO Web → SGE (sistema interno; exige LAI)

| Período | Fato (fonte) |
|---|---|
| 1994–2004 | SGO criado pelo IPR/DNIT, em três fases até 2004 (Acórdão TCU 725/2012, relatório §2.9). |
| 2002–2004 | Última atualização: 1.212 OAEs inspecionadas; 28 críticas (nota 1, 2,3%) e 111 problemáticas (nota 2, 9,2%); 139 OAEs exigindo ação imediata (725/2012, §§7.11 e 7.22). |
| 2011 | TCU: SGO cobria ~1.200 de ~4.500 OAEs do DNIT (≈25%), disponível só na intranet, sem atualização; das 139 críticas/problemáticas, **apenas 5** tinham tido contrato de restauração (consulta ao sistema de contratos Sindec) (725/2012, §§1.12, 3.20, 7.21). |
| 2013 | 6.662 OAEs catalogadas na malha pavimentada; Pregão 057/2012 previa inspecionar 5.114 OAEs em 3 anos; 188 vistoriadas até o monitoramento (Acórdão 1336/2013). |
| 2014 | 5.808 OAEs sob o DNIT; 2.925 inspecionadas e 900 cadastradas no novo SGO (Acórdão 1185/2020, relatório). |
| 2017 | 8.157 OAEs estimadas; 4.752 no SGO; 204 problemáticas (195) ou críticas (9), só 19 com projeto contratado; **38 inspeções rotineiras no ano** (13% das 282 de 2016 e 3% das 1.154 de 2015) (1185/2020). |
| 13/03/2019 | 459 OAEs do SGO classificadas como problemáticas ou críticas (1185/2020, §10). |
| 2024 | **SGE** formalizado, com **6.833 OAEs** (pontes, viadutos, passarelas, pontilhões, passagens, bueiros, contenções, túneis); **178 críticas (2,6%)** e **758 ruins (11,1%)**; sob jurisdição do DNIT: 154 (2,3%) e 701 (10,4%). O DNIT ressalva que "crítica" ou "ruim" indica prioridade, não necessariamente perda de capacidade (Relatório de Gestão 2024, p. 93–94). |

**Norma DNIT 010/2024-PRO** (aprovada em 23/10/2024; revisão da 010/2004-PRO; PDF oficial, HTTP 200): inspeções alimentam o SGE.

| Tipo | Periodicidade | Entrega |
|---|---|---|
| Cadastral | primeira inspeção (construção/reabilitação) | cadastro no SGE (Anexo A) |
| Rotineira | 2 anos | cadastro no SGE (Anexo B) |
| Especial | 5 anos (ou sob demanda) | relatório no SGE |
| Extraordinária | sob demanda (incidente) | relatório no SGE |
| Intermediária | sob demanda | relatório no SGE |

Escala da norma (Anexo C): **5 Excelente** (sem problemas) · **4 Boa** (sem problemas importantes) · **3 Regular** (potencialmente problemática) · **2 Ruim** (problemática; recuperação a curto prazo) · **1 Crítica** (risco tangível de colapso; pode exigir restrição de carga ou interdição). Nota final calculada pelo SGE ou, alternativamente, a menor nota dos elementos estruturais.

**ABNT NBR 9452** (Inspeção de pontes, viadutos e passarelas — Procedimento): edição de 12/2023 listada como vigente no catálogo Target (01/12/2026). Classifica por parâmetros estrutural, funcional e de durabilidade. **[não verificado no texto da norma — norma paga]**: apresentações técnicas citam notas 1 (crítica) a 5 (excelente), algumas com 0 (emergencial).

### 1.3 Campo a campo: o que é aberto e o que exige LAI

| Campo pedido | Aberto? | Onde / como obter |
|---|---|---|
| Código OAE | Sim | `vw_oae.Codigo_OAE` |
| Código SGO | Parcial (60%) | `vw_oae.Codigo_SGO` |
| BR | Derivável | 3 dígitos do `Codigo_OAE`, ou apigeo |
| km | Derivável | apigeo `rotas/localizarkm` (lat/lng) |
| UF | Derivável | 2 letras do `Codigo_OAE`, ou apigeo |
| Coordenadas | Sim | `Latitude`, `Longitude`, `geom` |
| Tipo | Sim | `Tipo_OAE` |
| Extensão, largura, nº de faixas, vão máximo | **Não** | SGE (ficha cadastral) → LAI (template 01). Para concessões federais, a ANTT prevê "extensão" no dicionário "Pontes e similares", sem dados publicados. |
| Trem-tipo / classe de projeto, sistema estrutural, material, ano de construção | **Não** | SGE / projeto original → LAI |
| Nota técnica (1–5) e data da última inspeção | **Não** (só agregados no Relatório de Gestão) | SGE → LAI |
| Intervenções (histórico) | **Não** como série | PNCP (contratos novos, por texto do objeto) + CKAN Acompanhamento de Contratos + LAI |
| Projeto executivo (PDF/DWG/BIM), memória de cálculo | **Não** de forma sistemática | Às vezes anexo no PNCP (anteprojeto/projeto básico de contratação integrada); senão LAI + art. 93 da Lei 14.133 |
| Custo por ponte vs. custo do contrato | Só por contrato | PNCP (valor estimado/homologado/global, termos aditivos); contratos de "manutenção de N OAEs" não discriminam ponte a ponte → pedir planilha/medição por LAI |
| Construtora / projetista histórica | Só contratos recentes | PNCP (2021+), CKAN do DNIT; antigos → LAI |
| Atrasos | Parcial | CKAN DNIT (`DT_TER_PRV` × `DT_TER_ATZ`), ObrasGov (`dt_final_prevista` × `dt_final_efetiva`), aviso de obra paralisada (Lei 14.133, art. 115, §6º) |

### 1.4 Demais sistemas do DNIT citados no escopo

- **VGeo** (`servicos.dnit.gov.br/vgeo/`, HTTP 200): visualizador Leaflet estático; consome o GeoServer e a apigeo (`js/vgeoToolControl.js` chama `apigeo/snv/bbox` e `apigeo/rotas/localizarkm`). Não há exportação em massa pela interface; usar o WFS.
- **SNV**: camada `vw_snv_rod` (WFS) e planilhas no CKAN (`jurisdicao-de-vias`, até jul/2024).
- **Dados Abertos (CKAN)** (`servicos.dnit.gov.br/dadosabertos`, 12 conjuntos): **nenhum** sobre OAE. Os relevantes para custo e prazo:
  - `acompanhamento-de-contratos` (semestral; arquivo de 02/12/2025): `NU_CON_FORMATADO`, `DS_OBJETO`, `DT_INICIO`, **`DT_TER_PRV` (término previsto)**, **`DT_TER_ATZ` (término atualizado)**, `VL_INICIAL`, `DS_SITUACAO_OBRA`, `DS_FASE_OBRA`, `DT_TERMINO_CONSOLIDADO_CONTRATO`, `DESCRICAO_BR`, `DESC_VERSAO_LEI` etc.
  - `andamento-de-obras` (SUPRA): Região, UF, Lote, BR, Contrato, Empresa, Objeto, Data Início/Término, Supervisora, Extensão, Valor Vigente.
- **SIAC**: **não localizado** como sistema público do DNIT nesta pesquisa. O TCU (725/2012, §7.21) cita o **Sindec** como o sistema que "registra os contratos da autarquia". Hoje os dados de contratos saem no CKAN e no PNCP.
- **PROARTE** (`gov.br/dnit/pt-br/servicos/proarte`, HTTP 200): programa de manutenção e reabilitação. 2024: 49 planos de trabalho com 1.844 OAEs; 802 OAEs com contrato de manutenção; 74 anteprojetos de reabilitação, 23 contratados (Relatório de Gestão 2024). A versão de 2011 foi cancelada após representação ao TCU (Acórdão 3009/2011).
- **Mapas de OAE por UF** (PDF, março/2023, ex.: SP, HTTP 200): só visual.
- **SICRO** (`gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/custos-referenciais/sistemas-de-custos`, HTTP 200): preço de referência por UF/mês; não traz custo realizado por obra.
- **Processos SEI**: o PNCP traz `link_processo_eletronico` do SEI do DNIT, mas o link redireciona para a tela de login (verificado) — não é acesso público.

---

## 2. Estados, municípios e concessões

| Órgão | O que há de aberto (verificado) | O que falta → como obter |
|---|---|---|
| **DER-SP** | Site (HTTP 200); página "Dados Abertos, Transparência e Agilidade" lançada em 25/03/2025 (contratos, ativos rodoviários, anuário de acidentes, tráfego — segundo notícia oficial; página não aberta nesta pesquisa). Editais/contratos de OAE no PNCP (ex.: recuperação de estacas metálicas dos apoios 02 e 03 de OAE no km 160+810 da SP-563, ABTEC Engenharia, R$ 1,72 mi). | Inventário com notas, inspeções e projetos, que ficam no **SIGOA** (Sistema de Gerência de OAEs do DER-SP, descrito em documento técnico público da projetista Maubertec) → Fala.SP (template 02). |
| **ARTESP** | CKAN com 49 conjuntos (normas técnicas, especificações, BIM); nenhum relatório de inspeção de OAE. | Relatórios de monitoração/inspeção das concessionárias (Eixo SP, Arteris ViaPaulista, CCR, EcoRodovias) → Fala.SP à ARTESP (template 03). |
| **ANTT** | CKAN com 106 conjuntos; "Pontes e similares" (atualizado 28/10/2026) só com dicionário em PDF (concessionária, tipo, nome, extensão, rodovia, sentido, km e coordenadas iniciais/finais — sem condição); conjuntos de investimentos (planejamento, acompanhamento, inexecução). | Dados do próprio "Pontes e similares", relatórios de monitoração de OAE → Fala.BR à ANTT. |
| **DAER-RS** | Site (HTTP 200); no PNCP, edital de serviços técnicos para inspeções cadastrais e rotineiras de OAEs. | Inventário e notas → LAI estadual. [não inspecionado em profundidade] |
| **DER/DEER-MG** | Site (HTTP 200); no PNCP, análise de conformidade de OAE (ponte sobre o Rio São Francisco) e contratação integrada de projeto executivo + obras. | Idem. [não inspecionado em profundidade] |
| **DER-PR** | Site (HTTP 200); no PNCP, edital de inspeção e cadastro de OAEs. | Idem. [não inspecionado em profundidade] |
| **SC (SIE-SC)** | Site (HTTP 200); no PNCP, editais da Secretaria de Estado de Infraestrutura (ex.: contratação integrada de projeto básico). | Idem. [não inspecionado em profundidade] |
| **São Paulo (capital)** | GeoSampa WFS `geoportal:obra_arte`: **6.548 OAEs** (ponte, viaduto, passarela, pontilhão) com tipo, escala e ano de referência; página da SIURB sobre OAEs e o programa de recuperação de pontes e viadutos; planilha de túneis (11/10/2023). | Laudos de inspeção, notas e projetos → e-SIC municipal. |

O CREA-RS publica a cartilha "Manutenção das obras de arte especiais (OAE)" para municípios gaúchos (PDF de 26 p. no site do CREA-RS), resultado de projeto do TCE-RS com o CREA-RS iniciado em agosto de 2015; o texto afirma que a falta de conhecimento sistematizado do estado das OAEs "torna impraticável a destinação adequada de recursos".

---

## 3. Licitações e contratos: onde está cada informação

| Informação | Onde (verificado) | Observação |
|---|---|---|
| Custo estimado/homologado | PNCP: `valor_total_estimado`, `valor_total_homologado` (busca e `/api/consulta/v1/orgaos/{cnpj}/compras/{ano}/{seq}`) | Orçamento sigiloso aparece como 0 ou nulo |
| Custo contratado | PNCP: `/api/pncp/v1/orgaos/{cnpj}/contratos/{ano}/{seq}` (`valorInicial`, `valorGlobal`); CKAN DNIT `VL_INICIAL` | `/api/consulta/v1/.../contratos/...` deu 403; usar `/api/pncp/v1` |
| Aditivos e apostilamentos | PNCP `/contratos/{ano}/{seq}/termos`: tipo, número, prazo aditado (dias), valor acrescido, novo valor global, se altera valor/vigência/reajuste | HTTP 204 = sem termos publicados |
| Construtora vencedora | Editais: `/compras/{ano}/{seq}/itens/{n}/resultados` (razão social, CNPJ, porte, valor homologado, desconto); contratos: `niFornecedor`/`nomeRazaoSocialFornecedor` | — |
| Prazo previsto | Vigência do contrato (PNCP); `DT_TER_PRV` (CKAN DNIT); `dt_final_prevista` (ObrasGov) | — |
| Prazo real / atraso | `DT_TER_ATZ` e `DS_SITUACAO_OBRA` (CKAN DNIT); `dt_final_efetiva`, `/execucao-fisica`, `/historico-situacao-cancelada-paralisada` (ObrasGov) | **Não existe no PNCP** |
| Anexos (edital, TR, anteprojeto, projeto básico, planilha) | PNCP `/compras/{ano}/{seq}/arquivos` e `/contratos/{ano}/{seq}/arquivos` → URL `.../arquivos/{n}` (download `application/octet-stream`, nome no `Content-Disposition`) | Lei 14.133, art. 25, §3º obriga publicar projetos e anexos com o edital, sem cadastro |
| Quantitativos e preços unitários contratados e executados | Obrigação legal: Lei 14.133, art. 94, §3º (25 dias úteis após a assinatura; 45 dias úteis após a conclusão) em sítio oficial | Cumprimento varia; cobrar por LAI |
| Pagamentos efetivos | Portal da Transparência (API exige chave; sem chave → HTTP 401) | — |
| Obras com recurso federal em estados/municípios | ObrasGov API (`api-publica.obrasgov.gestao.gov.br/obras/...`); Transferegov | `desc_nome=ponte` → 1.070 projetos de investimento |
| Preço de referência | SICRO (DNIT) | Comparar planilha do edital com SICRO da UF/mês |
| Projeto (PDF/DWG/BIM) não anexado | LAI ao órgão contratante | Templates 01–04 |

---

## 4. Coleta real no PNCP (`scripts/fetch_pncp_oae.py`)

### 4.1 Como a coleta funciona

- `python scripts/fetch_pncp_oae.py` (só biblioteca padrão; opções `--max-enrich`, `--max-pages`, `--skip-wfs`, `--km-amostra`).
- **Busca:** 8 frases entre aspas (`"obra de arte especial"`, `"obras de arte especiais"`, `"OAE"`, `"ponte sobre"`, `"viaduto"`, `"recuperação de ponte"`, `"construção de ponte"`, `"passarela"`) × 2 tipos (`edital`, `contrato`), até 3 páginas de 100, mais recentes primeiro. Teste: sem aspas, `q=ponte obra de arte especial` devolve qualquer documento com uma das palavras (1º resultado foi um Conselho Regional de Química, R$ 850).
- **Filtro de relevância** (regras gravadas em `metadados.filtro_relevancia`): exige termo de OAE fora de nome de município homônimo (Ponte Nova, Viadutos/RS etc.) **e** termo de engenharia/obra, e descarta termos de exclusão (eventos, toldos, ponte rolante, passarela coberta, material esportivo etc.).
- **Enriquecimento** de 100 registros, estratificado: 40 federais, 30 estaduais/distritais, 30 municipais, alternando contrato e edital. Edital → detalhe + itens + vencedor por item + anexos. Contrato → detalhe + termos aditivos/apostilamentos + anexos.
- **Rastreabilidade:** cada chamada fica em `metadados.requisicoes` (URL, status HTTP, horário UTC, bytes, ms). Nenhum registro é criado sem resposta HTTP 200.
- O mesmo script baixa o WFS `vgeo:vw_oae` e localiza 25 OAEs no SNV pela apigeo (§1.1).

### 4.2 Resultado da coleta de 01/12/2026

| Medida | Valor |
|---|---|
| Coleta | 01/12/2026, 05:44:42–05:54:30 UTC |
| Requisições | 408 (363 × HTTP 200; 44 × HTTP 204 = contrato sem termo aditivo; 1 queda de conexão no detalhe de uma compra, recuperada na nova tentativa) |
| Itens únicos baixados | 3.660 |
| Descartados | 1.468 sem termo de OAE · 90 com termo de exclusão · 91 sem termo de engenharia |
| **Registros relevantes gravados** | **2.011** (1.080 editais/compras e 931 contratos) |
| Por esfera | municipal 1.258 · estadual 405 · federal 319 · distrital 14 · não se aplica 15 |
| UFs com mais registros | RS 319 · MG 252 · GO 180 · SP 172 · SC 152 · PR 147 · MT 84 · DF 74 · RJ 67 · PA 65 |
| Categorias (um registro pode ter mais de uma) | construção 1.019 · recuperação/reforço 749 · projeto 449 · aquisição de material 203 · inspeção/laudo 65 · supervisão 43 · outros 184 |
| **Registros enriquecidos** | **100** — 90 têm todos os campos pedidos (órgão, objeto, UF, município, valor, data, modalidade, link) e lista de anexos com HTTP 200 |
| Editais com vencedor identificado | 35 de 50 |
| Contratos com termo aditivo/apostilamento | 16 de 50 |
| Totais no índice do PNCP | ex.: "obra de arte especial" = 247 editais e 104 contratos; "viaduto" = 1.112 editais; "ponte sobre" = 256.147 editais (frase comum; por isso o corte em 300 por consulta) |

**Precisão do filtro:** amostra aleatória de 25 registros não enriquecidos (semente fixa) na primeira rodada: 24 de OAE de fato; o falso positivo ("Cobertura/Passarela/Toldo/Barraca", catálogo Contrata+Brasil) levou à regra de exclusão de toldos/barracas. Os 30 registros municipais enriquecidos foram lidos um a um: todos tratam de OAE (inspeção, projeto, construção, recuperação, viadutos, trincheiras).

### 4.3 Exemplos verificados (do arquivo)

| Controle PNCP | Órgão | Objeto (resumo) | Valor | Empresa | O que o registro mostra |
|---|---|---|---|---|---|
| 04892707002235-1-000059/2026 | DNIT SR-MT | Recuperação emergencial da Ponte Milton Guilherme (Rio Guaporé, BR-174/MT, km 81,20, 182 m) | R$ 15.553.547,14 (homologado) | Elsali Engenharia (vencedor) | **11 anexos, incluindo o projeto de reforço em 4 volumes** (relatório de projeto, projeto de execução, memória justificativa, orçamento) |
| 04892707000100-2-000127/2026 | DNIT | Projetos e reabilitação de 4 OAEs no RS — duas na BR-290/RS (ponte sobre a Sanga Sinassina e Ponte Internacional Getúlio Vargas–Agustín Pedro Justo), mais as pontes sobre o Rio Butuí e o Arroio do Salso | R$ 122.690.000,00 | Arteleste Construções | Apostilamento elevou o valor global para R$ 124.595.245,89; vigência até 24/08/2031 |
| 04892707000100-2-000156/2026 | DNIT | Projetos e reabilitação da ponte sobre o Rio Casca (BR-262/MG) | R$ 13.009.098,21 | CCL Construtora Capital | Apostila de reajuste (+R$ 333.883,63); liga ao edital de origem 04892707002405-1-000035/2025 |
| 17309790000194-2-000340/2026 | DER-MG | Inspeções cadastrais, rotineiras e extraordinárias e projetos de recuperação/reforço de OAEs em todo o estado | R$ 43.267.096,79 | Modera Engenharia | Vigência 16/10/2026–19/09/2031 |
| 17309790000194-1-000118/2026 | DER-MG | Projeto executivo e obras da MGC-455 (Uberlândia–Campo Florido, lote 2), incluindo OAEs | estimado R$ 283.875.682,53; homologado R$ 231.898.045,05 | LCM Construção (vencedor) | Diferença estimado × homologado (−18%) |
| 43052497000102-2-000051/2026 | DER-SP | Recuperação de OAE na SP-225, km 38+500, Pirassununga | R$ 434.000,00 | Olipol Engenharia | 1 termo aditivo (out/2026) |
| 43052497000102-2-000199/2026 | DER-SP | Recuperação das estacas metálicas dos apoios 02 e 03 de OAE no km 160+810 da SP-563 | R$ 1.721.663,63 | ABTEC Engenharia | Contrato com PDF anexo |
| 46392171000104-2-000014/2024 | SIURB (Prefeitura de SP) | Inspeção rotineira e funcional de OAEs em 206 locais | R$ 4.619.175,08 | SP Obras | — |
| 46392171000104-2-000004/2023 | SIURB (Prefeitura de SP) | Solução de gestão e visão situacional das OAEs (fornecimento, instalação e manutenção) | R$ 365.617.262,98 | ARC Comércio, Construção e Administração de Serviços | Vigência 2023–2028 |
| 18715383000140-2-002603/2026 | Prefeitura de Belo Horizonte | Recuperação e manutenção de OAEs do Anel Rodoviário (trecho municipalizado) | R$ 15.197.333,00 | GPO Mercantil e Engenharia | Anexos "QUANTITATIVOS" e "CRONOGRAMA"; apostilamento de R$ 508.517,96 |

Cada registro traz `link_pncp` (página no app do PNCP, montada a partir do `item_url` da API — o app é uma SPA, então o link não pode ser validado por HTTP), URLs de API usadas e as URLs diretas de download dos anexos.

### 4.4 O que o PNCP entrega e o que não entrega

- **Entrega:** objeto, órgão/unidade, UF/município, modalidade e amparo legal, valores estimado/homologado/contratado, vencedor por item (CNPJ, porte, desconto), vigência do contrato, termos aditivos e apostilamentos (prazo aditado, valor acrescido, novo valor global), anexos em PDF — inclusive, em alguns casos, **o projeto completo** (exemplo da Ponte Milton Guilherme). Nos 100 enriquecidos, 12 títulos de anexo contêm "projeto" (1 deles "anteprojeto"), 6 "orçamento", 4 "termo de referência" e 1 "cronograma".
- **Não entrega:** data real de conclusão e medições; vínculo com o código da OAE (é preciso casar BR + km + nome do rio do texto do objeto com o `vw_oae`); custo por ponte em contratos de "manutenção de N OAEs"; contratos anteriores à Lei 14.133/2021 de forma completa.
- **Detalhes técnicos testados:** `tam_pagina` aceitou até 500; `GET /api/consulta/v1/orgaos/{cnpj}/contratos/{ano}/{seq}` devolve 403 (usar `/api/pncp/v1/...`); `/api/pncp/v1/.../compras/{ano}/{seq}` devolve 301 para a API de consulta; `/termos` devolve 204 quando não há termos; anexos vêm como `application/octet-stream` com o nome do arquivo no `Content-Disposition`; os links de processo SEI do DNIT exigem login.
- **No índice de busca**, em editais, os campos `data_inicio_vigencia`/`data_fim_vigencia` trazem a janela do certame, não a vigência de contrato; o script os grava como `indice_janela_edital` para não confundir com prazo de obra.

---

## 5. Mecanismos jurídicos para obter projetos, inspeções e medições

### 5.1 LAI (Lei 12.527/2011) e Decreto 7.724/2012 — conferidos no Planalto

- **Não precisa dizer por quê:** "São vedadas quaisquer exigências relativas aos motivos determinantes da solicitação de informações de interesse público" (LAI, art. 10, §3º).
- **Prazo:** acesso imediato ou até 20 dias (LAI, art. 11, §1º; Decreto, art. 15), prorrogável por 10 dias "mediante justificativa encaminhada ao requerente antes do término do prazo inicial" (Decreto, art. 16).
- **Formato:** informação digital é entregue em formato digital, com anuência do requerente (LAI, art. 11, §5º); se já publicada, o órgão deve indicar onde (§6º).
- **O que se pode pedir:** documentos produzidos ou acumulados pelo órgão e também a informação "produzida ou custodiada por pessoa física ou entidade privada decorrente de qualquer vínculo" com ele (LAI, art. 7º, II e III) — cobre relatórios de concessionárias e projetos de contratadas. Documento usado como fundamento de decisão tem acesso "assegurado com a edição do ato decisório" (art. 7º, §3º).
- **Acesso parcial:** "certidão, extrato ou cópia com ocultação da parte sob sigilo" (LAI, art. 7º, §2º).
- **Limites do Decreto 7.724, art. 13:** pedidos genéricos, desproporcionais/desarrazoados ou que exijam "trabalhos adicionais de análise, interpretação ou consolidação"; no último caso o órgão deve indicar onde estão os dados (parágrafo único). Daí os templates pedirem documentos existentes, um a um.
- **Recursos (federal):** autoridade superior (10 dias para recorrer, 5 para decidir — LAI, art. 15; Decreto, art. 21) → dirigente máximo (art. 21, parágrafo único) → **CGU** (art. 23; LAI, art. 16) → **CMRI** (art. 24; LAI, art. 16, §3º). Omissão: reclamação à autoridade de monitoramento (LAI, art. 40), a partir de 30 dias do pedido (Decreto, art. 22).
- **São Paulo:** Decreto estadual **68.155/2023** (ALESP, conferido): pedido pela Plataforma Integrada de Ouvidoria e Acesso à Informação — hoje **Fala.SP** (art. 13; motivo não pode ser exigido, §3º); 20 + 10 dias (art. 14); recursos à autoridade superior (art. 19), à **Controladoria Geral do Estado** (art. 20) e à **Comissão Estadual de Acesso à Informação – CEAI** (art. 21), 10 dias cada.

### 5.2 Lei 14.133/2021 — transparência e direitos sobre projetos (conferida no Planalto)

- **Art. 25, §3º:** "Todos os elementos do edital, incluídos minuta de contrato, termos de referência, anteprojeto, **projetos** e outros anexos, deverão ser divulgados em sítio eletrônico oficial na mesma data de divulgação do edital, sem necessidade de registro ou de identificação para acesso."
- **Art. 54:** publicidade do edital "mediante divulgação e manutenção do inteiro teor do ato convocatório e de seus anexos no PNCP".
- **Art. 94, §3º:** em obras, divulgar em sítio oficial os quantitativos e preços unitários contratados (até 25 dias úteis após a assinatura) e **executados** (até 45 dias úteis após a conclusão).
- **Art. 115, §6º:** obra paralisada por mais de 1 mês → "aviso público de obra paralisada, com o motivo e o responsável pela inexecução temporária [...] e a data prevista para o reinício", em sítio oficial e em placa no local.
- **Art. 174:** PNCP como sítio oficial de "divulgação centralizada e obrigatória dos atos exigidos por esta Lei".
- **Art. 93 (cessão obrigatória):** nas contratações de projetos ou serviços técnicos especializados, "o autor deverá ceder todos os direitos patrimoniais a eles relativos para a Administração Pública, hipótese em que poderão ser livremente utilizados e alterados por ela em outras ocasiões, sem necessidade de nova autorização de seu autor". Regra equivalente para contratos antigos: **Lei 8.666/1993, art. 111** (a Administração só podia contratar, pagar ou receber projeto "desde que o autor ceda os direitos patrimoniais a ele relativos").

### 5.3 Lei 9.610/1998 — por que "direito autoral" não justifica negar acesso

- Projetos de engenharia são obras protegidas (art. 7º, X).
- **Direitos morais** (art. 24: autoria, integridade etc.) são inalienáveis (art. 27) — preservados citando o autor.
- **Direitos patrimoniais** (art. 28: "utilizar, fruir e dispor"; art. 29: reprodução, edição etc. dependem de autorização) — **já foram cedidos à Administração** (art. 93 da Lei 14.133 / art. 111 da Lei 8.666). Sem terceiro titular, não há direito a violar.
- A própria Lei 9.610 permite usar obras "para produzir prova judiciária ou administrativa" (art. 46, VII).
- A Lei 9.610 não cria hipótese de sigilo; a LAI só admite as restrições legais específicas (arts. 21 a 31). E o projeto anexo ao edital tem publicação **obrigatória** (Lei 14.133, art. 25, §3º).
- **"Segredo industrial":** a LAI ressalva o segredo industrial "decorrente da exploração direta de atividade econômica" (art. 22) e o Decreto 7.724 exclui informações empresariais obtidas por agências reguladoras "cuja divulgação possa representar vantagem competitiva a outros agentes econômicos" (art. 5º, §2º). Relatório de inspeção de ponte pública não é método produtivo nem vantagem competitiva; no máximo, tarjar trechos.
- **"Trabalho adicional":** só vale para análise/consolidação nova (Decreto, art. 13, III). Cópia de documento existente não é trabalho adicional.

### 5.4 Limites legítimos

- **Segurança (LAI, art. 23):** informações cuja divulgação possa "pôr em risco a vida, a segurança ou a saúde da população" (inciso III) ou "sistemas, bens, instalações ou áreas de interesse estratégico nacional" (inciso VI) **podem ser classificadas**, mas só por ato formal da autoridade competente (Decreto 7.724, art. 30), registrado em **Termo de Classificação de Informação – TCI** (art. 31). Sem TCI, não há sigilo; com TCI, cabe acesso à parte não classificada (LAI, art. 7º, §2º).
- **Dados pessoais (LAI, art. 31; LGPD):** CPF, endereço e contato de profissionais em ARTs e relatórios → tarja, não negativa.
- **Inexistência:** o órgão deve declarar que não tem a informação e indicar quem tem (LAI, art. 11, §1º, III). A inexistência de inspeção também é um dado.

### 5.5 Rodovias concedidas

- A concessionária com fins lucrativos **não** está sujeita diretamente à LAI (o art. 2º só alcança entidades privadas **sem fins lucrativos** que recebam recursos públicos).
- O poder concedente deve fiscalizar (Lei 8.987/1995, art. 3º e art. 29, I) e "terá acesso aos dados relativos à administração, contabilidade, recursos técnicos, econômicos e financeiros da concessionária" (art. 30). Os relatórios entregues à agência são documentos públicos (LAI, art. 7º, II e III).
- **SP:** ARTESP via Fala.SP. **Federal:** ANTT via Fala.BR.

### 5.6 Templates prontos

| Arquivo | Uso |
|---|---|
| `templates-lai/01-fala-br-dnit-projeto-sgo.md` | DNIT: ficha SGE/SGO, inspeções com nota, projeto (PDF/DWG/IFC), contratos e medições, ARTs |
| `templates-lai/02-sic-sp-der-sp-oae.md` | DER-SP via Fala.SP (o SIC.SP foi substituído): base de OAEs (opção A) ou OAE específica (opção B) |
| `templates-lai/03-sic-sp-artesp-concessionaria.md` | ARTESP (e ANTT, adaptando): cadastro e relatórios de monitoração/inspeção de OAEs das concessionárias |
| `templates-lai/04-recurso-lai-direito-autoral.md` | Recurso modular contra negativas por direito autoral, segredo industrial, trabalho adicional, segurança, documento preparatório e LGPD |

---

## 6. TCU — acórdãos verificados

Todos conferidos na API de jurisprudência do TCU (`pesquisa.apps.tcu.gov.br/rest/publico/base/acordao-completo/documentosResumidos`) e, quando há números, no inteiro teor (PDF oficial).

### 6.1 Gestão de OAEs do DNIT (a cadeia principal)

| Acórdão | Sessão | Relator | Processo | Resumo factual |
|---|---|---|---|---|
| **2864/2010-Plenário** | 27/10/2010 | Augusto Nardes | TC 001.746/2005-3 | Representação sobre o desabamento de ponte da BR-116 (Régis Bittencourt). Justificativas dos gestores acatadas (imprevisibilidade, sem nexo causal), mas com "indícios de insuficiência das ações de conservação e manutenção das pontes rodoviárias"; deu origem à auditoria operacional. |
| **3009/2011-Plenário** | 16/11/2011 | José Múcio Monteiro | TC 009.187/2011-1 | Representação sobre o PROARTE: critérios de seleção que não seguiam a criticidade (das 139 OAEs críticas/problemáticas do SGO de 2002–04, só 5 tiveram intervenção em ~8 anos e só 23, ou 17%, entraram no programa); orçamento-padrão; sobrepreço em itens (ex.: 132% e 118% em GO e ES num serviço; ~390% em outro). Arquivado por perda de objeto porque o DNIT cancelou o Proarte; plano de ação em 45 dias. |
| **725/2012-Plenário** | 28/03/2012 | José Múcio Monteiro | TC 003.134/2011-3 | Auditoria operacional de manutenção de OAEs. SGO com ~25% das OAEs e dados de 2004; 5.162 OAEs identificadas na malha pavimentada (4.469 sob o DNIT); 41% das unidades locais inspecionavam a cada ≤2 anos e 31% só com dano grave; 41% dos supervisores sem experiência em OAE; supervisores relataram 155 OAEs com danos graves (4,4% de 3.491) e 44 colapsos em 10 anos. Determinou inventário completo e atualizado no SGO (9.1.1), recuperação urgente das críticas/problemáticas (9.1.2), plano de ação em 60 dias (9.1.3) e revisão de pessoal (9.1.5). |
| **1336/2013-Plenário** | 29/05/2013 | José Múcio Monteiro | TC 009.746/2012-9 | Monitoramento: levantamento sem sistema informatizado consolidado, ritmo de capacitação insuficiente, "obras identificadas em situação crítica em 2004 ainda continuam sem reparos"; 6.662 OAEs catalogadas. |
| **1185/2020-Plenário** | 13/05/2020 | Raimundo Carreiro | TC 001.166/2014-0 | Encerra o monitoramento: em 2017, 8.157 OAEs estimadas, 4.752 no SGO, 204 problemáticas/críticas, 38 inspeções rotineiras. Determina ao DNIT informar no Relatório de Gestão o total de OAEs, o total no SGO, as problemáticas/críticas, projetos contratados e inspeções (9.2.1) e o andamento do BIM-BR no Proarte (9.2.2). |
| **1763/2025-Plenário** | 06/08/2025 | Jhonatan de Jesus | TC 026.060/2024-8 | Auditoria da política de manutenção da malha federal (ação 163Q): recursos insuficientes, falta de estudos preditivos e de indicadores de efetividade. |

### 6.2 Pontes específicas, sobrepreço, aditivos e atrasos

| Acórdão | Sessão | Relator | Processo | Resumo factual |
|---|---|---|---|---|
| **1791/2026-Plenário** | 08/07/2026 | Jorge Oliveira | TC 021.155/2025-9 | Fiscobras 2026 — reconstrução da **Ponte JK** (Aguiarnópolis/TO–Estreito/MA, BR-226). Colapso do vão central em 22/12/2024 com vítimas fatais e derramamento de produtos perigosos no Tocantins; antes disso, a concorrência de reabilitação (90146/2024-23) fracassara com todos os licitantes inabilitados. Materialidade R$ 174.645.406,42 (contrato + aditivos, dez/2024); obra emergencial de 356 dias até 22/12/2025. Achados: critério de medição não previsto em contrato, item orçamentário assemelhado a verba, orçamento paramétrico com fragilidades. Ciência e arquivamento. |
| **2516/2025-Plenário** | 29/10/2025 | Jorge Oliveira | TC 017.025/2025-7 | Solicitação do Congresso sobre a Ponte JK; atendida parcialmente, questões remanescentes em outro processo. |
| **675/2026-Plenário** | 18/03/2026 | Walton Alencar Rodrigues | TC 005.148/2026-0 | Cautelar contra contratação **em duplicidade** da nova ponte da BR-153 (divisa GO/MG): obra prevista na concessão (Rodovia Sertaneja, ANTT) e licitada também pelo DNIT. |
| **2776/2026-Plenário** | 07/10/2026 | Walton Alencar Rodrigues | TC 005.148/2026-0 | Mérito: determina ao DNIT revogar a Concorrência Eletrônica 0480/24-12 e recomenda à ANTT avaliar antecipar, via Rota Sertaneja MG-GO (Way153), a Ponte Ciro Gomes de Almeida (Fator A, Anexo 5 do Contrato 4/2025). |
| **1466/2025-Plenário** | 02/07/2025 | Walton Alencar Rodrigues | TC 007.335/2024-5 | Pedido de reexame — RDC da ponte sobre o Rio Mamoré (Brasil–Bolívia): habilitação técnico-operacional; recurso negado. |
| **2761/2026-Plenário** | 07/10/2026 | Benjamin Zymler | TC 011.863/2026-9 | Fiscobras 2026 — BR-230/PB: deficiências e desatualizações no projeto executivo de referência, revisões de projeto em fase de obras, impropriedades em cláusulas de edital e contrato e fragilidades na análise dos efeitos da interseção com um complexo de ponte (nome truncado no sumário da API). |
| **1886/2022-Plenário** | 17/08/2022 | Bruno Dantas | TC 014.951/2021-5 | BR-470/SC (inclui OAEs): ordem de serviço antes da declaração de utilidade pública; sobrepreço por equipamento em duplicidade. |
| **1912/2023-Plenário** | 13/09/2023 | Benjamin Zymler | TC 005.088/2023-2 | Fiscobras 2023 — BR-135/MG (implantação, pavimentação e OAE), licenciamento transferido ao contratado. |
| **2103/2018 e 1922/2019-Plenário** | 05/09/2018 e 21/08/2019 | Marcos Bemquerer / Bruno Dantas | TC 015.433/2018-8 | Fiscobras 2018 — edital da ponte sobre o Rio Ibicuí (BR-472/RS): cautelar, depois revogada com determinações. |
| **2218/2026-1ª Câmara** | 12/05/2026 | Benjamin Zymler | TC 041.574/2021-4 | TCE Pelotas/RS: superfaturamento por sobrepreço nas OAEs (recuperação de pontes com recurso federal). |
| **2531/2026-Plenário** | 16/09/2026 | Benjamin Zymler | TC 005.152/2026-7 | FIOL lote 2 (ferrovia): atrasos e inconformidades na implantação de OAE. |
| **3965/2026-2ª Câmara** | 04/08/2026 | Augusto Nardes | TC 017.918/2024-3 | TCE — pontes e bueiro: sobrepreço e superfaturamento; contas irregulares, débito e multa. |
| **4319/2026-2ª Câmara** | 11/08/2026 | Augusto Nardes | TC 003.986/2025-0 | TCE — restabelecimento de trafegabilidade em pontes: pagamento por serviços não executados. |
| **3631/2026-1ª Câmara** | 14/07/2026 | Augusto Sherman | TC 001.650/2022-0 | TCE — recuperação de pontes executada em desacordo com projetos, falhas construtivas. |
| **1923/2004-Plenário** | 01/12/2004 | Marcos Vinicios Vilaça | TC 005.738/2002-5 | Fiscobras 2002 — nova ponte sobre o canal do Estreito dos Mosquitos/MA: projeto básico com mais de dez anos, preços sem demonstração de razoabilidade. |

### 6.3 Auditoria de pontes de 2025 (consulta pública)

O TCU abriu em 11/02/2025 consulta pública sobre segurança das pontes; encerrou em 30/04/2025 com **485 contribuições sobre 365 pontes** "das três esferas de governo" e anunciou auditoria da gestão de manutenção da malha federal (DNIT e ANTT, trechos diretos e concedidos) com início previsto para junho/2025 (notícias oficiais do portal do TCU publicadas em 13/02/2025 e 09/05/2025). **O acórdão dessa auditoria não foi localizado** na base de jurisprudência em 01/12/2026 (buscas por "pontes", "consulta pública", "Sistema de Gerenciamento de Obras de Arte Especiais", 2025–2026).

### 6.4 Percentuais de pontes em estado crítico/ruim e sem inspeção — síntese das fontes oficiais

| Ano-base | Universo | Crítica | Problemática/Ruim | Inspeção | Fonte |
|---|---|---|---|---|---|
| 2002–2004 | 1.212 OAEs inspecionadas (SGO) | 28 (2,3%) | 111 (9,2%) | SGO cobria ~25% das OAEs | TCU 725/2012 |
| 2011 | 3.491 OAEs das ULs pesquisadas | — | 155 com danos graves (4,4%) | 41% das ULs inspecionavam a cada ≤2 anos | TCU 725/2012 |
| 2017 | 4.752 no SGO (de 8.157) | 9 | 195 | 38 inspeções rotineiras no ano | TCU 1185/2020 |
| 2019 | SGO | 459 problemáticas ou críticas (soma) | | — | TCU 1185/2020 |
| 2024 | 6.833 no SGE | 178 (2,6%) | 758 (11,1%) | — | DNIT, Relatório de Gestão 2024 |

O Confea citou, na audiência da Comissão de Viação e Transportes da Câmara em 04/11/2025, estimativa "divulgada pela mídia" de cerca de 11 mil estruturas em risco de colapso no país — número de imprensa, sem base oficial localizada.

---

## 7. CREA/CONFEA

- **ART:** "Todo contrato, escrito ou verbal, para a execução de obras ou prestação de quaisquer serviços profissionais referentes à Engenharia, à Arquitetura e à Agronomia fica sujeito à 'Anotação de Responsabilidade Técnica' (ART)" (Lei 6.496/1977, art. 1º, conferido no Planalto). O exercício profissional é regulado pela Lei 5.194/1966.
- **Regras atuais:** Resolução Confea **1.137/2023** (ART, Acervo Técnico-Profissional e Acervo Operacional; modelos de ART, CAT e CAO), atualizada pelo Plenário do Confea em **11/12/2025** (Sessão Plenária 1132, revisão dos modelos do Anexo I) — notícia oficial do Confea.
- **Acesso público às ARTs:** a consulta nos Creas é pontual (por número de ART/registro, variando por Crea); **não há base aberta por obra, por órgão contratante ou por coordenada**. A Proposta Confea CCEEC 14/2023 pediu QR Code nas ARTs de execução e consulta pública por endereço "obedecendo a Lei Geral de Proteção de Dados", sem dados pessoais; a Proposta CCEEC 10/2025 propõe "Consulta Pública Georreferenciada de ARTs, em portal aberto à sociedade e prefeituras". Ambas são **propostas**, não sistemas em operação. O site do CREA-SP bloqueou acesso automatizado (HTTP 403) nesta pesquisa.
- **Na prática:** para uma OAE pública, a ART de projeto, execução e inspeção está no processo do órgão contratante → pedir por LAI com tarja de CPF/endereço (templates 01 e 04).
- **Atuação sobre pontes:**
  - 04/11/2025 — audiência pública na Comissão de Viação e Transportes da Câmara sobre OAEs e o sistema "pare e siga"; o representante do Confea anunciou o **Comitê de Pontes e Viadutos do CREA-SP**, para priorizar situações por urgência (notícia oficial do Confea).
  - 07/10/2026 — o Confea apresentou ao presidente do TCU o **Observatório Nacional de Infraestrutura** ("monitoramento preventivo da infraestrutura crítica, com foco inicial em pontes e viadutos"); TCU e Confea assinaram **Termo de Compromisso Cidadão** sobre monitoramento de pontes e viadutos; o presidente do Confea falou em "mais de 5,5 mil pontes e viadutos que precisam ser fiscalizadas".
  - Desde 2015 — projeto TCE-RS/CREA-RS de gestão da manutenção de OAEs municipais, com cartilha publicada pelo CREA-RS.
  - Ponte JK (22/12/2024): imprensa noticiou que o Sistema Confea/Crea investigaria o colapso; **[não verificado]** — não foi localizado relatório técnico oficial do Confea/Crea sobre o caso.
- **Não localizado:** relatório oficial do CREA-RS especificamente sobre vistoria de pontes após as enchentes de 2024 (há notícias de mobilização de voluntários e de força-tarefa do Sistema Confea/Crea).

---

## 8. Lacunas e próximos passos sugeridos

1. Protocolar o template 01 para uma amostra de OAEs com nota pública desconhecida (ex.: as 25 da amostra de km) e medir prazo e qualidade da resposta.
2. Pedir ao DNIT (LAI) a **exportação do SGE** (cadastro + última nota por OAE) — o TCU já exige que o inventário exista e esteja "permanentemente disponível" (725/2012, 9.1.1).
3. Pedir à ANTT o arquivo de dados do conjunto "Pontes e similares" (só o dicionário está publicado).
4. Cruzar `vw_oae` (código/coordenada) com o texto dos objetos do PNCP (BR + km + nome do rio) para ligar contratos a pontes.
5. Baixar o CKAN "Acompanhamento de Contratos" completo e calcular atraso (`DT_TER_ATZ − DT_TER_PRV`) nos contratos de OAE.
6. Acompanhar o acórdão da auditoria de pontes anunciada pelo TCU em 2025.

## Fontes consultadas (todas acessadas em 01/12/2026)

- DNIT GeoServer: https://servicos.dnit.gov.br/dnitgeo/geoserver/ows?service=WFS&request=GetCapabilities
- DNIT apigeo: https://servicos.dnit.gov.br/sgplan/apigeo/rotas/localizarkm
- DNIT VGeo: https://servicos.dnit.gov.br/vgeo/
- DNIT CKAN: https://servicos.dnit.gov.br/dadosabertos/api/3/action/package_search
- DNIT Relatório de Gestão 2024: https://www.gov.br/dnit/pt-br/acesso-a-informacao/auditoria/relatorio-de-gestao/Relatorio_de_Gestao_2024.pdf
- Norma DNIT 010/2024-PRO: https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/procedimento-pro/dnit_010_2024_pro.pdf
- PROARTE: https://www.gov.br/dnit/pt-br/servicos/proarte
- SICRO: https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/custos-referenciais/sistemas-de-custos
- PNCP: https://pncp.gov.br/api/search/ · https://pncp.gov.br/api/consulta/v1 · https://pncp.gov.br/api/pncp/v1
- ObrasGov API: https://api-publica.obrasgov.gestao.gov.br/obras/openapi.json
- Portal da Transparência API: https://api.portaldatransparencia.gov.br/swagger-ui/index.html
- ANTT CKAN: https://dados.antt.gov.br/dataset/pontes-similares
- ARTESP CKAN: https://dadosabertos.artesp.sp.gov.br/
- GeoSampa: http://wfs.geosampa.prefeitura.sp.gov.br/geoserver/geoportal/wfs · metadado https://metadados.geosampa.prefeitura.sp.gov.br/geonetwork/srv/api/records/6b416e05-cb9e-4976-9965-60ffaf3f5eeb
- SIURB: https://prefeitura.sp.gov.br/web/obras/acesso_a_informacao/_de_arte_especiais
- TCU jurisprudência (API): https://pesquisa.apps.tcu.gov.br/rest/publico/base/acordao-completo/documentosResumidos
- TCU notícias da consulta pública: https://portal.tcu.gov.br/imprensa/noticias/tcu-conclui-consulta-publica-sobre-pontes-federais-com-485-contribuicoes-da-sociedade · https://portal.tcu.gov.br/imprensa/noticias/tribunal-de-contas-da-uniao-quer-ouvir-a-populacao-sobre-seguranca-das-pontes-nas-rodovias
- Inteiro teor dos acórdãos 725/2012, 1336/2013, 1185/2020, 3009/2011, 1791/2026, 2776/2026, 1763/2025: https://contas.tcu.gov.br/sagas/SvlVisualizarRelVotoAc?codFiltro=SAGAS-SESSAO-ENCERRADA&seOcultaPagina=S&item0={366069, 467433, 706827, 349436, 913047, 916470, 891816}
- Legislação: https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm · https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/decreto/d7724.htm · https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm · https://www.planalto.gov.br/ccivil_03/leis/l9610.htm · https://www.planalto.gov.br/ccivil_03/leis/l8666cons.htm · https://www.planalto.gov.br/ccivil_03/leis/l8987cons.htm · https://www.planalto.gov.br/ccivil_03/leis/l6496.htm · https://www.al.sp.gov.br/repositorio/legislacao/decreto/2023/decreto-68155-09.12.2023.html
- Fala.BR: https://falabr.cgu.gov.br/ · Fala.SP: https://fala.sp.gov.br/ · CGU Busca de Precedentes: https://buscaprecedentes.cgu.gov.br/
- Confea: https://www.confea.org.br/confea-debate-na-camara-seguranca-das-obras-de-arte-especiais · https://www.confea.org.br/node/233684 · https://www.confea.org.br/confea-atualiza-regras-de-art-e-acervo-tecnico-e-moderniza-o-sistema · https://confea.org.br/midias/2024-12/Proposta%2014%202023.pdf · https://www.confea.org.br/midias/2025-12/SEI_1334522_Proposta_10%20%281%29.pdf
- CREA-RS/TCE-RS cartilha OAE: https://www.crea-rs.org.br/site/documentos/Cartilha_OAE1.pdf
- Catálogo NBR 9452: https://normas.com.br/visualizar/abnt-nbr-nm/5975/abnt-nbr9452-inspecao-de-pontes-viadutos-e-passarelas-procedimento
