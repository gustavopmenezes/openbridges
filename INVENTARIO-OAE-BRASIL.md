# Inventário Aberto de Obras de Arte Especiais (OAEs) no Brasil — Guia Técnico & Jurídico

> **Documento complementar a:** [`gustavopmenezes/pontes-set412-apresentacao`](https://github.com/gustavopmenezes/pontes-set412-apresentacao) (SET 412 — Pontes de Concreto, EESC-USP)  
> **Portal interativo OpenBridges:** [`https://gustavopmenezes.github.io/openbridges/`](https://gustavopmenezes.github.io/openbridges/)  
> **Repositório completo (dados, scripts e dossiê):** [`https://github.com/gustavopmenezes/openbridges`](https://github.com/gustavopmenezes/openbridges)  
> **Data-base de verificação das APIs e normas:** 01/12/2026

---

## 1. O Que Existe Aberto Hoje no Brasil (e Onde Está Trancado)

Não existe no Brasil um censo nacional único nem um repositório público sistemático com os projetos executivos das pontes rodoviárias. O ecossistema real de dados oficiais — conferido por chamadas diretas às APIs públicas em 01/12/2026 — divide-se em cinco blocos complementares:

### 1.1 DNIT — Inventário Geográfico (`vgeo:vw_oae`) vs. Condição Estrutural (`SGE`)

- **GeoServer público `vgeo:vw_oae` (WFS 2.0 / GeoJSON, `EPSG:4674` — SIRGAS 2000):** único cadastro federal aberto e georreferenciado de OAEs. Entrega **8.373 feições** (`MultiPoint`), mas somente 10 campos básicos (`id_oae`, `geom`, `Codigo_OAE`, `Codigo_SGO`, `Tipo_OAE`, `Latitude`, `Longitude`, `Angulo`, `dt_ini`, `dt_fim`):
  - **Composição por tipo:** 5.795 Pontes · 1.870 Viadutos · 363 Pontilhões · 227 Pontes de Madeira · 50 Passagens Inferiores · 39 Passagens de Animais · 17 Passagens de Pedestre · 8 Túneis · 4 Passagens Superiores.
  - **UFs e BRs com mais feições:** MG (1.378), RS (692), PE (669), RJ (571), BA (546), PA (404), SC (398); BR-101 (951), BR-116 (601), BR-230 (339), BR-381 (308), BR-153 (297).
  - **Truques práticos validados:** `Codigo_OAE` embute `BR + UF + coordenadas` (confirmado em **97,5%** das 8.373 feições); `Codigo_SGO` só vem preenchido em **60%** (5.022); e o **km rodoviário no SNV** é obtido automaticamente via `apigeo/rotas/localizarkm` (25/25 OAEs localizadas na amostra de validação, versão SNV `202610A`).
  - **Armadilhas conhecidas:** o GeoServer entrega dupla codificação UTF-8 em acentos (`PontilhÃ£o`), e o **CKAN de Dados Abertos do DNIT** (12 datasets) possui **zero conjuntos específicos de OAE** — sendo útil apenas para calcular atrasos de obras via `acompanhamento-de-contratos` (`DT_TER_PRV` × `DT_TER_ATZ`).
- **SGE (Sistema de Gerenciamento de Estruturas, sucessor do SGO) — sistema interno:** as fichas cadastrais completas e as notas de condição (escala **1 Crítica** a **5 Excelente**, Norma **DNIT 010/2024-PRO** e **ABNT NBR 9452:2023**) **não são públicas**. Por determinação do TCU (Acórdão 1185/2020-Plenário), o DNIT divulga apenas agregados no **Relatório de Gestão 2024**: **6.833 OAEs** cadastradas no SGE, sendo **178 críticas (2,6%)** e **758 ruins (11,1%)** *(154 críticas [2,3%] e 701 ruins [10,4%] sob jurisdição direta do DNIT)*.
- **Reconciliação dos três números do DNIT (8.373 vs. 6.833 vs. ~6.000):** `vgeo:vw_oae` (8.373) é a base geográfica acumulada (inclui passagens, túneis e registros históricos); **6.833** é o universo ativo formalizado no SGE em 2024; e **~6.000** (ou >5,8 mil no PROARTE ampliado, notas de 2026) refere-se ao estoque federal não concedido sob gestão direta.

#### Referência Rápida: Inspeções e Escala de Notas (Norma DNIT 010/2024-PRO & NBR 9452:2023)

| Tipo de Inspeção | Periodicidade | Escala Oficial SGE (Anexo C — DNIT 010/2024-PRO) |
| :--- | :--- | :--- |
| **Cadastral** | 1ª inspeção (obra nova/reabilitada) | **Nota 5 (Excelente):** estrutura sem problemas relevantes |
| **Rotineira** | A cada **2 anos** | **Nota 4 (Boa):** sem problemas estruturais importantes |
| **Especial** | A cada **5 anos** (ou sob demanda) | **Nota 3 (Regular):** potencialmente problemática; monitorar/programar intervenção |
| **Extraordinária** | Sob demanda (cheia, impacto, dano súbito) | **Nota 2 (Ruim):** problemática; exige recuperação em curto prazo (*758 no SGE 2024*) |
| **Intermediária** | Sob demanda (acompanhamento) | **Nota 1 (Crítica):** risco tangível de colapso; pode exigir restrição ou interdição (*178 no SGE 2024*) |

### 1.2 PNCP — Dinheiro, Empresas, Aditivos e Projetos Anexos

- A API pública do **Portal Nacional de Contratações Públicas (PNCP)** (sem necessidade de chave) retornou **2.011 registros relevantes** de OAE na coleta do OpenBridges (**1.080 editais** e **931 contratos**; 62,6% municipais, 20,1% estaduais e 15,9% federais; RS líder com 319 registros pela reconstrução pós-enchentes; 100 registros enriquecidos com vencedores, anexos e termos aditivos).
- **Projetos executivos abertos em editais:** entre os 100 registros enriquecidos, 12 anexos traziam projetos — caso emblemático do edital DNIT SR-MT `04892707002235-1-000059/2026` da **Ponte Milton Guilherme** (Rio Guaporé, BR-174/MT, km 81,20, 182 m, R$ 15,55 mi, Elsali Engenharia), com **11 anexos contendo os 4 volumes completos do projeto executivo de reforço em PDF**.
- **Limitação técnica:** o PNCP não informa data efetiva de conclusão da obra nem traz o `Codigo_SGO` da ponte; além disso, detalhes de contrato devem ser consultados em `/api/pncp/v1/...` (pois `/api/consulta/v1/.../contratos/...` devolve HTTP 403).

### 1.3 ObrasGov — Datas Previstas × Efetivas e Paralisações

- A API aberta do **ObrasGov** (`api-publica.obrasgov.gestao.gov.br/obras/...`) retorna **1.070 projetos de investimento** para `desc_nome=ponte`, trazendo `dt_final_prevista`, `dt_final_efetiva`, execução física (`/execucao-fisica`) e histórico de paralisações/cancelamentos — suprindo a lacuna temporal do PNCP.

### 1.4 Estados, Concessões e Municípios (DER-SP, ARTESP, ANTT e GeoSampa)

| Órgão / Portal | O Que Está Aberto (Verificado) | O Que Falta e Como Obter |
| :--- | :--- | :--- |
| **DER-SP** | Contratos/editais recentes no PNCP (ex.: OAE SP-225 km 38+500 Pirassununga, R$ 434 mil; SP-563, R$ 1,72 mi) | Inventário, notas e projetos no **SIGOA** → **Fala.SP** |
| **ARTESP** | CKAN com 49 conjuntos (normas técnicas e BIM) | Relatórios de monitoração/inspeção de OAEs das concessionárias paulistas → **Fala.SP** |
| **ANTT** | CKAN `"Pontes e similares"` (out/2026) — **só o dicionário em PDF** (sem arquivo de dados e sem campo de condição) | Base de dados das OAEs concedidas federais e laudos de monitoração → **Fala.BR** |
| **São Paulo (GeoSampa)** | WFS aberto `geoportal:obra_arte` com **6.548 OAEs** municipais (quase o tamanho do SGE federal) | Laudos de inspeção, notas e projetos (SIURB) → **e-SIC municipal** |

### 1.5 Endpoints Públicos Prontos para Consulta Direta

```text
# DNIT GeoServer — 8.373 OAEs em GeoJSON (EPSG:4674)
https://servicos.dnit.gov.br/dnitgeo/geoserver/vgeo/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=vgeo:vw_oae&outputFormat=application/json

# DNIT apigeo — localizar BR, UF e km no SNV a partir de lat/lng
https://servicos.dnit.gov.br/sgplan/apigeo/rotas/localizarkm?lat=-22.148072&lng=-47.796739&r=250&data=2026-12-01

# PNCP — busca textual (usar frases entre aspas; sem chave de API)
https://pncp.gov.br/api/search/?q=%22obra+de+arte+especial%22&tipos_documento=edital&ordenacao=-data&pagina=1&tam_pagina=100

# ObrasGov — projetos federais/repassados contendo "ponte" (1.070 projetos)
https://api-publica.obrasgov.gestao.gov.br/obras/openapi.json
```

---

## 2. Campo Que Queremos × Onde Está × Precisa de LAI?

| Campo Técnico / Gerencial | Onde Está Disponível (Verificado em 01/12/2026) | Precisa de LAI? |
| :--- | :--- | :---: |
| **Código OAE, tipo e coordenadas** | DNIT GeoServer `vgeo:vw_oae` (WFS/GeoJSON); GeoSampa (SP capital); Overpass/OSM | **Não** |
| **BR, UF e km no SNV** | Deriváveis do `Codigo_OAE` (97,5%) e via API DNIT `apigeo/rotas/localizarkm` | **Não** |
| **Extensão, largura, faixas e vão máximo** | Ficha cadastral interna do SGE (DNIT), SIGOA (DER-SP) ou dicionário ANTT | **Sim** *(ou estimativa OSM/satélite)* |
| **Trem-tipo, sistema estrutural, material e ano** | Projeto original / ficha cadastral SGE (Anexo A da DNIT 010/2024-PRO) ou SIGOA | **Sim** |
| **Nota de condição (1–5) e data da inspeção** | SGE (DNIT), SIGOA (DER-SP), relatórios ARTESP/ANTT *(só agregados públicos no DNIT)* | **Sim** |
| **Projeto executivo (PDF/DWG/BIM) e memória de cálculo** | Ocasionalmente anexo no PNCP (ex.: Ponte Milton Guilherme); em obras antigas, fechado | **Sim** *(se ausente do PNCP)* |
| **Valor contratado, vencedora e termos aditivos** | PNCP (`/api/pncp/v1/.../contratos/.../termos`) e CKAN DNIT | **Não** *(medição por ponte exige LAI)* |
| **Atraso real e paralisação de obra** | ObrasGov (`dt_final_prevista` × `dt_final_efetiva`) e CKAN DNIT (`DT_TER_PRV` × `DT_TER_ATZ`) | **Não** |
| **ART de projeto, execução e inspeção** | Processo administrativo do órgão contratante *(não existe base aberta por obra no CREA)* | **Sim** *(com tarja LGPD)* |

---

## 3. Passo a Passo Jurídico para Pedir PDF de Projeto e Laudos (Fala.BR / Fala.SP)

Para obter o projeto executivo (PDF/DWG/IFC), os relatórios de inspeção (NBR 9452 / DNIT 010) e as ARTs de qualquer ponte pública ou concedida, siga este fluxo conferido diretamente nos textos legais:

1. **Identifique uma OAE específica por protocolo:** informe `Codigo_OAE`/`Codigo_SGO` (se federal), rodovia, km, curso d'água, município e coordenadas. Pedidos genéricos ou que exijam consolidação nova podem ser negados (Decreto 7.724/2012, art. 13); peça **documentos já existentes**.
2. **Escolha o portal do ente público responsável (nunca direto à concessionária):**
   - **Malha federal (DNIT) ou concedida federal (ANTT):** [`https://falabr.cgu.gov.br`](https://falabr.cgu.gov.br) (LAI — Lei 12.527/2011; prazo **20 dias + 10 prorrogáveis**).
   - **Malha estadual SP (DER-SP) ou concedida SP (ARTESP — Eixo SP, Arteris, Motiva/ex-CCR, EcoRodovias, ViaRondon):** [`https://fala.sp.gov.br`](https://fala.sp.gov.br) (Decreto Estadual SP **68.155/2023**; prazo **20 + 10 dias**). *Por quê?* Concessionária privada com fins lucrativos não responde diretamente à LAI (art. 2º), mas a **Lei 8.987/1995 (art. 30)** assegura ao poder concedente acesso total aos dados técnicos, que se tornam públicos sob guarda da agência (LAI, art. 7º, II e III).
3. **Exija formato digital sem justificar motivação:** cite a **LAI art. 10 §3º** (vedado exigir motivo) e o **art. 11 §5º** (entrega obrigatória em formato digital — PDF, DWG, IFC — quando assim armazenado).
4. **Blinde o pedido contra as 3 negativas mais frequentes:**
   - **"Direito autoral" (Lei 9.610/1998):** a **Lei 14.133/2021, art. 93** *(e a **Lei 8.666/1993, art. 111** para contratos antigos)* impõe a **cessão obrigatória de todos os direitos patrimoniais** do projeto à Administração; direitos morais são respeitados citando o autor. Adicionalmente, a **Lei 14.133, art. 25 §3º** obriga publicar projetos anexos a editais **sem cadastro**.
   - **"Segurança de infraestrutura crítica":** o art. 23 da LAI só permite sigilo mediante **Termo de Classificação de Informação (TCI)** formal prévio (Decreto 7.724, arts. 30–31); sem TCI, não há sigilo.
   - **"LGPD / dados pessoais":** cabe apenas **acesso parcial com tarjamento** (LAI, art. 7º §2º) de CPF, telefone e endereço em ARTs e laudos — nunca negativa total.
5. **Escale via recurso em caso de negativa ou resposta incompleta (prazo: 10 dias da ciência):**

| Esfera | 1ª Instância | 2ª Instância | 3ª / 4ª Instâncias | Prazo de Recurso |
| :--- | :--- | :--- | :--- | :---: |
| **Federal (Fala.BR)** | Autoridade hierarquicamente superior | Dirigente máximo (ex.: Diretor-Geral DNIT) | **CGU** → **CMRI** | 10 dias (resposta em 5) |
| **Estadual SP (Fala.SP)** | Autoridade superior no órgão | **Controladoria Geral do Estado (CGE-SP)** | **CEAI** (Comissão Estadual) | 10 dias |

> **4 templates jurídicos prontos no repositório OpenBridges (`templates-lai/`):**  
> `01-fala-br-dnit-projeto-sgo.md` · `02-sic-sp-der-sp-oae.md` · `03-sic-sp-artesp-concessionaria.md` · `04-recurso-lai-direito-autoral.md`.

---

## 4. Mini-Resumo da Rota Estudada: São Carlos (EESC-USP) → Bauru (`SP-310 → SP-225`)

Para materializar o problema de transparência no trajeto real que parte da **EESC-USP em São Carlos** até **Bauru**, o OpenBridges coletou a geometria rodoviária via OSRM + Overpass/OSM e auditou cada OAE:

- **Extensão e inventário da rota principal (`SP-310 → SP-225` via Itirapina, Brotas, Dois Córregos, Jaú e Pederneiras):** **173,27 km** (2h 11min), somando **38 OAEs reais deduplicadas** (70 *ways* OSM agrupados em pistas duplas) sob jurisdição da Prefeitura de São Carlos, **Eixo SP**, **Arteris ViaPaulista** (Contorno de Jaú) e **ViaRondon** (SP-300 em Bauru), além de **1 marco histórico adjacente** no Rio Tietê — a **Ponte Campos Salles** (Barra Bonita/Igaraçu, 1915, 149,6 m, estrutura metálica alemã MAN tombada pelo CONDEPHAAT).
- **Achado de transparência:** **38 das 39 estruturas** estão sem projeto executivo público (`falta-projeto`); somente a travessia principal sobre o Rio Tietê recebeu estudo preliminar de engenharia reversa educacional (`reconstituido`).
- **Reconstituição Preliminar — Ponte Prefeito Michel Neme (SP-225 km 199,8, Rio Tietê, Jaú/Pederneiras):**
  - Pista dupla (2 tabuleiros independentes de ~11,80 m), com **300,8 m** sobre o espelho d'água (OSM) e **~526 m** nos registros históricos com aproximações ($17 \times 28{,}5\text{ m} + 41\text{ m} = 525{,}5\text{ m}$, explicando os **pilares 14 e 15** da carta da Marinha).
  - Gabarito oficial da **Marinha do Brasil (CFTP):** vão navegável de **41,0 m** e altura livre de **7,4 m** acima de 427,50 m.s.n.m.; ampliação da duplicação Centrovias (set/2001, após interdição da ponte antiga em dez/1997 por abalroamentos) reportada em até **~70 m**.

| Parâmetro Estrutural | TP SET 412 (Referência EESC-USP) | Ponte Prefeito Michel Neme — Cenário A ($L=41\text{ m}$) | Ponte Prefeito Michel Neme — Cenário B ($L=70\text{ m}$) |
| :--- | :--- | :--- | :--- |
| **Extensão / Vão máximo** | **92,0 m** (4 × **23,0 m**) | 300,8–526 m / **$L_{\max} = 41{,}0\text{ m}$** | 300,8–526 m / **$L_{\max} = 70{,}0\text{ m}$** |
| **Fator quadrático $L^2$** | $529\text{ m}^2$ (base $1{,}0\times$) | $1.681\text{ m}^2$ (**3,18×**) | $4.900\text{ m}^2$ (**9,26×**) |
| **Sistema estrutural** | Concreto armado pré-moldado | CP viga-caixão contínua ($h = 2{,}30\text{ m}$) | CP caixão em **balanços sucessivos** ($h_{\text{ap}}=4{,}20\text{ m}$; $h_{\text{ch}}=2{,}10\text{ m}$) |
| **Salto TB-45 vs. TB-36 (1984)** | **+42,5%** | **+53,8%** | **+64,1%** |
| **ELU ($M_d^-$ apoio) e protensão** | Armadura passiva (CA) | **~73.100 kN·m** (~16 cabos 12 Ø15,2 mm) | **~236.700 kN·m** (~27 cabos apoio; ~15 cabos chave) |
| **Ação excepcional dominante** | Tráfego rodoviário / vento | **Choque de comboio fluvial** (3.000–6.000 t → **5 a 12 MN**) | Dolfins independentes + inspeção subaquática (NBR 9452) |

### Destaques Verificados ao Longo do Corredor (Amostra das 39 OAEs Catalogadas)

| km Rota | Rodovia / km | Obra de Arte Especial | Município | Extensão | Concessionária / Órgão | Status Projeto |
| ---: | :--- | :--- | :--- | ---: | :--- | :--- |
| 20,6 | SP-310 / km 214,0 | Ponte sobre o Ribeirão do Feijão | São Carlos / Itirapina | 33,6 m | Eixo SP | `falta-projeto` |
| 34,1 | SP-225 / km ~96,7 | Viaduto sobre a Ferrovia Paulista (Rumo) | Itirapina | 274,1 m* | Eixo SP | `falta-projeto` |
| 79,4 | SP-225 / km 142,0 | Ponte sobre o Rio Jacaré-Pepira | Brotas | 190,8 m | Eixo SP | `falta-projeto` |
| 118,2 | Contorno Jaú / km 180,5 | Ponte sobre o Rio Jaú (Trevo Ides B. Gatto) | Jaú | 119,4 m | Arteris ViaPaulista | `falta-projeto` |
| **137,6** | **SP-225 / km 199,8** | **Ponte Prefeito Michel Neme (Rio Tietê)** | **Jaú / Pederneiras** | **300,8 m (~526 m)** | **Eixo SP / Marinha-CFTP** | **`reconstituido`** |
| 172,3 | SPA 228/225 | Viaduto Av. Rodrigues Alves sobre a SP-300 | Bauru | 164,4 m | ViaRondon / Pref. Bauru | `falta-projeto` |
| *ADJ* | Ligação Urbana | Ponte Campos Salles ("Ponte dos Arcos", 1915) | Barra Bonita / Igaraçu | 149,6 m | Prefs. / CONDEPHAAT | `falta-projeto` |

*\*Em Itirapina (`sc-bauru-11`), uma pista OSM engloba 274,1 m sobre o vale/ferrovia e a pista paralela marca 52,4 m estritamente sobre os trilhos. O GeoJSON completo com as 39 OAEs e links diretos de Street View / Satélite 3D está em `data/rota_sc_bauru_bridges.geojson`.*

### Contexto de Risco e Controle Externo (Por Que Esse Inventário Importa)

- **TCU (2010–2026):** a cadeia de acórdãos (2864/2010, 725/2012, 1336/2013, 1185/2020 — quando houve apenas **38 inspeções rotineiras** no DNIT em 2017 — até **1791/2026** sobre a reconstrução emergencial de R$ 174,65 mi da **Ponte JK** na BR-226 e **2776/2026** barrando duplicidade na BR-153) prova que a opacidade cadastral precede as crises. Em 2025, a consulta pública do TCU recebeu **485 contribuições sobre 365 pontes**, e em 07/10/2026 TCU e Confea firmaram **Termo de Compromisso Cidadão** junto ao **Observatório Nacional de Infraestrutura**.
- **Causas de colapsos:** na literatura internacional (**Wardhana & Hadipriono, 2003**, quase **53%** cheia/*scour*; *J. Bridge Eng.* 2023, **~50%** hidráulico) e no Brasil (**André et al., CONEMI 2025**, n=40: **47,5%** clima extremo, **17,5%** excesso de carga, **10%** falta de manutenção), erosão hidráulica lidera — como nas cheias do RS 2024 (ERS-130 refeita **+5 m mais alta**; RSC-287 **+2 m mais alta**) —, mas deterioração oculta (**Curuçá/BR-319**, 52% corrosão), impacto fluvial (**Moju/PA**) e sobrecarga + falta de manutenção (**Ponte JK**) mostram que inspeção e dados abertos salvam vidas em múltiplas frentes.

---

## 5. Links do Ecossistema OpenBridges

- **Portal Interativo (Mapas DNIT + Rota SC→Bauru + PNCP + Academia + Colapsos + Negócio):** [`https://gustavopmenezes.github.io/openbridges/`](https://gustavopmenezes.github.io/openbridges/)
- **Repositório Principal OpenBridges (datasets JSON/GeoJSON, scripts Python, templates LAI e Dossiê completo):** [`https://github.com/gustavopmenezes/openbridges`](https://github.com/gustavopmenezes/openbridges)
- **Repositório Complementar da Disciplina SET 412 (EESC-USP):** [`https://github.com/gustavopmenezes/pontes-set412-apresentacao`](https://github.com/gustavopmenezes/pontes-set412-apresentacao)
