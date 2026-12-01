# DOSSIÊ OPENBRIDGES — Transparência, Engenharia, Mercado, Academia e Risco de Obras de Arte Especiais (OAEs) no Brasil

> **Data-base da consolidação e auditoria (Wave 2):** 01/12/2026  
> **Origem:** Consolidação e revisão técnico-editorial das 5 Frentes de pesquisa do projeto **OpenBridges** (EESC-USP / SET 412 — Pontes de Concreto).  
> **Regra de evidência:** Todos os números apresentados como fatos foram conferidos em APIs públicas (GeoServer DNIT, PNCP, ObrasGov, OSRM, Overpass/OSM, jurisprudência TCU), legislações oficiais (Planalto/ALESP), relatórios institucionais (Relatório de Gestão DNIT 2024, acórdãos TCU, JupiterWeb, catálogos universitários) ou literatura técnica. Onde há estimativa, inferência empírica ou dado não confirmado, o texto declara explicitamente o limite.  
> **Portal interativo & repositório:** [`https://gustavopmenezes.github.io/openbridges/`](https://gustavopmenezes.github.io/openbridges/) · [`https://github.com/gustavopmenezes/openbridges`](https://github.com/gustavopmenezes/openbridges)

### Mapa dos Artefatos Consolidados no Repositório

| Camada | Arquivos Principais |
| :--- | :--- |
| **Sínteses Executivas** | `DOSSIE-OPENBRIDGES.md` (este dossiê) · `INVENTARIO-OAE-BRASIL.md` (guia enxuto para o repo SET 412) |
| **Relatórios por Frente** | `research/01-bases-dnit-juridico-tcu-crea.md` · `research/02-mercado-players-carreira-colapsos.md` · `research/03-rota-sc-bauru-reconstituicao-tiete-fobia.md` · `research/04-academia-set-eesc-poli-unicamp.md` · `research/05-negocio-arquitetura-consolidado.md` *(e log bruto auditado `05-deepseek-raw.md`)* |
| **Datasets Abertos (`data/`)** | `dnit_vgeo_vw_oae.geojson` (8.373 OAEs) · `licitacoes_oae_pncp.json` (2.011 registros) · `fontes_oficiais.json` (36 fontes) · `rota_sc_bauru_route.geojson` & `rota_sc_bauru_bridges.geojson` (39 OAEs) · `mercado_players.json` (59 players) · `colapsos_brasil.json` · `academia_comparativo.json` (47 perfis SET, 9 instituições, 58 obras) · `negocio_modelos.json` |
| **Templates Jurídicos LAI** | `templates-lai/01-fala-br-dnit-projeto-sgo.md` · `02-sic-sp-der-sp-oae.md` · `03-sic-sp-artesp-concessionaria.md` · `04-recurso-lai-direito-autoral.md` |

---

## Sumário Executivo Matinal (Leitura Rápida: 5–10 min)

### 1. O Diagnóstico em 7 Pontos-Chave

1. **O Brasil não tem um censo nacional único nem projetos abertos de suas pontes:** o único inventário federal aberto e georreferenciado é a camada GeoServer do DNIT `vgeo:vw_oae` (**8.373 feições** em SIRGAS 2000), mas ela só traz código, tipo, coordenadas e ângulo — **sem vão, largura, trem-tipo, sistema estrutural, ano ou nota de condição**. As notas ficam trancadas no sistema interno **SGE** (Relatório de Gestão DNIT 2024: **6.833 OAEs**, das quais **178 críticas [2,6%]** e **758 ruins [11,1%]**). Na rota real estudada entre São Carlos e Bauru (**38 OAEs** na SP-310→SP-225 + Ponte Campos Salles), **38 de 39 estruturas não têm projeto executivo público**.
2. **O PNCP já permite rastrear dinheiro, empresas, aditivos — e ocasionalmente projetos inteiros:** a coleta real da Frente 1 registrou **2.011 licitações e contratos relevantes** de OAE (1.080 editais e 931 contratos; 62,6% municipais; soma de valores informados > R$ 21,08 bi), revelando inclusive anexos completos de projeto executivo (como os 4 volumes do reforço da **Ponte Milton Guilherme**, BR-174/MT, R$ 15,55 mi). Atrasos reais não estão no PNCP, mas saem do CKAN do DNIT (`DT_TER_PRV` × `DT_TER_ATZ`) e da API do **ObrasGov** (**1.070 projetos** para `ponte`).
3. **A lei está integralmente do lado da transparência:** pela **Lei 14.133/2021** (art. 25 §3º e art. 93) e pela antiga **Lei 8.666/1993** (art. 111), os direitos patrimoniais de projetos públicos são obrigatoriamente cedidos à Administração, e todo anexo de edital deve ser público sem cadastro. **"Direito autoral" (Lei 9.610/98) não fundamenta negativa de LAI**, e sigilo por segurança exige **Termo de Classificação de Informação (TCI)** formal. Em rodovias concedidas, o caminho jurídico é a LAI ao poder concedente (ARTESP via Fala.SP; ANTT via Fala.BR).
4. **TCU e Confea/CREA aceleraram a pressão em 2025–2026:** após uma década de alertas (Acórdãos 725/2012, 1336/2013 e 1185/2020 — em 2017 o DNIT fez apenas **38 inspeções rotineiras** no ano inteiro), o TCU auditou a reconstrução emergencial da **Ponte JK** (Acórdão 1791/2026, R$ 174,65 mi), barrou licitação em duplicidade na BR-153 (Acórdão 2776/2026), recebeu **485 contribuições sobre 365 pontes** em consulta pública (2025) e, em **07/10/2026**, assinou com o Confea um **Termo de Compromisso Cidadão** no lançamento do **Observatório Nacional de Infraestrutura**.
5. **Mercado real, carreira assimétrica e tese "Pontes hoje → Drenagem amanhã":** estima-se uma banda anual de **R$ 3 a 8 bilhões/ano** em OAEs rodoviárias (ano normal, + pico extraordinário RS em 2024–2026). Pós-Lava Jato, o comprador recorrente mais estável é o CAPEX das concessionárias (Motiva/ex-CCR, EPR, EcoRodovias, Arteris, Eixo SP). A carreira em pontes tem baixa oferta de vagas CLT na entrada (mediana geral civil RAIS: **R$ 11.234/mês**; Robert Half projetos grande porte: **R$ 11k–17,9k**), mas alta barreira técnica e forte prêmio para sócios/consultores e gestores de CAPEX. Os 4 modelos de negócio do OpenBridges foram calibrados em modo bootstrap (capital inicial R$ 15k–65k; receitas conservadoras no Ano 2 de R$ 216k a R$ 675k por linha) sobre uma base PostgreSQL/PostGIS (`SRID 4674`) pronta para evoluir de `oae_bridge` para `oac_drainage`.
6. **Academia (SET/EESC-USP lidera carga de pontes, mas ementas estão atrás das normas):** a EESC-USP é a única entre as comparadas com **três disciplinas de pontes** (SET0412 Concreto obrigatória 75 h + SET0622 Metálicas 60 h + SET0617 Madeira 60 h). **Correção importante:** quem leciona SET0412 hoje é **Marcus Vinícius Filiagi Pastore** (2026.2 e 2027.1), não Mounir Khalil El Debs (aposentado, coautor do livro-base); Pontes de Madeira é dada por **Julio Cesar Molina** (com Carlito Calil Jr.); **Julio Soriano** é da FEAGRI-Unicamp e **André Luis Christoforo** é do DECiv-UFSCar. Nenhuma ementa brasileira consultada cita a **NBR 16694:2020** (pontes de aço e mistas).
7. **Colapsos não têm causa única, e a lenda do Tietê é folclore migratório:** no RS em 2024 predominaram **erosão/socavamento (*scour*) e galgamento**, obrigando elevar cotas das novas pontes (+5 m na ERS-130; +2 m na RSC-287); mas a **Ponte Curuçá/BR-319** caiu por corrosão de estacas de até 52%, a **Alça Viária/Moju** por impacto de balsa sem defesa e a **Ponte JK** por sobrecarga + fluência + falta de manutenção + intervenção inadequada dos anos 1990. Já a famosa lenda do "engenheiro que se matou na ponte sobre o Tietê porque as metades não encaixaram" não tem base histórica em São Paulo — deriva do caso real de **Cláudius Mathon** (Ponte do Barreto, Triunfo/RS, 1909) fundido ao arquétipo da "Noiva da Ponte", enquanto o pavor ao cruzar pontes sobre água corresponde à **gefirofobia** (Fobia Específica Situacional, DSM-5-TR).

---

### 2. Quadro Mestre de Reconciliações Factuais (Auditoria Inter-Frentes Wave 2)

Um dos principais riscos de pesquisas amplas é misturar números de fontes oficiais que medem universos diferentes. Abaixo estão as **7 reconciliações obrigatórias** feitas na consolidação das 5 frentes:

| Tema | Números Divergentes nas Fontes | Reconciliação Factual Verificada (Por que diferem e qual usar) |
| :--- | :--- | :--- |
| **1. Total de OAEs federais do DNIT** | **8.373** (`vgeo:vw_oae` WFS, dez/2026) vs **6.833** (SGE, Rel. Gestão DNIT 2024) vs **~6.000 / >5,8 mil** (notas DNIT abr–set/2026) vs **8.157** (estimativa 2017 no TCU 1185/2020) | **Não são contraditórios; medem recortes diferentes:** `vgeo:vw_oae` (8.373) é o cadastro geográfico acumulado no GeoServer (inclui 5.795 pontes, 1.870 viadutos, 363 pontilhões, 227 pontes de madeira, 50 passagens inferiores, 39 de animais, 17 de pedestres, 8 túneis, 4 passagens superiores; só **5.022 [60%]** têm `Codigo_SGO`); **6.833** é o universo formalizado no **SGE** em 2024 (com 178 críticas e 758 ruins no total cadastrado; 154 e 701 sob jurisdição direta DNIT); **~6.000** (ou >5,8 mil no PROARTE ampliado) refere-se à malha federal **não concedida** sob administração direta ativa. Além disso, só o município de SP tem **6.548 OAEs** (GeoSampa) — não existe censo nacional único. |
| **2. Colapsos no RS (enchentes de 2024)** | **10** (DAER-RS) vs **14** (Painel RBS) vs **330** (MIDR abr/2025) vs **730** (MIDR nov/2025) vs **836** (SERS jul/2026) | **Jamais somar:** representam jurisdições e definições incompatíveis. Na malha rodoviária estadual/federal, **14 travessias** foram seriamente afetadas (**10 estaduais** DAER + **4 federais** DNIT). No universo municipal/misto, a carteira federal passou de **330 autorizações** (1 ano) para **730 pontes em planos aprovados** (274 municípios, nov/2025) e **836 obras de recuperação** acompanhadas pela SERS (jul/2026, somando colapsos, cabeceiras e danos parciais). |
| **3. Envelopes financeiros do setor rodoviário** | Novo PAC (**R$ 184,3 bi** revisão mar/2026 vs R$ 185,8 bi ago/2023) · Leilões (**R$ 233 bi** / R$ 140 bi CAPEX em 30 anos) · ANTT (**R$ 100 bi** em 4 anos) · CAPEX concessões 2025 (**R$ 7,51 bi**) · CNT 2026 (**R$ 105,9 bi**) | **Potes sobrepostos que não se somam:** CNT mede *necessidade*, não desembolso; leilões medem contratos de 30 anos; ANTT junta rodovia e ferrovia. Isolando 8%–15% dos fluxos anuais públicos + concessões + estados, chega-se à **estimativa transparente de R$ 3 a 8 bilhões/ano** para OAE rodoviária (ano normal), com adicional extraordinário RS em 2024–2026. |
| **4. Players cruzados (Frente 1 × Frente 2)** | Na Frente 2, **Arteleste** e **Way** ficaram como `NI` (não confirmadas); custo da nova **Ponte JK** citado em R$ 171,9 mi (CNN) | **Cruzamento Wave 2 resolveu os três casos:** (i) no PNCP (Frente 1), **Arteleste Construções Ltda** (CNPJ `75.911.438/0001-20`) é vencedora verificada do Contrato DNIT `00091/2026` (**R$ 122,69 mi**, R$ 124,60 mi pós-apostilamento, 4 OAEs no RS); (ii) no Acórdão **TCU 2776/2026**, **Way153** é a concessionária da Rota Sertaneja MG-GO (Contrato 4/2025); (iii) no Acórdão **TCU 1791/2026**, a materialidade auditada da nova **Ponte JK** (contrato + aditivos, dez/2024) é **R$ 174.645.406,42**. |
| **5. Docência SET/EESC-USP e normas vigentes** | Frente 2 citou notícia de ago/2024 chamando **Mounir El Debs** de "professor sênior"; Frente 3 usou **NBR 7188:2013** (TB-45) vs 1984 (TB-36) | Na página oficial do SET (Wayback 21/10/2026, Frente 4), El Debs consta como **Professor Titular (Aposentado)** (o rótulo "Professor Sênior" não aparece nas páginas do SET) e o professor atual de **SET0412** (2026.2 e 2027.1) é **Marcus Vinícius Filiagi Pastore**. Quanto à norma de cargas móveis, a **ABNT NBR 7188:2024** (com errata 12/2024) já é a edição vigente e usada nos slides de 2026.2 de SET 412, mantendo o veículo-tipo TB-450 e $q=5\text{ kN/m}^2$ que embasaram a comparação TB-45 × TB-36 da Frente 3. |
| **6. Ponte Prefeito Michel Neme (SP-225, Rio Tietê)** | Extensão **300,8 m** (OSM) vs **~526 m** (registros históricos); vão navegável **41,0 m** (Marinha/CFTP) vs **~70 m** (obra Centrovias 2001) | **Geometria reconciliada:** 300,8 m corresponde ao espelho d'água aberto mapeado como `bridge=yes` no OSM; ~526 m inclui vãos de aproximação na várzea ($17 \times 28{,}5\text{ m} + 41\text{ m} = \mathbf{525{,}5\text{ m}}$, explicando por que a carta da Marinha situa o canal navegável exatamente entre os **pilares 14 e 15**). A reconstituição estrutural avaliou rigorosamente os dois cenários de vão navegável (**41 m** e **70 m**). |
| **7. Modelos de Negócio e DDL SQL (Frente 5)** | Saída local `deepseek-r1:8b` (`05-deepseek-raw.md`): CAC R$ 500k–1,5M, receita R$ 50M–500M, "Atestado de Regularidade Técnica", "DPVAT" e `INHERITS` com FKs quebradas | **Descartada e substituída integralmente** em `05-negocio-arquitetura-consolidado.md` e `data/negocio_modelos.json`: 4 modelos bootstrap calibrados (CAC R$ 1,2k–12k; receita Ano 2 conservadora R$ 216k–675k), nomenclatura jurídica corrigida (**ART** — Lei 6.496/1977; **Seguro E&O**) e DDL PostGIS `SRID 4674` normalizada (`1:1` e `1:N`, sem `INHERITS`). |

---

## Capítulo 1 — Inventário Nacional de OAEs e Mecanismos Jurídicos de Acesso

### 1.1 O Que Existe Aberto no DNIT, Estados, Municípios e Concessões

O levantamento de **36 fontes oficiais** (`data/fontes_oficiais.json`, conferidas em 01/12/2026) demonstra uma assimetria estrutural: há boa abertura geográfica básica e excelente rastreabilidade contratual recente no PNCP, mas **opacidade quase total sobre condição estrutural, geometria e projetos executivos**.

- **DNIT — GeoServer `vgeo:vw_oae` (WFS 2.0 aberto, HTTP 200, `EPSG:4674` SIRGAS 2000):**
  - Contém **8.373 feições** (`MultiPoint`), distribuídas em: **5.795 Pontes**, **1.870 Viadutos**, **363 Pontilhões**, **227 Pontes de Madeira**, **50 Passagens Inferiores**, **39 Passagens de Animais**, **17 Passagens de Pedestre**, **8 Túneis** e **4 Passagens Superiores**.
  - Esquema limitado a 10 campos (`id_oae`, `geom`, `Codigo_OAE`, `Codigo_SGO`, `Tipo_OAE`, `Latitude`, `Longitude`, `Angulo`, `dt_ini`, `dt_fim`). Apenas **5.022 feições (60%)** têm `Codigo_SGO` preenchido, e o servidor apresenta bug de dupla codificação UTF-8 em textos acentuados (ex.: `PontilhÃ£o`, corrigido em `dnit_vgeo_lite.json`).
  - **Inferência empírica validada:** o campo `Codigo_OAE` codifica `OAE + BR(3) + UF(2) + N/S + lat + W/E + lon` com conferência exata frente a `Latitude/Longitude` em **8.164 de 8.373 feições (97,5%)** (192 divergem, ex. BR-156/AP; 17 fogem do padrão). Os estados com mais feições na camada são **MG (1.378)**, **RS (692)**, **PE (669)**, **RJ (571)**, **BA (546)**, **PA (404)** e **SC (398)**; as rodovias líderes são **BR-101 (951)**, **BR-116 (601)**, **BR-230 (339)**, **BR-381 (308)** e **BR-153 (297)**.
  - **Localização de km no SNV:** embora o km não esteja no WFS, a API pública `sgplan/apigeo/rotas/localizarkm` localizou **25 de 25 OAEs amostradas** (versão SNV `202610A`).
- **DNIT — SGE (Sistema de Gerenciamento de Estruturas, sucessor do SGO) e Norma DNIT 010/2024-PRO:**
  - Sistema estritamente **interno (exige LAI)**. Apenas os totais agregados aparecem no **Relatório de Gestão 2024** (por determinação do Acórdão TCU 1185/2020): **6.833 OAEs** cadastradas, das quais **178 críticas (2,6%)** e **758 ruins (11,1%)** — sob jurisdição direta do DNIT: **154 críticas (2,3%)** e **701 ruins (10,4%)**. O programa **PROARTE** registrou em 2024 49 planos de trabalho (1.844 OAEs), 802 OAEs sob contrato de manutenção e 74 anteprojetos de reabilitação (23 contratados).
  - A **Norma DNIT 010/2024-PRO** (aprovada em 23/10/2024, substituindo a 010/2004-PRO) define inspeções **cadastral**, **rotineira (2 anos)**, **especial (5 anos)**, **extraordinária** e **intermediária**, com escala de **1 (Crítica — risco tangível de colapso)** a **5 (Excelente)**, em sintonia com a **ABNT NBR 9452:2023**.
- **DNIT — Portal de Dados Abertos (CKAN):** possui apenas 12 conjuntos e **zero conjuntos de OAE/SGE/PROARTE**. Sua utilidade para o OpenBridges está em `acompanhamento-de-contratos` (que fornece `DT_TER_PRV` vs `DT_TER_ATZ` para cálculo de atraso) e `andamento-de-obras` (SUPRA). O antigo sistema **Sindec** (citado no TCU 725/2012) não tem interface pública, e o **SIAC** não foi localizado como sistema público aberto.
- **ObrasGov API (`api-publica.obrasgov.gestao.gov.br`):** retorna **1.070 projetos de investimento** para `desc_nome=ponte`, com datas previstas × efetivas (`/execucao-fisica`) e histórico de paralisações — suprindo a principal lacuna temporal do PNCP.
- **Estados, Municípios e Concessões:**
  - **DER-SP:** gerencia inspeções no **SIGOA** (interno → Fala.SP); contratos recentes aparecem no PNCP (ex.: recuperação de OAE na SP-225 km 38+500 em Pirassununga, R$ 434 mil, Olipol; recuperação de estacas na SP-563, R$ 1,72 mi, ABTEC).
  - **ARTESP:** CKAN com 49 conjuntos (normas/BIM), **nenhum relatório de inspeção de OAE** → pedir via Fala.SP.
  - **ANTT:** CKAN com 106 conjuntos; o dataset `"Pontes e similares"` (atualizado em 28/10/2026) publica **apenas o dicionário de dados em PDF** (sem arquivo de dados e sem campo de nota de condição) → pedir via Fala.BR.
  - **DAER-RS, DER-MG, DER-PR, SIE-SC:** sem inventários abertos de condição, mas com editais de inspeção/reabilitação localizados no PNCP (destaque para o contrato do **DER-MG** de R$ 43,27 mi com a Modera Engenharia para inspeções e projetos em todo o estado, 2026–2031).
  - **Município de São Paulo (GeoSampa + SIURB):** camada WFS aberta `geoportal:obra_arte` com **6.548 OAEs** (ponte, viaduto, passarela, pontilhão), sem laudos abertos; no PNCP, destacam-se contratos da SIURB de inspeção rotineira em 206 locais (R$ 4,62 mi, SP Obras) e de gestão situacional de OAEs (R$ 365,62 mi, 2023–2028, ARC).

### 1.2 Coleta Real no PNCP (2.011 Registros Relevantes)

O script `scripts/fetch_pncp_oae.py` consultou a API pública do PNCP (sem necessidade de chave) em 01/12/2026 (408 requisições HTTP rastreadas; 3.660 itens brutos filtrados para eliminar homônimos como "Ponte Nova" e falsos positivos como toldos/pontes rolantes):

- **Total gravado:** **2.011 registros relevantes** (**1.080 editais** e **931 contratos**; **100 enriquecidos** estratificadamente — 40 federais, 30 estaduais/distritais, 30 municipais — com vencedores, anexos e aditivos).
- **Esfera:** **Municipal 1.258 (62,6%)** · Estadual 405 (20,1%) · Federal 319 (15,9%) · Não se aplica 15 · Distrital 14.
- **Top UFs no PNCP:** **RS (319 — efeito direto da reconstrução pós-enchentes)**, MG (252), GO (180), SP (172), SC (152), PR (147), MT (84), DF (74), RJ (67), PA (65).
- **Categorias de objeto** *(múltipla marcação)*: construção (1.019), recuperação/reforço (749), projeto (449), material (203), inspeção/laudo (65), supervisão (43).
- **Achados de ouro nos anexos:** entre os 100 registros enriquecidos, **12 anexos continham projetos** — com destaque para o edital DNIT SR-MT `04892707002235-1-000059/2026` (**Ponte Milton Guilherme**, Rio Guaporé, BR-174/MT, 182 m, R$ 15,55 mi, Elsali Engenharia), que disponibiliza abertamente os **4 volumes completos do projeto executivo de reforço em PDF**. Entre os 50 contratos enriquecidos, **16 já possuíam termos aditivos ou apostilamentos** (ex.: contrato DNIT RS com Arteleste saltando de R$ 122,69 mi para R$ 124,60 mi; PBH Anel Rodoviário de R$ 15,20 mi com apostila de +R$ 508,5 mil).
- **O que o PNCP não entrega:** data real de conclusão da obra, medições mensais, código SGO da ponte e desagregação de custo por ponte em contratos de lote.

### 1.3 Fundamentos Jurídicos para Obter Projetos, Laudos e Medições

A pesquisa conferiu no Planalto e na ALESP o arcabouço jurídico que sustenta os 4 templates prontos em `templates-lai/`:

| Norma / Dispositivo | O que Garante na Prática para o OpenBridges |
| :--- | :--- |
| **LAI — Lei 12.527/2011** (arts. 7º, 10 §3º, 11 §§1º–6º, 15, 16, 23, 31) e **Decreto 7.724/2012** (arts. 13, 15, 16, 21–24, 30, 31) | Vedada exigência de justificativa/motivo (art. 10 §3º); prazo de **20 dias (+10 justificados)**; entrega em **formato digital** (art. 11 §5º); abrange documentos produzidos por **entidade privada vinculada** (art. 7º II–III — projetos de contratadas e relatórios de concessionárias); acesso parcial com tarja obrigatória (art. 7º §2º); rito recursal até **CGU** e **CMRI**. *Cuidado prático:* evitar pedidos genéricos/consolidações novas (Dec. 7.724 art. 13) — pedir documentos já existentes, uma OAE por protocolo. |
| **Decreto Estadual SP 68.155/2023** | Regula o acesso à informação em São Paulo via **Fala.SP** (substituto do antigo SIC.SP): mesmo prazo 20 + 10 dias, sem exigência de motivo, com recursos à autoridade superior, **CGE-SP** e **CEAI**. |
| **Lei 14.133/2021** — **art. 25 §3º**, **art. 54**, **art. 93**, **art. 94 §3º**, **art. 115 §6º** e **art. 174** *(e **Lei 8.666/1993, art. 111**)* | **Art. 25 §3º:** obriga divulgar *todos* os anexos do edital (anteprojeto, projetos, minutas) na mesma data do edital, **sem cadastro ou identificação**. **Art. 93** (e art. 111 da Lei 8.666 para contratos antigos): **cessão obrigatória de todos os direitos patrimoniais** do projeto à Administração. **Art. 94 §3º:** divulgação de quantitativos e preços unitários contratados (25 dias úteis) e executados (45 dias úteis). **Art. 115 §6º:** aviso público obrigatório para obra paralisada >1 mês. |
| **Lei de Direitos Autorais — Lei 9.610/1998** (arts. 7º X, 24, 27, 28, 29, 46 VII) | **Derruba a negativa clássica por "direito autoral":** direitos morais (autoria/integridade) são preservados citando o autor; direitos patrimoniais (reproduzir/divulgar) **já pertencem à Administração** por força do art. 93/Lei 14.133. Ademais, a Lei 9.610 não cria hipótese de sigilo frente à LAI. |
| **Lei de Concessões — Lei 8.987/1995** (arts. 3º, 29 I, 30) | Concessionárias com fins lucrativos não respondem diretamente à LAI (art. 2º LAI), **mas** o poder concedente (ARTESP/ANTT) tem poder-dever de fiscalização e acesso irrestrito aos dados técnicos (art. 30); uma vez entregues à agência, tornam-se documentos públicos acessíveis por LAI. |
| **Limites Legítimos (Segurança e LGPD)** | Sigilo por segurança de infraestrutura crítica (LAI art. 23 III e VI) **exige classificação formal prévia em Termo de Classificação de Informação (TCI)** (Dec. 7.724 arts. 30–31); sem TCI, não há sigilo. Dados pessoais (CPF/endereço em ARTs, LAI art. 31 / LGPD) justificam apenas **tarjamento**, nunca negativa integral. |

---

## Capítulo 2 — TCU e Sistema CREA/CONFEA: Uma Década de Alertas e a Virada de 2025–2026

### 2.1 A Linha do Tempo dos Acórdãos do TCU sobre OAEs

Todos os acórdãos abaixo foram conferidos na API de jurisprudência do TCU e, nos marcos numéricos, no inteiro teor dos PDFs oficiais:

| Acórdão | Data / Relator | Achados Críticos e Determinações |
| :--- | :--- | :--- |
| **2864/2010-Plenário** | 27/10/2010 · Augusto Nardes | Origem da cadeia: colapso de ponte na BR-116 (Régis Bittencourt). Afastou responsabilização individual por imprevisibilidade, mas apontou insuficiência na conservação e disparou auditoria operacional nacional. |
| **3009/2011-Plenário** | 16/11/2011 · José Múcio Monteiro | Auditoria do **PROARTE original**: das 139 OAEs críticas/problemáticas do SGO (2002–2004), só **5** tiveram obra em ~8 anos e apenas **23 (17%)** entraram no programa; detectou sobrepreços de 118% a ~390% em serviços. DNIT cancelou o programa. |
| **725/2012-Plenário** | 28/03/2012 · José Múcio Monteiro | **Marco operacional:** SGO cobria apenas **~25%** das ~4.500 OAEs do DNIT e estava congelado desde 2004; só **41%** das Unidades Locais inspecionavam em ≤2 anos; **31%** só agiam com dano grave; **41%** dos supervisores não tinham experiência em OAE; supervisores relataram **155 OAEs com danos graves** (4,4% de 3.491) e **44 colapsos em 10 anos**. Determinou inventário completo no SGO (9.1.1) e recuperação urgente das críticas (9.1.2). |
| **1336/2013-Plenário** | 29/05/2013 · José Múcio Monteiro | Monitoramento: 6.662 OAEs catalogadas, mas apenas 188 vistoriadas do Pregão 057/2012 (meta 5.114); *"obras identificadas em situação crítica em 2004 ainda continuam sem reparos"*. |
| **1185/2020-Plenário** | 13/05/2020 · Raimundo Carreiro | Encerramento do monitoramento: em 2017, **8.157 OAEs estimadas**, 4.752 no SGO, 204 críticas/problemáticas (só 19 com projeto) e um colapso operacional de fiscalização — apenas **38 inspeções rotineiras no ano inteiro** (contra 1.154 em 2015). Em mar/2019, já eram **459 críticas/problemáticas**. **Item 9.2.1** passou a obrigar o DNIT a divulgar esses agregados no Relatório de Gestão anual. |
| **1763/2025-Plenário** | 06/08/2025 · Jhonatan de Jesus | Auditoria da ação 163Q (manutenção rodoviária federal): recursos insuficientes, ausência de estudos preditivos e falta de indicadores de efetividade. |
| **1791/2026-Plenário** *(e 2516/2025)* | 08/07/2026 · Jorge Oliveira | **Fiscobras 2026 — Reconstrução da Ponte JK (BR-226, TO/MA):** após o colapso em 22/12/2024 (a concorrência de reabilitação 90146/2024-23 havia fracassado com todos os licitantes inabilitados), auditou a obra emergencial de 356 dias (materialidade auditada **R$ 174.645.406,42**, contrato + aditivos), apontando critério de medição não previsto em contrato, item assemelhado a verba e fragilidades no orçamento paramétrico. |
| **675/2026 e 2776/2026-Plenário** | Mar e Out/2026 · Walton Alencar | Barrou contratação **em duplicidade** na BR-153 (divisa GO/MG): o DNIT licitava ponte já prevista no contrato de concessão da **Way153** (Rota Sertaneja MG-GO, Contrato 4/2025, Ponte Ciro Gomes de Almeida). Determinou revogação da concorrência do DNIT. |
| **Outros acórdãos 2025–2026** | 2025–2026 (Diversos) | Retratam padrões crônicos: projeto executivo desatualizado (2761/2026 BR-230/PB), superfaturamento em recuperação de OAEs (2218/2026 Pelotas/RS; 3965/2026), pagamento por serviço não executado (4319/2026), falhas construtivas em desacordo com projeto (3631/2026) e atrasos em OAE ferroviária (2531/2026 FIOL). |

**Consulta pública do TCU (2025):** entre 11/02 e 30/04/2025, o TCU recebeu **485 contribuições sobre 365 pontes** das três esferas e anunciou auditoria nacional em DNIT e ANTT (início previsto jun/2025); até 01/12/2026, o acórdão final dessa auditoria **ainda não havia sido publicado** na base de jurisprudência.

### 2.2 Evolução Histórica das Notas Críticas/Ruins (DNIT/TCU, 2002–2024)

| Ano-base | Universo Observado | Crítica (Nota 1) | Ruim/Problemática (Nota 2) | Indicador de Cobertura/Inspeção | Fonte |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **2002–2004** | 1.212 OAEs no SGO | 28 (2,3%) | 111 (9,2%) | SGO cobria ~25% da malha | TCU 725/2012 |
| **2011** | 3.491 OAEs (ULs pesquisadas) | — | 155 c/ danos graves (4,4%) | Só 41% das ULs inspecionavam ≤2 anos | TCU 725/2012 |
| **2017** | 4.752 no SGO (de 8.157 est.) | 9 | 195 | **38 inspeções rotineiras/ano** | TCU 1185/2020 |
| **Mar/2019** | SGO | **459** (críticas + problemáticas) | *(somadas)* | — | TCU 1185/2020 |
| **2024** | **6.833 no SGE** | **178 (2,6%)** | **758 (11,1%)** | 154 (2,3%) e 701 (10,4%) sob gestão direta DNIT | Rel. Gestão DNIT 2024 |

### 2.3 CREA/CONFEA: ART, Lacuna de Dados Abertos e Observatório Nacional (2026)

- **ART obrigatória (Lei 6.496/1977; Res. Confea 1.137/2023, atualizada em 11/12/2025):** todo projeto, execução e inspeção de OAE exige **Anotação de Responsabilidade Técnica (ART)**. Porém, **não existe base aberta de ARTs por obra, órgão ou coordenada** — a consulta nos Creas é pontual por número. As propostas **CCEEC 14/2023** (QR Code e consulta por endereço respeitando a LGPD) e **CCEEC 10/2025** (Consulta Pública Georreferenciada de ARTs) ainda não estão em operação. Na prática, a ART de uma ponte pública deve ser obtida via **LAI ao órgão contratante** (tarjando apenas CPF/endereço).
- **Virada institucional 2025–2026:**
  - **04/11/2025:** em audiência na Câmara dos Deputados, o Confea anunciou o **Comitê de Pontes e Viadutos do CREA-SP** (na mesma audiência citou estimativa de imprensa de ~11 mil estruturas em risco no país — número midiático sem base oficial verificada).
  - **07/10/2026:** o Confea apresentou ao presidente do TCU o **Observatório Nacional de Infraestrutura** (foco inicial em pontes e viadutos) e assinou **Termo de Compromisso Cidadão** com o Tribunal, mencionando *"mais de 5,5 mil pontes e viadutos que precisam ser fiscalizadas"*.
  - **Referência pioneira regional:** desde 2015, o **CREA-RS + TCE-RS** mantêm cartilha municipal de gestão de OAEs apontando que a falta de inventário estruturado inviabiliza a alocação de recursos.

---

## Capítulo 3 — Estudo de Caso Georreferenciado: Rota São Carlos (EESC-USP) → Bauru e Reconstituição da Ponte sobre o Rio Tietê

### 3.1 Mapeamento Real via OSRM + Overpass/OSM (38 OAEs + 1 Marco Histórico)

O script reproduzível `scripts/fetch_route_bridges.py` coletou o traçado real via OSRM a partir da **EESC-USP em São Carlos** (`-47.8965, -22.0074`) até **Bauru** (`-49.0587, -22.3145`):
- **Rota Principal do Estudo (`SP-310 → SP-225` via Itirapina, Brotas, Dois Córregos, Jaú e Pederneiras):** **173,27 km** (2h 11min).
- **Rota Alternativa OSRM (`SP-310 → SP-255 → SP-225` via Araraquara e Boa Esperança do Sul):** **159,35 km** (2h 05min) — também cruza o Rio Tietê exatamente na mesma Ponte Prefeito Michel Neme.

Sobre os 173,27 km da rota principal, 6 consultas fatiadas na Overpass API retornaram **276 *ways* brutos**, dos quais **70 *ways*** pertencem efetivamente ao eixo rodoviário percorrido. Após deduplicação geométrica em dois estágios (união de segmentos contíguos + agrupamento de pistas duplas paralelas sem duplicar extensão), resultaram **38 OAEs reais na rota** + **1 marco histórico adjacente** (**Ponte Campos Salles**, Barra Bonita/Igaraçu do Tietê) = **39 Features GeoJSON válidas** (`data/rota_sc_bauru_bridges.geojson`).

**Interfaces jurisdicionais verificadas no corredor:**
- Saída urbana de São Carlos (km 0–7): **Prefeitura de São Carlos** (1 OAE: Córrego do Gregório);
- **SP-310** (divisa **EcoNoroeste / Eixo SP** no km 227+800): todas as 9 OAEs rodoviárias capturadas estão sob a **Eixo SP** (destaque: Ponte sobre o Ribeirão do Feijão, 33,6 m);
- **SP-225** (Itirapina → Brotas → Dois Córregos → Jaú): **Eixo SP** (Lote PiPa, 30 anos, desde 2020; destaques: Viaduto sobre a Ferrovia Paulista em Itirapina, 274,1 m em uma pista / 52,4 m na paralela; **Ponte sobre o Rio Jacaré-Pepira** em Brotas, **190,8 m**);
- **Contorno de Jaú (SP-255/SP-225, km 177,5–182,0):** **Arteris ViaPaulista** em interface com a Eixo SP (6 OAEs verificadas, incluindo **Ponte sobre o Rio Jaú**, **119,4 m**);
- **SP-225** (Jaú → Rio Tietê → Pederneiras → Bauru): **Eixo SP** (destaque central: **Ponte Prefeito Michel Neme**, km 199,8);
- **Chegada em Bauru:** **Viaduto Av. Rodrigues Alves sobre a SP-300** (**164,4 m** — **ViaRondon** / Prefeitura de Bauru–Emdurb / SPA 228/225).

**Achado de transparência:** **17 OAEs** foram verificadas em fontes oficiais/documentais e **22** mapeadas com geometria OSM/satélite; **38 das 39** estão em status `"falta-projeto"` (zero projetos executivos públicos disponíveis) e apenas **1** — a Ponte Prefeito Michel Neme — recebeu estudo preliminar `"reconstituido"`.

### 3.2 Reconstituição Técnico-Estrutural Preliminar: Ponte Prefeito Michel Neme (SP-225 km 199,8)

> **Aviso de Rigor Técnico:** Trata-se de **reconstituição preliminar educacional** baseada em dados públicos verificados (Marinha do Brasil/CFTP, ALESP, DER-SP/Centrovias/Eixo SP, imprensa técnica e geodésia OSM). **Não substitui o projeto executivo oficial, o *as-built* nem inspeção especial NBR 9452 com ensaios.**

- **Dados oficiais verificados:** Divisa Jaú/Pederneiras (logo após o pedágio km 199+400), km 25,2 da Hidrovia Tietê-Paraná (**Reservatório de Bariri**), pista dupla (2 tabuleiros independentes de ~11,80 m = 23,60 m totais). **Gabarito oficial da Marinha (CFTP):** vão navegável de **41,0 m** entre os **pilares 14 e 15**, altura livre de **7,4 m** acima da cota 427,50 m.s.n.m.
- **Histórico crítico:** A ponte antiga (DER-SP, vãos de ~30 m) sofreu abalroamentos recorrentes de barcaças (1996/1997/1999) e foi **interditada em dez/1997** (travessia por balsas). A **nova ponte duplicada da Centrovias** (set/2001) elevou o greide e ampliou o vão central (reportado em até **~70 m**); a ponte antiga foi **desmontada mecanicamente a partir de nov/2003** (evitando implosão para proteger a vizinha).
- **Reconciliação da extensão:** `300,8 m` (OSM, espelho d'água aberto) vs `~526 m` (extensão histórica com aproximações na várzea). A geometria $17 \times 28{,}5\text{ m} + 41\text{ m} = \mathbf{525{,}5\text{ m}}$ explica simultaneamente os 526 m e a numeração **pilares 14 e 15**.

#### Comparação Direta: Ponte TP SET 412 (EESC-USP) × Ponte Prefeito Michel Neme

| Parâmetro | TP SET 412 (Referência Acadêmica) | Ponte Prefeito Michel Neme — Cenário A ($L=41\text{ m}$) | Ponte Prefeito Michel Neme — Cenário B ($L=70\text{ m}$) |
| :--- | :--- | :--- | :--- |
| **Extensão total / Vão máx.** | **92,0 m** (4 × **23,0 m**) | 300,8–526 m / **$L_{\max} = 41{,}0\text{ m}$** | 300,8–526 m / **$L_{\max} = 70{,}0\text{ m}$** |
| **Fator quadrático $L^2$** | $529\text{ m}^2$ (base $1{,}0\times$) | $1.681\text{ m}^2$ (**3,18×**) | $4.900\text{ m}^2$ (**9,26×**) |
| **Seção e sistema** | Pista simples (~10,8 m), **CA pré-moldado** | Pista dupla (2 × 11,8 m), **CP viga-caixão contínua** ($h = 2{,}30\text{ m}$) | Pista dupla (2 × 11,8 m), **CP caixão balanços sucessivos** ($h_{\text{ap}}=4{,}20\text{ m}$, $h_{\text{ch}}=2{,}10\text{ m}$) |
| **$M_{g,\text{iso}}$ / $M_{q,\text{TB45,iso}}$** *(1 tab.)* | 10.223 / 6.705 kN·m | 43.355 / 18.318 kN·m | 153.938 / 46.119 kN·m |
| **Salto TB-45 vs TB-36 (1984)** | **+42,5%** | **+53,8%** | **+64,1%** |
| **Momento de projeto ELU ($M_d^-$ apoio)** | — | **~73.100 kN·m** (~16 cabos de 12 Ø15,2 mm CP-190 RB) | **~236.700 kN·m** (~27 cabos de 12 Ø15,2 mm na laje sup.; ~15 cabos na chave) |
| **Apoios e ação dominante** | Neoprene fretado; tráfego rodoviário | Neoprene especial / panela (~6.500 kN/pilar) | **Pot bearings** 9.000–10.000 kN (2/pilar; serviço ~17.300 kN) ou engaste + **dolfins anticolisão fluvial** |

- **Duas lições de engenharia de campo:**
  1. **O salto normativo TB-36 → TB-45 (+46% a +64% nos momentos móveis)** explica por que pontes paulistas dos anos 1960–1970 operam perto do limite sob rodotrens modernos de 74 t (e por que a pesquisa premiada pelo ACI de El Debs, Alex de Sousa e Eva Lantsoght na EESC em 2024 foca justamente na reserva de capacidade de lajes antigas frente ao trem-tipo novo).
  2. **Choque de comboio fluvial:** uma composição típica da Hidrovia Tietê-Paraná (3.000–6.000 t a 2,0–2,5 m/s; $C_H=1{,}05$) possui energia cinética de **6,3 a 19,7 MJ**, induzindo forças equivalentes de **5 a 12 MN (500 a 1.200 tf)** — muito acima da resistência de pilares comuns, tornando mandatórios **dolfins independentes** e inspeção subaquática quinquenal (NBR 9452).

---

## Capítulo 4 — Mercado, Market Share, 59 Players, Carreira e Tese de Negócio OpenBridges

### 4.1 Mercado Real, Concentração Pós-Lava Jato e os 59 Players

Não há série estatística isolada do IBGE/DNIT/ANTT apenas para pontes. Cruzando os envelopes verificados (Novo PAC Rodovias **R$ 184,3 bi**; 21 leilões 2023–mar/2026 com **R$ 233 bi** totais / **R$ 140 bi CAPEX** em 30 anos; ANTT **R$ 100 bi** contratados em 4 anos para rodovias+ferrovias; CAPEX executado nas 31 concessões federais em 2025 de **R$ 7,51 bi**; orçamento federal de transportes de **R$ 14,44 bi** em 2023 e anúncio de **R$ 24 bi** em 2024; necessidade CNT 2026 de **R$ 105,9 bi** — nenhum deles somável entre si), a Frente 2 estima a **banda anual de OAE rodoviária em R$ 3 a 8 bilhões/ano** (8%–15% dos fluxos públicos, concedidos e estaduais), somada a um pico extraordinário em 2024–2026 pela reconstrução do RS.

**Dinâmica competitiva e market share real:**
- **Construtoras (18 em `mercado_players.json`):** no faturamento geral de 2024 (*O Empreiteiro*, dez/2025; 100 maiores somando R$ 82,61 bi), **OEC** lidera, seguida pelas espanholas **Acciona** (2ª) e **OHLA** (3ª) — o topo deixou de ser clube exclusivamente brasileiro. Em obras pesadas nacionais seguem **Andrade Gutierrez**, **Queiroz Galvão**, **Álya** (reorganização da OAS), **Barbosa Mello** e **Marquise**; no canteiro paulista de OAE destacam-se **DP Barros**, **Aterpa** e **Heleno & Fonseca**. Já a manutenção do **PROARTE** (contratos de R$ 3 mi a R$ 9 mi por dezenas de OAEs) e lotes de reabilitação no PNCP são pulverizados entre construtoras médias especializadas — como a **Arteleste Construções** (confirmada na Wave 2 via PNCP com contrato de R$ 122,69 mi no RS), **ABTEC**, **Latec**, **Elsali**, **CBV** e **Olipol**.
- **Concessionárias (8 grupos):** são hoje o motor recorrente de CAPEX e inspeções. Destacam-se **Motiva** (novo nome do Grupo CCR desde 21/03/2025 — ex.: Motiva Gaúcha na ex-ViaSul, Motiva Minas SP na ex-Fernão Dias), **EPR** (Equipav + Perfin, fundada em 2022; levou a otimização da Régis Bittencourt em jul/2026 por R$ 7,2 bi), **EcoRodovias** (Anchieta-Imigrantes, Ecovias Capixaba), **Arteris** (malha em transição), **Eixo SP**, **Entrevias**, **CART** (e **Way153** confirmada via TCU 2776/2026).
- **Projetistas (17):** oligopólio de reputação com poucas dezenas de escritórios assinando OAE grande — **Figueiredo Ferraz** (fundada em 1941; Imigrantes, MASP 74 m, Tancredo Neves, Orinoco; *atenção: verificar CNPJ ativo antes de abordagem*), **EGT** (Fernando Stucchi, porta acadêmica é a **Poli-USP**, não o SET), **Kurkdjian & Fruchtengarten**, **Engecorps/TYPSA** (ponte estratégica entre rodovia e drenagem/saneamento), **Systra** (ferrovia/metrô), **Maia Melo** (Nordeste), **Prosul** e **Ecoplan** (Sul). Em supervisão de volume: **Concremat** (alerta histórico na cadeia da Ciclovia Tim Maia) e **Vetec**.
- **Especialistas (16):** protensão/estais (**Freyssinet**, **VSL**, **DYWIDAG**, **Protende ABS**), apoios/juntas (**Maurer**, **ROMA Neoprene Fretado**), aço (**Gerdau**, **Brafer**, **Codeme**, **Usiminas Mecânica**), fundações pesadas (**Bauer**) e pré-moldados de vão curto/médio alinhados ao SET (**Leonardi**, **Cassol Pré-fabricados**, **Protendit**). No **XVII CBPE** (mai/2026, SP, ~420 participantes), **Ecopontes** e **Gerdau** lideraram o patrocínio platina, sinalizando quem está capitalizado no ciclo atual.

### 4.2 Carreira, Salários, Ecossistema de Associações e Egressos SET/EESC-USP

- **Âncoras salariais verificadas:** **RAIS CBO 2142-05** (59.426 vínculos civis formais): mediana **R$ 11.234/mês** (SP R$ 12.204; RJ R$ 13.664; júnior R$ 3.879–6.762; pleno R$ 6.762–15.249; sênior R$ 15.249–22.531). **Robert Half 2026** (Brasília, sem bônus): Eng. Civil/Infra grande porte **R$ 8.650 / 11.150 / 14.000**; Eng. Projetos grande porte **R$ 11.000 / 14.300 / 17.900**; comparativo tech — Eng. de IA **R$ 19.500–27.100**.
- **Leitura das 6 trilhas (detalhadas em `data/negocio_modelos.json`):** *Pontes/OAE* remunera pela assimetria de sócio/consultor ou gerência de CAPEX (não pela mediana de júnior); *Edifícios* paga volume de vagas; *Geotecnia/Barragens* replica a barreira técnica e o teto de perícia; *Drenagem/Saneamento* oferece menor ciclicidade; *Infra/Concessões* é a maior folha corporativa da década; *Construtech/Dados* acelera o CLT mais cedo, mas depende de *equity* para patrimônio alto.
- **Associações e eventos-chave:** **ABPE** (fundada em 1954 na Poli/UFRJ, representante da IABSE; anuidade citada R$ 200; pres. Rui Oyamada), **ABECE** (organiza o CBPE com a ABPE e o ENECE; pres. Ricardo Kerr), **CBPE** (próxima edição XVIII em **12–14/05/2027 no Rio de Janeiro**; não confundir com o homônimo de eventos da ABRAPE), **IBRACON**, **CBCA** e **ABCEM**.
- **Egressos SET/EESC-USP:** não há diretório público verificado de ex-alunos do SET em escritórios (não inventar lista). A estratégia comprovada na Frente 2 combina **queries booleanas no LinkedIn e no Lattes** unindo EESC-USP e **Poli-USP** (pois o mapa de pontes brasileiro passa pelos dois programas — Stucchi/EGT e Paulo Helene são da Poli), abordando decisores com entregáveis concretos (uma viga pré-moldada de 30 m + uma verificação de *scour*/cota de cheia) e destacando explicitamente **"EESC-USP"** no topo do currículo.

### 4.3 Tese de Negócio OpenBridges ("Pontes Hoje → Drenagem/OAC Amanhã")

Calibrada em `research/05-negocio-arquitetura-consolidado.md` e `data/negocio_modelos.json` (após auditoria que descartou as alucinações de `05-deepseek-raw.md`), a tese evita queima prematura de capital e combina 4 motores complementares em modo bootstrap:

| Modelo | Ticket Médio | Margem Bruta | CAC / LTV | Payback | Capital Inicial | Receita Ano 1 → Ano 2 (Cons. / Agr.) |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **A · SaaS Inteligência OAE** | R$ 1.800/mês | 82% | R$ 4,5k / R$ 43,2k | ~3 m | R$ 35k | R$ 180k → R$ 480k / R$ 1,20M |
| **B · Inspeção & As-Built (Drone + NBR 9452)** | R$ 32.000/lote | 62% | R$ 8,5k / R$ 128k | ~4 m | R$ 65k | R$ 256k → R$ 576k / R$ 1,28M |
| **C · Escritório Boutique Paramétrico** | R$ 75.000/proj. | 58% | R$ 12k / R$ 190k | ~5 m | R$ 50k | R$ 300k → R$ 675k / R$ 1,50M |
| **D · Plataforma Open-Core + API/Leads** | R$ 1.000/mês + leads | 88% | R$ 1,2k / R$ 24k+ | ~2 m | R$ 15k | R$ 72k → R$ 216k / R$ 600k |

- **Sequenciamento:** **D** gera autoridade e leads inbound com CAC mínimo → **B** gera caixa imediato em concessionárias (evitando travar no B2G municipal) → **A** cria receita recorrente de alta margem → **C** captura a cauda longa de projetos paramétricos de pontes curtas e, no Ano 2, expande horizontalmente para **Drenagem/OAC** (`bueiro_tubular`, `galeria_celular`, `bacia_detencao`, `canal`, `sarjeta_vala`) reutilizando integralmente o banco PostgreSQL/PostGIS (`SRID 4674`, sem `INHERITS`, com tabelas `infrastructure_assets`, `oae_bridge_specs`, `oac_drainage_specs`, `oae_inspections_nbr9452`, `pncp_contracts`, `lai_requests` e `reconstitution_studies`).
- **Top 6 Riscos mitigados:** (1) Burocracia B2G/Lei 14.133 → começar por B2B concessionárias + ARP/consórcios; (2) Inadimplência municipal → empenho prévio + faturamento por marcos + ≥60% carteira privada; (3) Oligopólio de grandes projetistas → nicho municipal/cauda longa + ser fornecedor de dados/drone das grandes; (4) Responsabilidade civil/CREA → separação contratual rígida entre *levantamento/inspeção preliminar* e *projeto executivo com ensaios*, **ART (Lei 6.496/1977)** fiel e **Seguro E&O**; (5) Instabilidade de APIs públicas → snapshots versionados e ETL idempotente; (6) Comoditização por IA → fosso na base curada, respostas LAI, nuvens 3D de campo e acervo CAT/CAO.

---

## Capítulo 5 — Academia: SET/EESC-USP vs Poli-USP vs UNICAMP vs Outros, Bibliografia e Materiais

### 5.1 Corpo Docente do SET/EESC-USP e Correções Factuais Verificadas

A Frente 4 auditou o JupiterWeb (turmas 2026.2 e 2027.1; currículo 18023) e cópias oficiais do site do SET no Wayback Machine (out/2026, pois `set.eesc.usp.br` respondeu HTTP 401 em 01/12/2026), catalogando **47 perfis** (`data/academia_comparativo.json`: 22 docentes ativos, 23 aposentados/históricos e 2 nomes externos corrigidos):

- **Quem realmente leciona pontes no SET hoje (2026.2 / 2027.1):**
  - **SET0412 — Pontes de Concreto** *(obrigatória, 9º sem., 75 h)*: ministrada por **Marcus Vinícius Filiagi Pastore** (Prof. Doutor; EESC 2011, mestrado USP 2015, doutorado Imperial College London 2021). Responsáveis cadastrados: Pastore, **Ricardo Carrazedo** e **Vladimir Guilherme Haach**.
  - **SET0622 — Pontes Metálicas** *(optativa, 9º sem., 60 h)*: ministrada por **Maximiliano Malite** (Prof. Titular ativo; autor do relatório de prova de carga da ponte rodoferroviária sobre o Rio Paraná, 1998).
  - **SET0617 — Pontes de Madeira** *(optativa, 9º sem., 60 h)*: ministrada por **Julio Cesar Molina** (Prof. Doutor ativo), com **Carlito Calil Junior** (Titular aposentado) registrado em atividades didáticas.
  - **Demais ativos diretamente ligados à temática:** **Renato Silva Nicoletti** (único docente ativo com a linha *"Pontes mistas de aço e concreto"* declarada; SET0633), **Marcela Novischi Kataoka** (pré-moldado, protendido e mistas), **Francisco Antonio Rocco Lahr** (madeira/LaMEM, sem marca de aposentado na página oficial), **Davi Fagundes Leal** (aço/mistas), além de **Alessandra Lorenzetti de Castro** (patologia e recuperação, SET0629), **Jorge Munaiar Neto** (aço/mistas; chefia), **André Teófilo Beck** (confiabilidade) e o núcleo de mecânica computacional (**Humberto Coda**, **Sérgio Proença**, **Edson Leonel**, **Rodrigo Paccola**, **Rogério Carrazedo**).
- **Aposentados e fundadores históricos confirmados:** **Mounir Khalil El Debs** (Titular aposentado; autor de *Pontes de concreto com ênfase na aplicação de elementos pré-moldados*, Oficina de Textos, 2021, 480 p., e dos textos-base SET 412 com **Toshiaki Takeya**, também aposentado), **Ana Lúcia Homce de Cresce El Debs** (aposentada), **Carlito Calil Junior** (Titular aposentado; *Manual de pontes de madeira*, 2006), **Antonio Alves Dias** (*in memoriam*), **José Jairo de Sáles**, **Roberto Martins Gonçalves** (tese 1992 sobre inspeção/recuperação de pontes ferroviárias de aço), **João Bento de Hanai** (protendido/pré-moldado), **José Samuel Giongo**, **Libânio Miranda Pinheiro**, **Wilson Sergio Venturini** (falecido), **Dante Ângelo Osvaldo Martinelli** (fundador do Lab. Estruturas 1958, aposentado 1986), **Frederico Schiel** (Emérito, 1º chefe em 1970), **Hermann Schulte** (metálicas 1968) e **João César Hellmeister** (trouxe a madeira em 1969; LaMEM 1970).
- **Correções factuais essenciais (erros comuns corrigidos na pesquisa):**
  1. **Julio Soriano** **NÃO** é do SET — é Professor Associado da **FEAGRI-Unicamp** (estruturas mistas concreto-madeira). O "Julio" da madeira no SET é **Julio Cesar Molina**.
  2. **André Luis Christoforo** **NÃO** é docente do SET — doutorou-se no programa do SET em 2007, mas é professor do **DECiv-UFSCar**.
  3. Na Poli-USP, **PEF3508** é Geotecnia Ambiental e **PEF3512** é Trabalho de Formatura — **nenhum dos dois é disciplina de pontes**.
  4. **"Pfeil, Pontes em Aço"** não existe (o clássico brasileiro de aço usado no SET é **Mason, 1976** e **Pinho & Bellei, 2007**; Pfeil & Pfeil é livro de aço para *edificações*). **Malite** não publicou livro de pontes, e **"Calil Jr. & Dias"** é na verdade o *Manual de projeto e construção de pontes de madeira* (Suprema, 2006) com 10 autores.

### 5.2 Comparativo Curricular (9 Instituições, 46 Disciplinas) e Defasagem Normativa

| Instituição | Disciplinas de Pontes | Carga Dedicada | Perfil Curricular Verificado |
| :--- | :--- | :---: | :--- |
| **EESC-USP (SET)** | **SET0412** Concreto (obrig., 75 h) + **SET0622** Metálicas (opt., 60 h) + **SET0617** Madeira (opt., 60 h) | **75 h obrig. + 120 h opt.** | **Líder nacional em amplitude e carga dedicada;** única com projeto nos três materiais (concreto, mista/aço e madeira) + forte base obrigatória (150 h CA, 75 h CP, 120 h aço, 60 h madeira). |
| **Poli-USP (PEF)** | **PEF3404** Pontes e Grandes Estruturas (60 h) + **PEF3523** Tópicos Avançados em Pontes (eletiva, 60 h) | **60 h + 60 h eletiva** | PEF3404 foca concepção ampla (divide espaço com edifícios altos, cascas e membranas); grandes pontes de concreto (caixão, balanços sucessivos, estaiadas) ficam na eletiva PEF3523 (**Rui Oyamada** e **Kalil Skaf**; quadro inclui **Fernando Stucchi**). |
| **Unicamp (FECFAU)** | **CV817** Estruturas de Pontes (obrig., 8º sem.) | **30 h obrig.** | Foco enxuto em ações e esforços em longarina, transversina e laje de concreto; catálogo 2026 comete erro tipográfico citando "NBR-7189" com o título da NBR 7188. |
| **UFSCar (DECiv)** | *Estruturas de Pontes* (optativa, 9º sem., PPC 2025) | **60 h opt.** | Projeto de 1 ponte mista aço-concreto + 1 ponte de concreto em viga reta (usa El Debs 2021 e Pinho 2007). |
| **UNESP Bauru (FEB)** | *2134 Pontes* (Prof. Paulo Sérgio Bastos) | *n/conf.* | Concepção, hidrologia, linhas de influência e pontes de concreto (usa apostila El Debs & Takeya 2007 + manuais DNIT/IPR 698 e 709). |
| **UFRGS** | *Pontes* (etapa 10, apoio do LEME — vistorias desde 1974) | *n/conf.* | Aço e concreto protendido; forte tradição experimental de vistorias (Ponte Mauá, viadutos de POA). |
| **ETH Zürich** | *101-0138-00L Bridge Design* (eletiva mestrado, W. Kaufmann) | **6 ECTS** (4 h/sem.) | Cobre todos os materiais e sistemas (até estaiadas/pênseis) após pré-requisitos de aço, mistas, CA e CP; usa Menn (1990) e Hirt & Lebet (2013). |
| **MIT (Course 1)** | Nenhuma dedicada | — | Pontes aparecem diluídas em projetos de grande vão (1.562) e estruturas metálicas (1.582). |

**Alerta crítico — Ementas atrasadas frente às normas vigentes (01/12/2026):**
- **ABNT NBR 16694:2020** (errata 2023, confirmada 12/2025): é a norma brasileira própria de **pontes rodoviárias de aço e mistas** (a NBR 8800:2024 é apenas para edificações) — **nenhuma ementa universitária lida a cita**.
- **ABNT NBR 7188:2024** (errata 12/2024): vigente e usada nos slides 2026.2 de SET 412, mas o JupiterWeb ainda lista 2013.
- **ABNT NBR 9452:2023** e **DNIT 010/2024-PRO** (inspeção): praticamente ausentes das ementas obrigatórias de graduação (aparecem apenas como tópico em SET0622 e SET0617).
- **NBR 7189** (cargas ferroviárias): cancelada em 2015, mas ainda citada em SET0622 (já existe a **NBR 17245**, edição 06/2026 nos catálogos). **NBR 7190:2022** (madeira, partes 1–7 incluindo MLC e CLT) já está na Unicamp, mas SET0617 ainda cita 1996/97.

### 5.3 Onde Vencem Concreto, Aço/Mistas e Madeira no Brasil

- **Concreto (armado, pré-moldado e protendido em caixão):** domina o estoque e o ensino. Lajes até ~15 m, vigas T até ~25–30 m, vigas pré-moldadas protendidas ~20–45 m (núcleo do livro de El Debs 2021), caixão em balanços sucessivos ~60–250 m (curiosidade histórica brasileira: a 1ª ponte de concreto em balanços sucessivos do mundo foi a do **Rio do Peixe**, Herval d'Oeste–Joaçaba/SC, em 1930, destruída na cheia de 1983).
- **Aço e Mistas aço-concreto:** vencem quando **prazo, leveza, logística e mínima interdição de tráfego** pesam mais que o custo do material — típico de **viadutos urbanos** (vigas mistas ~20–80 m), **pontes ferroviárias pesadas** (treliças 50–120 m biapoiadas / até 250 m contínuas, Pinho & Bellei 2007) e tabuleiros leves de grandes **estaiadas** (~200–600 m). Exigem atenção especial a fadiga, conectores e proteção anticorrosiva.
- **Madeira e Madeira Protendida (pioneirismo do LaMEM/EESC-USP):** vencem em **pontes rurais e vicinais de vão curto (~5–15 m)** com madeira de reflorestamento local, ou passarelas/vãos médios em **MLC (~15–40 m)** e tabuleiros mistos madeira-concreto (~6–15 m). O **LaMEM/EESC-USP** pesquisa tabuleiros laminados protendidos desde 1995: **Okimoto** (1997; tese 2001, orient. Calil Jr.) demonstrou viabilidade e modelou perdas de protensão, e **Thalita Fernandes da Fonte (2004)** projetou, construiu e ensaiou com provas de carga a **primeira ponte protendida de madeira da América do Sul** (em *Eucalyptus citriodora*).

---

## Capítulo 6 — Colapsos de Pontes no RS (2023–2024), Sul e Brasil por Região

### 6.1 Rio Grande do Sul 2023–2024: Rigor Jurisdicional e Lições Hidráulicas

- **Maio de 2024 (sem somar bases incompatíveis):**
  - *Malha estadual e federal:* **14 travessias seriamente afetadas** (Painel da Reconstrução/RBS, nov/2024) — **10 estaduais** (confirmadas pelo DAER-RS em abr/2025, junto a >8 mil km de rodovias danificadas) e **4 federais**.
  - *Carteira municipal/mista de reconstrução:* evoluiu de **330 pontes autorizadas** (MIDR, abr/2025) → **730 pontes em planos aprovados** para 274 municípios (junto a 118 obras de drenagem e 570 estradas, MIDR nov/2025) → **836 obras de recuperação de pontes** acompanhadas pela SERS (Sul21, jul/2026; **R$ 449,8 mi** só da Defesa Civil federal em 2 anos, fora o DNIT).
  - *Envelopes financeiros (sobrepostos, não somáveis):* estimativa estadual precoce de 09/05/2024 (**R$ 3,609 bi** só para pontes); **R$ 2,9 bi** assegurados pelo Min. Transportes para transportes no RS em 2024; **>R$ 2,8 bi** do Estado em 1 ano (>R$ 1,7 bi em resiliência de estradas/pontes DAER+EGR).
  - *Casos emblemáticos que já mudaram o critério de projeto:* **ERS-130** (Lajeado–Arroio do Meio, 02/05/2024, colapso total → nova ponte de 172 m entregue em 7 meses pela EGR, R$ 22,6 mi, **5 m mais alta**); **RSC-287** (Santa Maria, 30/04/2024, colapso filmado → nova ponte de 69 m liberada em mar/2026, **2 m mais alta**); **BR-116 km 174 / Rio Caí** (Caxias–Nova Petrópolis, mai/2024, pilar central comprometido/interdição → reconstrução de R$ 31 mi inaugurada em dez/2024); **ERS-129 km 88** (Muçum → cratera de erosão de 45 m no aterro de encontro, R$ 8,84 mi — modo típico e subnotificado de *scour* de encontro).
- **Temporais de 2023 (Vale do Taquari — set/2023: 54 mortos, 4 desaparecidos, R$ 1,3 bi de prejuízo geral CNM, Taquari a ~29 m em Muçum):** **5 estruturas ruíram em rodovias do DAER e EGR** no ano (GZH, nov/2023), incluindo as **2** do boletim DAER de set/2023 (**ERS-448** sobre o Rio das Antas e **ERS-431** sobre o Taquari, licitação estimada em R$ 31 mi), mais a pista rodoviária da **Ponte Rodoferroviária Brochado da Rocha** (Muçum–Roca Sales). Na esfera municipal (não somável): **Caraá** teve 72 pontes e pontilhões danificados e **Passo Fundo**, 13 com dano estrutural.

### 6.2 Demais Regiões do Brasil (Sem Dupla Contagem)

| Região | Casos e Indicadores Verificados (`data/colapsos_brasil.json`) | Mecanismo Dominante |
| :--- | :--- | :--- |
| **Sul (SC e PR)** | **SC:** cheias de nov/2008 (Vale do Itajaí, 135 mortes, >1,5 mi afetados) e out/2023 (Rio do Sul, Blumenau, Taió) — **sem censo oficial de pontes nas fontes abertas**. **PR:** sem série de colapso localizada (registro verificado de manutenção PROARTE: 35 OAEs por ~R$ 8,5 mi em fev/2025). | Hidráulico (cheias extremas em SC) |
| **Norte** | **BR-319/AM (2 colapsos em 10 dias):** **Rio Curuçá** (km 23, 28/09/2022; 5 mortos e 14 feridos segundo MPF) — laudo IPT de 743 p. obtido por LAI apontou **flambagem por corrosão de até 52% das estacas metálicas**, descartando sobrecarga de manifestação (inspeções ordinárias não detectaram); **Rio Autaz Mirim** (km 25, 08/10/2022) — erosão de margem (*terras caídas*) na cabeceira. **PA:** **3ª ponte da Alça Viária sobre o Rio Moju** (06/04/2019, ~200 m de 860 m e 4 pilares derrubados; bloqueio PGE de R$ 185 mi) — **impacto de balsa sem defesa nos pilares**. | Deterioração oculta (corrosão), erosão de margem (*scour*) e impacto fluvial |
| **Norte / Nordeste** *(contada 1×)* | **Ponte Juscelino Kubitschek de Oliveira (BR-226, Estreito/MA–Aguiarnópolis/TO, 22/12/2024):** queda do vão central sobre o Rio Tocantins (**14 mortos, 3 desaparecidos**, 1 sobrevivente entre 18 pessoas, 10 veículos, carga de ácido sulfúrico/agrotóxicos). **Laudo da PF (jul/2025):** excesso de peso + fluência + perda de resistência + falta de manutenção + intervenção dos anos 1990 que expôs a protensão (relatório DNIT de 2020 já registrava rachaduras, pilar inclinado e 70 cm de flecha!). Reconstrução emergencial de R$ 174,65 mi (TCU 1791/2026), listada como concluída no Novo PAC até mar/2026. | Sobrecarga + deterioração/manutenção deficiente + erro de intervenção anterior *(não foi scour)* |
| **Nordeste** | **PE (mai–jun/2022):** 122 mortos nas chuvas; imprensa citou 1 ponte destruída em Jaboatão dos Guararapes — **sem inventário estadual de OAEs**. | Evento climático extremo |
| **Sudeste** | **Ciclovia Tim Maia (RJ, 21/04/2016, OAE costeira municipal):** 2 mortos; onda de ressaca arrancou o tabuleiro de baixo para cima. **Crea-RJ:** falha de projeto por ausência de estudo oceanográfico (memória previa apenas 2,5 m nos pilares). | Ação hidráulica marítima (*uplift*) + falha de projeto |
| **Centro-Oeste** | **Lacuna deliberada:** nenhum censo regional de colapsos localizado em fontes abertas (notícias recentes concentram-se em obras novas como Ponte Bioceânica/MS e Araguaia). | *Não quantificado* |

### 6.3 Síntese das Causas: Literatura Internacional × Brasil

- **EUA (Wardhana & Hadipriono, 2003 — >500 falhas, 1989–2000, idade média 52,5 anos):** **cheia e *scour* ≈ quase 53%**; sobrecarga + impacto lateral (caminhões, barcaças, navios, trens) somados = **20%**.
- **Revisão histórica global (*Journal of Bridge Engineering*, 2023 — ~1.700 casos em ~200 anos):** fatores hidráulicos **≈ 50%**. *(Nota: a tese europeia clássica de Imhof, Cambridge 2004, não foi reaberta nesta pesquisa; nenhum percentual é atribuído a ela.)*
- **Amostra documental Brasil (André et al., CONEMI 2025 — n = 40 casos, 2000–2024; 90% concreto; NE 27,5%, Sul 27,5%, SE 22,5%; 9 só em 2024):** eventos climáticos extremos **47,5%**, excesso de carga **17,5%**, falta de manutenção **10%**, comprometimento estrutural **10%**, falhas de projeto **7,5%**, entorno **2,5%**.
- **Síntese para engenheiros:** uma gestão que só inspeciona fissuras no tabuleiro falha no **Curuçá** (estaca corroída); a que olha estaca mas ignora cota de cheia e *scour* falha no **Taquari/RS**; a que olha hidráulica e fundação mas ignora pesagem, fluência e histórico de intervenção falha na **Ponte JK**.

---

## Capítulo 7 — A Lenda da Ponte sobre o Rio Tietê (Fato vs Mito) & Gefirofobia

### 7.1 Investigação Histórico-Folclórica: De Onde Vem a "História do Ônibus"?

Passageiros nas rotas São Carlos–Jaú–Pederneiras–Barra Bonita–Bauru ouvem há décadas que *"o engenheiro da ponte sobre o Tietê se matou porque as duas metades não encaixaram no meio (ou porque a esposa recém-casada o abandonou/morreu)"*. A apuração documental em arquivos municipais, ALESP, CONDEPHAAT e imprensa regional revela:

- **Em São Paulo — zero registros de engenheiro suicida ou erro de encaixe:**
  - **Ponte Campos Salles ("Ponte dos Arcos", Barra Bonita/Igaraçu do Tietê, 05/03/1915, tombada CONDEPHAAT dez/2015):** estrutura metálica alemã (**MAN**, 149,6 m = 3 vãos de 45 m + vão central levadiço/"alçapão" de 12 m para barcos a vapor). O fato trágico real é que o ex-presidente **Campos Salles** (articulador da obra) **morreu em 1913**, antes da inauguração — o que, somado à estética centenária e ao "alçapão" central, atraiu a migração do mito.
  - **Ponte Prefeito Michel Neme (SP-225, Jaú/Pederneiras):** sem mito de suicídio; porém, a interdição dramática de dez/1997, as colisões de barcaças e a visão de duas pontes lado a lado entre 1999 e 2003 (até o desmonte mecânico) alimentaram o imaginário dos viajantes.
  - **Ponte Ferroviária Ayrosa Galvão (Jaú/Pederneiras):** em **14/07/2016**, a tentativa de implosão do vão central falhou parcialmente (o bloco ficou de pé, exigindo corte mecânico antes do içamento de treliça de 1.400 t / ~115 m) — gerando causos reais na exata divisa Jaú–Pederneiras sobre *"a ponte do Tietê que deu errado na obra"*.
  - **Ponte Novo Oriente (Pereira Barreto, 1935, eng. Kazuo Nakashima):** ficou célebre por ter sido **integralmente submersa em 1990** pela UHE Três Irmãos. **Pongaí/Novo Horizonte (SP-333, 2.410 m)**, **Boracéia**, **Anhembi**, **Tietê** e **Laranjal Paulista** tampouco têm registro do mito.
- **A origem real (lenda migratória):** a narrativa funde **(i) o caso real da Ponte Ferroviária do Barreto (Triunfo/RS, jan/1909)**, onde o engenheiro francês **Cláudius Mathon** tirou a própria vida às vésperas da conclusão (com sua esposa aguardando na França a inauguração — detalhe que migrou para o relato paulista, embora pesquisadores relativizem o suposto "erro de encaixe"), **(ii) o arquétipo internacional do construtor desonrado** (ex.: *Tunnel No. 33*, Índia) e **(iii) o motivo pan-brasileiro da "Noiva da Ponte"**.
- **Por que o "desencaixe irreversível" é mito técnico:** pontes em balanços sucessivos têm monitoramento geodésico aduela por aduela (3–5 m) e fechamento em **aduela de chave** com macaqueamento hidráulico e ajuste de contraflecha — pequenos desvios são corrigidos rotineiramente antes da concretagem final.

### 7.2 Gefirofobia ("A Moça que Deu Carona")

- **Definição e diagnóstico:** do grego *géphyra* (ponte) + *phóbos* (medo). Classificada no **DSM-5 / DSM-5-TR** como **Fobia Específica — Subtipo Situacional** (mesma categoria de túneis e voos). Embora sem censo isolado, as fobias específicas atingem **~5,5% da população global em 12 meses** (7%–9% nos EUA) e **~12,5% ao longo da vida**, com razão aproximada de **2 mulheres : 1 homem**, frequentemente associada a acrofobia, agorafobia/claustrofobia e aquafobia.
- **Mecanismos reais:** (1) **conflito vestibular (*vection*)** — sobre o espelho d'água do Tietê desaparecem referências visuais periféricas próximas (árvores/postes), fazendo o cérebro gerar ilusão de inclinação ou "puxão" para a borda; (2) **sensação de aprisionamento** (impossibilidade de parar ou retornar no meio do vão); (3) **viés de disponibilidade** (imagens virais de Tacoma Narrows, Morandi, Baltimore e Ponte JK); e (4) **catastrofização antecipatória**.
- **Reconhecimento na engenharia de tráfego:** pontes icônicas dos EUA mantêm serviços dedicados de travessia assistida há décadas — **Mackinac Bridge Authority (Michigan)** opera gratuitamente o *Driver Assistance Program* (um funcionário assume o volante no pedágio); a **Chesapeake Bay Bridge (Maryland)** conta com empresas especializadas (*Kent Island Express*); e a antiga **Tappan Zee Bridge (NY)** operava protocolo similar.
- **Tratamento e guia prático empático:** padrão-ouro clínico em **TCC + Exposição Gradual** (incluindo pré-visualização no *Street View* do OpenBridges) e **Realidade Virtual (VRET)**. Na estrada: combinar previamente a troca de motorista sem julgamento (ex.: **pedágio/posto de Jaú, 400 m antes da Ponte Michel Neme**), manter ponto focal fixo na pista à frente (evitando olhar lateralmente para a água), pista da direita em velocidade constante (**a 90 km/h, os 300 m principais sobre o Tietê duram apenas 12 segundos**; os 526 m totais, **21 segundos**) e respiração 4-2-4.

---

## Capítulo 8 — Lacunas e Limitações Verificadas (Transparência Integral)

Para manter rigor científico e evitar qualquer afirmação não verificada, listam-se todas as lacunas abertas em **01/12/2026**:

1. **Dados fechados de condição e projeto (DNIT/DERs/Concessionárias):** notas individuais (1–5) do **SGE** (DNIT), do **SIGOA** (DER-SP), dos laudos da **ARTESP** e da **ANTT** (cujo dataset `"Pontes e similares"` só tem o dicionário em PDF), bem como projetos executivos originais (PDF/DWG/BIM) — todos dependem de protocolo **LAI** (`templates-lai/01..04`). O Relatório de Gestão DNIT 2025 retornou HTTP 404 na URL testada.
2. **Vínculo automático `OAE ↔ Contrato ↔ Atraso`:** o PNCP não carrega `Codigo_SGO` nem data real de entrega; cruzar os 2.011 contratos com as 8.373 feições do `vw_oae` e com `DT_TER_ATZ − DT_TER_PRV` do CKAN DNIT exige pipeline de NLP/georreferenciamento (próxima fase do projeto). A API do Portal da Transparência exige chave (HTTP 401 sem chave) e links SEI exigem login.
3. **TCU e CREA/CONFEA:** o acórdão final da auditoria de pontes anunciada pelo TCU após a consulta pública de 2025 **ainda não estava publicado** em 01/12/2026; tampouco foram localizados relatórios técnicos oficiais do Confea/CREA sobre a Ponte JK ou do CREA-RS especificamente consolidando vistorias de pontes pós-2024; o site do CREA-SP bloqueou acesso automatizado (HTTP 403).
4. **Mercado e Players:** não existe série oficial brasileira de investimento exclusivo em OAE (a banda R$ 3–8 bi/ano é estimativa metodológica explícita); não foram confirmados em fonte primária nesta rodada o status cadastral atual da Figueiredo Ferraz na Receita Federal nem a sede/site/obra-âncora de **Paulitec, Trail Infraestrutura, Construtora Cidade, Enecon, Outec, Iguatemi, Alta Engenharia, Engepontes, Neorex** e o site oficial da **Ecopontes**. Também não há pesquisa salarial aberta dedicada exclusivamente a engenheiros de pontes nem diretório público de egressos do SET/EESC-USP em escritórios.
5. **Colapsos regionais e literatura:** não existe censo oficial único de pontes destruídas no RS 2024 segregado por grau de dano e ente; faltam censos abertos de pontes colapsadas em **SC (2008 e 2023)**, **PR**, **PE (2022)** e **Centro-Oeste**; o relatório integral de 743 p. do IPT sobre a BR-319 foi citado via imprensa (Rádio Rio Mar/DNIT); e os percentuais da tese de **Imhof (Cambridge, 2004)** não foram extraídos por não se ter reaberto o documento original.
6. **Academia e Normas:** `set.eesc.usp.br` e `ppgset.eesc.usp.br` exigiram autenticação HTTP 401 em 01/12/2026 (dados obtidos de cópias oficiais no Wayback Machine até out/2026). Permanecem não confirmados: eventual falecimento (*in memoriam*) de Péricles Brasiliense Fusco, João Cyro André e Dante Martinelli; docentes específicos de CV817 (Unicamp) e Pontes (UFSCar); carga/ementa integral de UFRGS (arquivo recusou conexão), **UFRJ/COPPE** e **UNESP Ilha Solteira**; texto integral das normas pagas da ABNT (conferidas via catálogos oficiais e referências) e edição exata vigente dos Eurocódigos de pontes (transição para 2ª geração).
7. **Rota São Carlos → Bauru:** 22 das 39 OAEs têm metadados derivados de geodésia OSM/satélite (`estimado_satelite_osm`); a reconstituição da Ponte Prefeito Michel Neme trabalha com dois cenários documentados de vão navegável (41 m vs 70 m) e aguarda pedido LAI (DER-SP / ARTESP / Eixo SP) para acesso ao *as-built* oficial.

### Próximos Passos Recomendados (Wave 3)
1. Protocolar os templates `01` a `03` no Fala.BR (exportação do SGE/DNIT e dados do `"Pontes e similares"` da ANTT) e no Fala.SP (*as-built* e inspeções da Ponte Prefeito Michel Neme via ARTESP/DER-SP).
2. Executar pipeline de vínculo geográfico entre `licitacoes_oae_pncp.json`, `dnit_vgeo_vw_oae.geojson` e o CSV `acompanhamento-de-contratos` do CKAN DNIT para medir atraso médio e aditivos reais em OAEs federais.
3. Monitorar a publicação do acórdão final da auditoria de pontes do TCU (2025/2026) e a implementação do Observatório Nacional de Infraestrutura (Confea/TCU).
