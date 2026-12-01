# OpenBridges — Frente 5 (Consolidado): Modelos de Negócio ("Talking Money"), Análise de Riscos e Arquitetura PostgreSQL/PostGIS Extensível

> **Projeto:** OpenBridges (Transparência, Inteligência e Engenharia de Obras de Arte Especiais)  
> **Data-base:** 01/12/2026  
> **Escopo:** Auditoria da rodada local `deepseek-r1:8b` (`research/05-deepseek-raw.md`), calibração realista de 4 modelos de negócio ancorados no mercado brasileiro verificado na Frente 2, matriz de 6 riscos críticos ("Advogado do Diabo") com mitigações jurídicas/operacionais concretas e DDL SQL PostgreSQL/PostGIS (`SRID 4674 — SIRGAS 2000`) normalizado e extensível para a transição **Pontes/OAE → Drenagem/OAC**.  
> **Artefato JSON acoplado ao portal web:** [`data/negocio_modelos.json`](../data/negocio_modelos.json)

---

## 0. Transparência Metodológica: Auditoria da Rodada Local (`05-deepseek-raw.md`)

Na Wave 1, foi executada uma rodada exploratória no modelo local `ollama/deepseek-r1:8b-0528-qwen3-q8_0`, cujo resultado bruto permanece preservado integralmente para rastreabilidade em [`research/05-deepseek-raw.md`](./05-deepseek-raw.md). A revisão técnico-editorial da Wave 2 identificou **três classes de falhas graves** que impedem o uso direto daquela saída e justificam esta reescrita completa:

| Classe de Falha | O que apareceu em `05-deepseek-raw.md` | Diagnóstico Técnico e Correção Aplicada Aqui |
| :--- | :--- | :--- |
| **1. Alucinações numéricas de *unit economics*** | CAC de **R$ 500 mil a R$ 1,5 milhão**; capital inicial de **R$ 1,5M a R$ 5M**; receitas em 24 meses de **R$ 50M a R$ 500M**; no Modelo C, CAC (R$ 1,0M) maior que o próprio LTV (R$ 600k). | Completamente desconectado da realidade de startups/consultorias de engenharia no Brasil. Faturar R$ 500M em 24 meses equivaleria a capturar ~6% a 17% do mercado inteiro de obras de pontes do país (R$ 3–8 bi/ano) apenas com software/consultoria recém-criada. Todos os 4 modelos foram recalibrados para faixas **bootstrap/enxutas** com premissas matemáticas auditáveis (ticket, margem, CAC, LTV, payback e projeção de 24 meses). |
| **2. Erros terminológicos e jurídicos** | Definiu ART como *"Atestado de Regularidade Técnica"*; recomendou *"seguro DPVAT"* contra risco profissional; traduziu ICP como *"Indústria Competitiva Primária"*. | **Correto:** **ART** é **Anotação de Responsabilidade Técnica** (Lei nº 6.496/1977; Resolução Confea nº 1.137/2023); a cobertura contra falhas de cálculo/inspeção é o **Seguro de Responsabilidade Civil Profissional (E&O — Erros e Omissões)**, jamais DPVAT (seguro de acidentes de trânsito); **ICP** significa *Ideal Customer Profile* (Perfil de Cliente Ideal). |
| **3. Bugs estruturais de DDL PostgreSQL/PostGIS** | Utilizou `INHERITS (infrastructure_assets)` em `oae_bridge_specs`, `oae_inspections_nbr9452` e `oac_drainage_specs`, mantendo `REFERENCES infrastructure_assets` em `pncp_contracts` e `lai_requests`. Além disso, `oae_inspections_nbr9452` herdou de ativo com `asset_id PRIMARY KEY` e omitiu `reconstitution_studies`. | **Bug crítico no PostgreSQL:** chaves estrangeiras (`FOREIGN KEY`) **não atravessam herança de tabelas (`INHERITS`)** — qualquer registro inserido numa tabela filha herdada falha na validação de FK quando referenciado por `pncp_contracts` ou `lai_requests`. Além disso, inspeções têm relação **`N:1`** com um ativo (uma ponte sofre dezenas de inspeções ao longo da vida útil), não herança `1:1`. A DDL foi integralmente reescrita em modelagem relacional normalizada (`1:1` para especificações por tipo e `1:N` para inspeções, contratos, pedidos LAI e estudos de reconstituição), em **SIRGAS 2000 (`SRID 4674`)**, com índices `GIST` e B-tree. |

---

## 1. Realidade de Mercado que Ancora os Números (Frentes 1 e 2)

Qualquer plano de negócios em infraestrutura de pontes no Brasil precisa respeitar as ordens de grandeza verificadas nas Frentes 1 e 2:

- **Banda anual estimada de OAE rodoviária (ano normal):** **R$ 3 a 8 bilhões/ano** (obras novas, alargamentos, reforços e manutenção relevante, cobrindo fatia de 8%–15% dos potes federal, de concessões e estadual), com um extra excepcional de igual ordem em 2024–2026 pela reconstrução pós-enchentes no Rio Grande do Sul.
- **Estoque e concentração de demanda recorrente:**
  - **DNIT:** 8.373 feições no GeoServer `vgeo:vw_oae` / 6.833 OAEs cadastradas no SGE (Relatório de Gestão 2024: **178 críticas** e **758 ruins**) / ~6.000 OAEs sob administração direta não concedida, atendidas por contratos regionais do PROARTE tipicamente entre **R$ 3 milhões e R$ 9 milhões** para lotes de 35 a 63 estruturas (e reabilitações pontuais de R$ 4 milhões a R$ 125 milhões observadas no PNCP).
  - **Concessionárias rodoviárias:** 31 contratos federais ativos na ANTT (15.818 km; CAPEX executado de R$ 7,51 bi em 2025; previsão de ~R$ 100 bi em rodovias+ferrovias nos 4 anos seguintes), somados às malhas estaduais paulistas (ARTESP: Eixo SP, Arteris ViaPaulista, EcoRodovias, Motiva/ex-CCR, Entrevias, CART, ViaRondon) e aos novos lotes da EPR (incluindo Régis Bittencourt, R$ 7,2 bi). São o **comprador B2B recorrente mais saudável**, com obrigações contratuais periódicas de inspeção (NBR 9452) e fluxo de caixa tarifário.
  - **Municípios e Estados (cauda longa):** só a cidade de São Paulo tem **6.548 OAEs** mapeadas no GeoSampa; no RS, **274 municípios** tiveram 730 pontes em planos aprovados pelo MIDR (e 836 obras de recuperação acompanhadas pela SERS até jul/2026). No PNCP, **1.258 de 2.011 registros relevantes (62,6%)** são municipais — alta fragmentação, tíquete unitário menor e carência aguda de engenharia estrutural própria.
  - **Ecossistema B2B endereçável:** 59 organizações mapeadas na Frente 2 (18 construtoras, 17 projetistas, 16 especialistas de protensão/aço/pré-moldado e 8 grupos de concessão), mais centenas de construtoras regionais vencedoras de lotes OAE no PNCP (como Arteleste, ABTEC, Latec, Elsali, Modera, CBV, Olipol).

---

## 2. Os 4 Modelos de Negócio OpenBridges ("Talking Money")

### 2.1 Tabela Comparativa Calibrada de *Unit Economics*

| Dimensão | Modelo A · SaaS Inteligência OAE | Modelo B · Inspeção & As-Built Tech-Enabled | Modelo C · Escritório Boutique Paramétrico | Modelo D · Plataforma Open-Core + API/Leads |
| :--- | :--- | :--- | :--- | :--- |
| **Proposta Central** | Inteligência comercial e técnica (PNCP + VGeo/SGE + ObrasGov + alertas + CRM de OAEs) | Inspeção NBR 9452 + drone RTK + fotogrametria + reconstituição geométrica/preliminar | Projetos executivos paramétricos de pontes rurais/municipais (vão curto/médio) e galerias/drenagem (OAC) | Núcleo aberto (CC-BY/MIT) como motor de autoridade + API/exportações corporativas + leads B2B |
| **ICP Principal** | Projetistas, construtoras médias (PROARTE/DER), fornecedores de protensão/apoios e concessionárias | Concessionárias (EPR, Motiva, EcoRodovias, Eixo SP), consórcios intermunicipais, projetistas (campo) | Prefeituras/consórcios (MIDR/reconstrução), construtoras médias (contratação integrada) e loteadores | Seguradoras, fundos de infra, construtechs, mídia/pesquisa + funil inbound para Modelos B e C |
| **Precificação** | R$ 900–R$ 3.500/mês (**médio R$ 1.800/mês**) | R$ 18.000–R$ 65.000/OAE ou lote de 5–10 OAEs (**médio R$ 32.000**) | R$ 45.000–R$ 140.000/projeto (**médio R$ 75.000**) | Gratuito (núcleo) + API/alertas R$ 600–R$ 2.500/mês (**médio R$ 1.000/mês**) |
| **Ciclo de Venda** | 1–3 meses | 2–5 meses (B2B) / 4–8 meses (B2G) | 3–6 meses | 0,5–2 meses (*Product-Led Growth* / inbound) |
| **Margem Bruta** | **~82%** | **~62%** | **~58%** | **~88%** |
| **CAC Estimado** | **R$ 4.500** | **R$ 8.500** | **R$ 12.000** | **R$ 1.200** (orgânico/SEO/comunidade) |
| **LTV Estimado** | **R$ 43.200** (24 meses) | **R$ 128.000** (4 lotes/ciclos) | **R$ 190.000** (~2,5 projetos/cliente) | **R$ 24.000** (24 meses na camada paga) |
| **Relação LTV / CAC** | **9,6×** (7,9× na margem bruta) | **15,1×** (9,3× na margem bruta) | **15,8×** (9,2× na margem bruta) | **20,0×** (17,6× na margem bruta) |
| **Payback do CAC** | **~3 meses** | **~3–4 meses** | **~4–6 meses** | **~2 meses** (1,4 mês em margem bruta) |
| **Capital Inicial (Bootstrap)** | **R$ 35.000** | **R$ 65.000** | **R$ 50.000** | **R$ 15.000** |
| **Receita Ano 1 (Conservador)** | **R$ 180.000** | **R$ 256.000** | **R$ 300.000** | **R$ 72.000** (+ leads para B/C) |
| **Receita Ano 2 (Conservador)** | **R$ 480.000** | **R$ 576.000** | **R$ 675.000** | **R$ 216.000** (+ leads para B/C) |
| **Receita Ano 2 (Agressivo)** | **R$ 1.200.000** | **R$ 1.280.000** | **R$ 1.500.000** | **R$ 600.000** (+ leads para B/C) |

---

### 2.2 Detalhamento e Premissas Explícitas por Modelo

#### Modelo A — SaaS Inteligência OAE (PNCP + VGeo/SGE + CRM)
- **Dor resolvida:** Projetistas, construtoras médias (foco em PROARTE/DERs) e fornecedores especializados (protensão, aparelhos de apoio, juntas, pré-moldados) perdem horas semanais monitorando manualmente portais dispersos (PNCP, DOU, DERs, ObrasGov, VGeo) e chegam tarde a editais ou sem histórico de aditivos, concorrentes e descontos praticados.
- **Estrutura de planos:** *Starter* (R$ 900/mês — alertas PNCP filtrados por UF/categoria + mapa VGeo), *Pro* (R$ 1.800/mês — histórico de vencedores, descontos, aditivos, vínculo OAE↔contrato e CRM de obras) e *Enterprise* (R$ 3.500/mês — múltiplos usuários, dossiês LAI sob demanda, módulo OAC/Drenagem e integração ERP/BI).
- **Premissas matemáticas:**
  - *CAC (R$ 4.500):* prospecção *outbound* técnica direcionada aos ~300–500 decisores do ecossistema (CBPE, ABPE, ABECE, LinkedIn, demos com dados reais de editais da UF do prospect) + conteúdo técnico.
  - *LTV (R$ 43.200):* ticket médio R$ 1.800/mês × 24 meses de vida média (*churn* mensal ~4,1%, compatível com SaaS B2B vertical de nicho no Brasil).
  - *Payback (~3 meses):* $\text{R\$ } 4.500 \div (\text{R\$ } 1.800 \times 0{,}82) \approx 3{,}05\text{ meses}$.
  - *Capital inicial (R$ 35.000):* infra cloud/PostGIS (12 meses), desenvolvimento do MVP, domínio/identidade, abertura PJ/contabilidade e verba de feiras/prospecção (ex.: estande ou presença ativa no CBPE).
  - *Projeção 24 meses:*
    - **Ano 1 conservador (R$ 180k):** rampa de 2 clientes no mês 3 até 15 clientes no mês 12 (média anual ~8,3 clientes × R$ 1.800 × 12).
    - **Ano 2 conservador (R$ 480k):** expansão orgânica para 30 contas no mês 24 (média ~22,2 contas × R$ 1.800 × 12).
    - **Ano 2 agressivo (R$ 1,20M):** lançamento do módulo **Drenagem/OAC + Saneamento**, ampliando o universo endereçável para ~55 contas médias no Ano 2 (fechando o mês 24 com ~75 contas e MRR ~R$ 135k).

#### Modelo B — Serviço Tech-Enabled de Inspeção & Reconstituição As-Built (Drone + Fotogrametria + NBR 9452)
- **Dor resolvida:** Concessionárias têm metas contratuais rígidas de inspeção rotineira (bienal) e especial (quinquenal) perante ARTESP/ANTT; prefeituras e consórcios não sabem sequer o vão, a largura ou o estado estrutural das suas pontes para pleitear recursos federais (MIDR/Defesa Civil) ou licitar reforços. O levantamento topográfico/visual tradicional com caminhão *under-bridge* é caro e trava o tráfego.
- **Escopo do entregável:** Voo automatizado com drone RTK + fotogrametria 3D (modelo texturizado + ortomosaico de faces/pilares/tabuleiro) + ficha cadastral e de inspeção estruturada no padrão **ABNT NBR 9452:2023 / DNIT 010/2024-PRO** + memorial de reconstituição geométrica (*as-built* preliminar) entregue em plataforma web georreferenciada + ART específica do escopo contratado.
- **Premissas matemáticas:**
  - *Precificação:* R$ 18.000 (lote enxuto de 5 pontilhões/pontes rurais ou 1 OAE simples) a R$ 65.000 (OAE complexa sobre curso d'água com inspeção especial ou lote de 10 OAEs de concessão/município); **ticket médio R$ 32.000**.
  - *Margem bruta (~62%):* custos diretos (~R$ 12.160 por lote médio) cobrem logística de campo, diárias, processamento em nuvem/estação, horas técnicas de inspetor sênior, ART e parcela do Seguro E&O.
  - *CAC (R$ 8.500):* venda consultiva B2B/B2G com demonstração piloto de 1 ponte do cliente.
  - *LTV (R$ 128.000):* média de 4 lotes/renovações por cliente ao longo de 36–48 meses (inspeções bienais obrigatórias + lotes adicionais na mesma malha).
  - *Payback (~3–4 meses):* a margem bruta de um único contrato médio (R$ 19.840) já cobre 2,3× o CAC; considerando o ciclo de venda e recebimento de 30–60 dias, o caixa retorna em 3 a 4 meses.
  - *Capital inicial (R$ 65.000):* drone profissional com RTK (~R$ 28k), estação de trabalho GPU para fotogrametria (~R$ 12k), licenças de fotogrametria/CAD/BIM (~R$ 10k), certificações ANAC/DECEA + EPIs + Seguro E&O inicial (~R$ 15k).
  - *Projeção 24 meses:*
    - **Ano 1 conservador (R$ 256k):** 8 lotes/contratos no ano (média de 0,67/mês — perfeitamente executável por 2 engenheiros fundadores).
    - **Ano 2 conservador (R$ 576k):** 18 lotes no ano (1,5/mês, incorporando 1 técnico de campo/piloto).
    - **Ano 2 agressivo (R$ 1,28M):** 40 lotes/ano (2 equipes de campo + subcontratação para grandes projetistas/supervisoras e pacotes estaduais/concessionárias).

#### Modelo C — Escritório Boutique Paramétrico (Pontes Rurais/Municipais + Drenagem/OAC)
- **Dor resolvida:** Centenas de municípios e construtoras médias precisam projetar rapidamente travessias de vão curto e médio (10 m a 35 m em concreto armado/pré-moldado, vigas mistas ou madeira protendida) e **Obras de Arte Correntes (OAC)** — galerias celulares BSCC, bueiros tubulares e bacias de detenção — com planilhas SICRO/SINAPI impecáveis para captação no MIDR/Novo PAC ou para execuções de contratação integrada (Lei 14.133). Escritórios tradicionais têm custo fixo alto e rejeitam projetos abaixo de R$ 200k.
- **Diferencial tecnológico:** Templates paramétricos (Python/Grasshopper/BIM + planilhas verificadas NBR 7187/7188/6118/16694/7190 + pré-dimensionamento hidrológico/hidráulico com folga de cheia) reduzem em 40%–60% o tempo de detalhamento repetitivo sem sacrificar o rigor do cálculo.
- **Premissas matemáticas:**
  - *Precificação:* R$ 45.000 (galeria celular BSCC ou ponte rural padronizada de 12–18 m) a R$ 140.000 (ponte municipal de 25–40 m ou pacote de drenagem + travessias); **ticket médio R$ 75.000**.
  - *Margem bruta (~58%):* custos diretos (~R$ 31.500/projeto) de engenharia sênior/plena, detalhamento BIM, revisão independente (verificação cruzada), ART e seguro E&O. (Sondagem e topografia entram como item reembolsável ou contratado diretamente pelo cliente).
  - *CAC (R$ 12.000):* relacionamento técnico, participação em licitações/concursos e parceria com construtoras médias e pré-fabricadoras (ex.: Leonardi, Cassol, Protendit).
  - *LTV (R$ 190.000):* ~2,5 projetos por cliente recorrente (construtoras em lotes regionais, consórcios intermunicipais ou concessionárias em reforços/OACs).
  - *Payback (~4–6 meses):* ciclo comercial + marco inicial de faturamento (30% na entrega do anteprojeto/concepção já supera o CAC).
  - *Capital inicial (R$ 50.000):* softwares estruturais/FEM/BIM (~R$ 22k), registro PJ no CREA + Seguro E&O (~R$ 12k), biblioteca paramétrica e capital de giro (~R$ 16k).
  - *Projeção 24 meses:*
    - **Ano 1 conservador (R$ 300k):** 4 projetos (1 por trimestre).
    - **Ano 2 conservador (R$ 675k):** 9 projetos (mix de pontes municipais + drenagem/OAC).
    - **Ano 2 agressivo (R$ 1,50M):** 20 projetos/ano com equipe enxuta de 4–5 engenheiros e parcerias recorrentes com construtoras de lotes estaduais/PROARTE.

#### Modelo D — Plataforma Open-Core OpenBridges (Motor de Autoridade + API/Dados + Leads B2B)
- **Dor resolvida:** Dados de infraestrutura brasileira são fragmentados, com encoding quebrado (`PontilhÃ£o` no VGeo), sem vínculo entre ativos físicos e contratos do PNCP, e inacessíveis via API padronizada. Ao mesmo tempo, um escritório novo ou construtech sofre com custo altíssimo para conquistar confiança de diretores de engenharia (CAC elevado).
- **Mecânica Open-Core:**
  - **Camada Aberta (gratuita, CC-BY 4.0 / MIT):** mapa nacional `vgeo:vw_oae`, datasets consolidados, templates LAI, estudos educacionais de reconstituição (como a rota São Carlos–Bauru). Gera **autoridade técnica imediata**, citações na imprensa/universidades/TCU/CREA e tráfego orgânico qualificado.
  - **Camada Corporativa Paga (R$ 600–R$ 2.500/mês; ticket médio R$ 1.000/mês):** API REST/GeoJSON limpa e versionada com SLA, cruzamento automatizado `OAE ↔ PNCP ↔ ObrasGov ↔ Risco Climático/Hidrológico`, webhooks de novos editais/aditivos e relatórios trimestrais para seguradoras, fundos de infraestrutura e *traders* de logística.
  - **Efeito Volante (Leads B2B):** Cada visitante de concessionária, prefeitura ou projetista que baixa um template LAI ou consulta a ponte da sua rodovia entra no funil orgânico dos **Modelos A, B e C** com CAC próximo de zero.
- **Premissas matemáticas:**
  - *Margem bruta (~88%):* custo marginal mínimo (CDN estático + servidor de API + rotinas ETL automatizadas).
  - *CAC (R$ 1.200):* essencialmente produção de relatórios públicos, SEO técnico e presença comunitária (GitHub, LinkedIn, ABPE/CBPE).
  - *LTV (R$ 24.000):* R$ 1.000/mês × 24 meses na camada API/dados (sem contabilizar o LTV incremental dos leads convertidos em B e C).
  - *Payback (~2 meses):* $\text{R\$ } 1.200 \div (\text{R\$ } 1.000 \times 0{,}88) \approx 1{,}36\text{ mês}$.
  - *Capital inicial (R$ 15.000):* domínio, cloud leve, automações ETL e comunicação científica.
  - *Projeção 24 meses:* Ano 1 conservador **R$ 72k** (~6 assinantes médios); Ano 2 conservador **R$ 216k** (~18 assinantes); Ano 2 agressivo **R$ 600k** (~50 assinantes + contratos de dados para seguradoras/fundos).

### 2.3 Sequenciamento Estratégico Recomendado ("Pontes Hoje → Drenagem/OAC Amanhã")

Em vez de escolher apenas um modelo isoladamente ou buscar capital de risco precoce, a arquitetura de negócio mais resiliente combina os quatro em **três fases progressivas**:
1. **Meses 1–6 (Tração e Caixa):** Lançar **Modelo D (Open-Core)** para gerar autoridade nacional sem queimar caixa, convertendo imediatamente os primeiros contratos de **Modelo B (Inspeção/Drone em concessionárias e projetistas)** para financiar o desenvolvimento sem diluição societária.
2. **Meses 7–15 (Recorrência):** Empacotar a inteligência acumulada de PNCP + VGeo + LAI no **Modelo A (SaaS Inteligência OAE)** para projetistas e construtoras médias, enquanto **Modelo C** captura projetos paramétricos de vãos curtos/médios e reconstrução municipal.
3. **Meses 16–24 (Expansão Horizontal de Mercado):** Ativar o discriminador `asset_type = 'oac_drainage'` na mesma base PostGIS para expandir o SaaS, a inspeção e o projeto paramétrico para **Drenagem Urbana, Galerias Celulares e Saneamento** — mercado menos cíclico que rodovias puras (como demonstrou a Frente 2) e diretamente impulsionado por eventos climáticos extremos.

---

## 3. Top 6 Riscos "Advogado do Diabo" & Mitigações Concretas

| # | Risco | Severidade | Diagnóstico Realista ("Advogado do Diabo") | Mitigação Concreta e Acionável |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Burocracia e atrasos em licitações B2G** | **Alta** | Licitar diretamente com órgãos públicos sob a **Lei nº 14.133/2021** envolve editais demorados, impugnações, exigência de **CAT/CAO** (Acervo Técnico-Profissional e Operacional) que uma empresa jovem ainda não possui, e ciclos de 6 a 12 meses até a ordem de serviço. | **Começar por B2B (concessionárias privadas, projetistas e construtoras médias)** que contratam por critério técnico/prazo em 30–90 dias; no B2G, atuar inicialmente via **subcontratação técnica autorizada**, **dispensa de licitação por valor/emergência** (art. 75), **consórcios intermunicipais** e adesão/estruturação de **Atas de Registro de Preço (ARP)** após formar acervo CAT. |
| **2** | **Inadimplência e risco político municipal** | **Alta** | Prefeituras sofrem com contingenciamento orçamentário, trocas de gestão eleitoral e atrasos de pagamento de 90–180 dias, capazes de quebrar o fluxo de caixa de uma operação bootstrap. | Exigir **nota de empenho prévio** antes de mobilizar equipe de campo; estruturar **faturamento por marcos entregáveis** (ex.: 30% levantamento/campo, 40% relatório/anteprojeto, 30% entrega final); priorizar contratos municipais com **recursos carimbados** (transferências MIDR, Defesa Civil Nacional, emendas vinculadas, BID/CAF/BNDES) e manter **≥60% da receita em clientes privados** (concessionárias e fundos de infraestrutura). |
| **3** | **Oligopólio de grandes projetistas e fornecedores** | **Alta** | O topo de pontes complexas no Brasil é um oligopólio de reputação (Figueiredo Ferraz, EGT, Kurkdjian & Fruchtengarten, Engecorps/TYPSA, Concremat, Freyssinet, VSL). Tentar disputar uma ponte estaiada de R$ 200M no Ano 1 é suicídio comercial. | **Não concorrer frontalmente no topo:** atacar a **cauda longa negligenciada** (pontes municipais/rurais de 10–40 m, inspeções de lotes regionais e drenagem/OAC) e **posicionar-se como fornecedor/parceiro das grandes** — vendendo dados/alertas do SaaS (Modelo A) e levantamentos de campo com drone RTK/fotogrametria (Modelo B) como braço subcontratado ágil. |
| **4** | **Responsabilidade Civil, ART (Lei 6.496/1977) e CREA em estudos reconstituídos** | **Alta** | Na engenharia de pontes, erro técnico ou ambiguidade de escopo pode virar ação civil, processo ético no CREA e inquérito penal (como nos precedentes da Ciclovia Tim Maia e Ponte JK). Confundir uma reconstituição geométrica/preliminar com um laudo de capacidade portante ou projeto executivo cria exposição existencial. | **Delimitação contratual e técnica hermética:** separar expressamente (i) *levantamento geométrico / inspeção visual preliminar NBR 9452* ou *reconstituição educacional/indicativa* (que declara limitações e **não substitui projeto executivo nem atesta capacidade residual sem ensaios**) de (ii) *projeto executivo de reforço/reabilitação*, condicionado obrigatoriamente a **ensaios não destrutivos e destrutivos** (pacometria, esclerometria, extração de testemunhos, potencial de corrosão, batimetria e sondagens). Recolher **ART (Anotação de Responsabilidade Técnica — Lei 6.496/1977 / Res. Confea 1.137/2023)** com descrição fiel do escopo, manter **revisão técnica independente** e contratar **Seguro de Responsabilidade Civil Profissional (E&O — Erros e Omissões)** compatível com o limite contratual. |
| **5** | **Instabilidade e quebra de APIs e portais públicos** | **Média** | A própria Frente 1 comprovou fragilidades reais: `vgeo:vw_oae` entrega dupla codificação UTF-8 (`PontilhÃ£o`), endpoints do PNCP retornam HTTP 403/301 inesperados, o site do SET/EESC respondeu HTTP 401 e links do SEI exigem login. Uma mudança silenciosa de API pode derrubar o produto SaaS. | Arquitetura de ingestão **resiliente e desacoplada**: cache local imutável de dados brutos (*raw snapshots* datados com hash SHA-256), pipeline ETL **idempotente** com *retry/exponential backoff*, testes automatizados de contrato de schema (alertando imediatamente quando campos ou status HTTP mudam) e redundância de fontes (WFS DNIT + CKAN + PNCP + ObrasGov + respostas LAI indexadas). |
| **6** | **Comoditização por IA genérica** | **Média** | LLMs e agentes genéricos tornam trivial criar *scrapers* simples do PNCP ou textos genéricos de memorial descritivo, erodindo rapidamente diferenciais puramente de software superficial. | Construir um **fosso defensável fora do alcance de prompts genéricos**: (i) **base histórica curada e reconciliada** (vínculo real `OAE ↔ SNV ↔ PNCP ↔ ObrasGov ↔ Aditivos`, inexistente em fonte oficial); (ii) **acervo proprietário de respostas LAI protocoladas**, projetos históricos e nuvens de pontos 3D de campo; (iii) **acervo técnico formal (CAT/CAO no CREA)** e responsabilidade técnica assinada; e (iv) **comunidade e confiança institucional** junto a egressos SET/POLI, ABPE, ABECE e equipes de concessionárias. |

---

## 4. Arquitetura de Dados PostgreSQL / PostGIS (`SRID 4674` — SIRGAS 2000)

### 4.1 Princípios de Modelagem (Correção Integral da DDL Bruta)

1. **Zero `INHERITS`:** O padrão **Class Table Inheritance via Chaves Estrangeiras `1:1`** garante integridade referencial total no PostgreSQL. A tabela raiz `infrastructure_assets` concentra identidade, jurisdição, rodovia/km e geometria oficial em **SIRGAS 2000 (`EPSG:4674`)** — o mesmo datum geodésico oficial adotado pelo IBGE e pelo GeoServer do DNIT (`vgeo:vw_oae`).
2. **Extensibilidade nativa Pontes (`oae_bridge`) → Drenagem (`oac_drainage`):** Adicionar drenagem urbana/rodoviária exige apenas popular `oac_drainage_specs` com `asset_type = 'oac_drainage'`, **reutilizando integralmente** `infrastructure_assets`, `pncp_contracts`, `lai_requests` e toda a camada de mapas, alertas e CRM sem duplicar tabelas nem quebrar consultas existentes.
3. **Relacionamentos `1:N` corretos:** `oae_inspections_nbr9452`, `pncp_contracts`, `lai_requests` e `reconstitution_studies` possuem chaves primárias próprias (`UUID`), permitindo série histórica completa de inspeções bienais/quinquenais, múltiplos contratos/aditivos por estrutura, múltiplos protocolos LAI e revisões de estudos técnicos.
4. **Integridade semântica de subtipo:** Uma chave única composta `(asset_id, asset_type)` na tabela raiz — ou validação via *trigger* leve — impede que um ativo de drenagem receba ficha em `oae_bridge_specs` ou vice-versa. Abaixo aplicamos **triggers leves de integridade de subtipo e `updated_at`**, preservando exatamente a assinatura de PK limpa (`asset_id UUID PRIMARY KEY REFERENCES infrastructure_assets(asset_id) ON DELETE CASCADE`) nas tabelas de especificação.

### 4.2 DDL SQL Completa e 100% Válida (PostgreSQL 14+ / PostGIS 3+)

```sql
-- =============================================================================
-- OpenBridges — Schema Relacional & Geoespacial Unificado (OAE + OAC/Drenagem)
-- SGBD alvo : PostgreSQL 14+ com PostGIS 3+
-- Datum/SRID: EPSG:4674 (SIRGAS 2000 — Sistema de Referência Geocêntrico oficial)
-- Padrão    : Normalizado 1:1 / 1:N (SEM herança INHERITS)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto; -- fornece gen_random_uuid()

-- -----------------------------------------------------------------------------
-- 1. Tabela Raiz Geoespacial: Ativos de Infraestrutura (Pontes/OAE + Drenagem/OAC)
-- -----------------------------------------------------------------------------
CREATE TABLE infrastructure_assets (
    asset_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_type       TEXT NOT NULL CHECK (asset_type IN ('oae_bridge', 'oac_drainage')),
    codigo_oficial   TEXT,                  -- ex.: Codigo_OAE do DNIT (OAE317ACS099433W674902) ou código DER/municipal
    nome             TEXT NOT NULL,
    orgao_gestor     TEXT NOT NULL,         -- ex.: DNIT, DER-SP, Eixo SP, Pref. Municipal
    uf               CHAR(2) NOT NULL CHECK (uf ~ '^[A-Z]{2}$'),
    municipio        TEXT,
    rodovia          TEXT,                  -- ex.: BR-116, SP-225, Via Urbana
    km_rodovia       NUMERIC(8, 3),         -- km oficial SNV / DER
    geom             GEOMETRY(Geometry, 4674) NOT NULL, -- Point, MultiPoint, LineString ou Polygon em SIRGAS 2000
    confianca_dados  TEXT NOT NULL DEFAULT 'estimado_satelite_osm'
                     CHECK (confianca_dados IN ('verificado_oficial', 'verificado_campo', 'estimado_satelite_osm', 'reconstituido_preliminar')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_infrastructure_assets_codigo_orgao UNIQUE (orgao_gestor, codigo_oficial)
);

-- -----------------------------------------------------------------------------
-- 2. Especificações Técnicas 1:1 — Obras de Arte Especiais (Pontes / Viadutos)
-- -----------------------------------------------------------------------------
CREATE TABLE oae_bridge_specs (
    asset_id            UUID PRIMARY KEY
                        REFERENCES infrastructure_assets(asset_id) ON DELETE CASCADE,
    codigo_sgo          TEXT,               -- Código SGO/SGE do DNIT (preenchido em ~60% do vw_oae)
    tipo_oae            TEXT NOT NULL,      -- Ponte, Viaduto, Pontilhão, Passarela, Ponte de Madeira, Túnel etc.
    extensao_m          NUMERIC(9, 2) CHECK (extensao_m IS NULL OR extensao_m > 0),
    largura_m           NUMERIC(6, 2) CHECK (largura_m IS NULL OR largura_m > 0),
    faixas              SMALLINT CHECK (faixas IS NULL OR faixas >= 0),
    vao_max_m           NUMERIC(8, 2) CHECK (vao_max_m IS NULL OR vao_max_m > 0),
    sistema_estrutural  TEXT,               -- ex.: vigas pré-moldadas CP, caixão balanços sucessivos, mista aço-concreto, madeira protendida
    classe_carga        TEXT,               -- ex.: TB-45 (NBR 7188:2024), TB-36 (1984), TB-24, Ferroviário
    ano_construcao      SMALLINT CHECK (ano_construcao IS NULL OR ano_construcao BETWEEN 1850 AND 2100),
    status_projeto      TEXT NOT NULL DEFAULT 'falta-projeto'
                        CHECK (status_projeto IN ('projeto-oficial', 'reconstituido', 'em-lai', 'falta-projeto'))
);

-- -----------------------------------------------------------------------------
-- 3. Especificações Técnicas 1:1 — Obras de Arte Correntes & Drenagem (OAC)
-- -----------------------------------------------------------------------------
CREATE TABLE oac_drainage_specs (
    asset_id              UUID PRIMARY KEY
                          REFERENCES infrastructure_assets(asset_id) ON DELETE CASCADE,
    subtipo_oac           TEXT NOT NULL
                          CHECK (subtipo_oac IN ('bueiro_tubular', 'galeria_celular', 'bacia_detencao', 'canal', 'sarjeta_vala')),
    secao_dimensoes_m     TEXT,             -- ex.: 'BSTC D=1.20m', 'BSCC 3.00x2.50m (duplo)', 'V=45000m3'
    vazao_projeto_m3s     NUMERIC(10, 3) CHECK (vazao_projeto_m3s IS NULL OR vazao_projeto_m3s >= 0),
    periodo_retorno_anos  SMALLINT CHECK (periodo_retorno_anos IS NULL OR periodo_retorno_anos > 0),
    area_bacia_km2        NUMERIC(12, 4) CHECK (area_bacia_km2 IS NULL OR area_bacia_km2 >= 0),
    coef_runoff           NUMERIC(4, 3) CHECK (coef_runoff IS NULL OR (coef_runoff > 0 AND coef_runoff <= 1))
);

-- -----------------------------------------------------------------------------
-- 4. Série Histórica 1:N — Inspeções Técnicas (ABNT NBR 9452 / DNIT 010/2024-PRO)
-- -----------------------------------------------------------------------------
CREATE TABLE oae_inspections_nbr9452 (
    inspection_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id        UUID NOT NULL
                    REFERENCES infrastructure_assets(asset_id) ON DELETE CASCADE,
    data_inspecao   DATE NOT NULL,
    tipo_inspecao   TEXT NOT NULL
                    CHECK (tipo_inspecao IN ('cadastral', 'rotineira', 'especial', 'extraordinaria', 'intermediaria')),
    nota_tecnica    SMALLINT NOT NULL CHECK (nota_tecnica BETWEEN 1 AND 5), -- 1=Crítica .. 5=Excelente
    patologias      JSONB NOT NULL DEFAULT '[]'::jsonb, -- ex.: [{"elemento":"pilar","dano":"corrosao_armadura","severidade":"alta"}]
    observacoes     TEXT,
    art_numero      TEXT,                   -- Número da ART (Lei 6.496/1977) sem expor dados pessoais sensíveis (LGPD)
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. Contratos e Licitações Públicas (PNCP) — Vínculo N:1 opcional com Ativo
-- -----------------------------------------------------------------------------
CREATE TABLE pncp_contracts (
    contract_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id              UUID REFERENCES infrastructure_assets(asset_id) ON DELETE SET NULL,
    numero_controle_pncp  TEXT NOT NULL UNIQUE, -- ex.: 04892707002235-1-000059/2026
    tipo_registro         TEXT NOT NULL CHECK (tipo_registro IN ('edital', 'contrato')),
    orgao_nome            TEXT NOT NULL,
    fornecedor_nome       TEXT,
    fornecedor_cnpj       CHAR(14) CHECK (fornecedor_cnpj IS NULL OR fornecedor_cnpj ~ '^[0-9]{14}$'),
    valor_inicial_brl     NUMERIC(16, 2) CHECK (valor_inicial_brl IS NULL OR valor_inicial_brl >= 0),
    valor_acumulado_brl   NUMERIC(16, 2) CHECK (valor_acumulado_brl IS NULL OR valor_acumulado_brl >= 0),
    qtd_aditivos          INTEGER NOT NULL DEFAULT 0 CHECK (qtd_aditivos >= 0),
    data_publicacao       DATE NOT NULL,
    data_vigencia_fim     DATE,
    link_pncp             TEXT,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. Rastreamento de Pedidos LAI (Fala.BR / Fala.SP / e-SIC) — Vínculo N:1
-- -----------------------------------------------------------------------------
CREATE TABLE lai_requests (
    request_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id           UUID REFERENCES infrastructure_assets(asset_id) ON DELETE SET NULL,
    portal_destino     TEXT NOT NULL,       -- ex.: Fala.BR (DNIT), Fala.BR (ANTT), Fala.SP (DER-SP/ARTESP), e-SIC Municipal
    protocolo          TEXT NOT NULL,       -- NUP / protocolo oficial
    data_protocolo     DATE NOT NULL,
    prazo_legal_fim    DATE NOT NULL,       -- data_protocolo + 20 dias (ou +30 com prorrogação justificada)
    status             TEXT NOT NULL DEFAULT 'protocolado'
                       CHECK (status IN ('protocolado', 'prorrogado', 'atendido_total', 'atendido_parcial', 'negado', 'em_recurso', 'omissao')),
    instancia_recurso  SMALLINT NOT NULL DEFAULT 0 CHECK (instancia_recurso BETWEEN 0 AND 4), -- 0=inicial, 1..4=instâncias até CMRI/CEAI
    url_resposta       TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lai_portal_protocolo UNIQUE (portal_destino, protocolo),
    CONSTRAINT ck_lai_prazo_valido CHECK (prazo_legal_fim >= data_protocolo)
);

-- -----------------------------------------------------------------------------
-- 7. Estudos de Reconstituição Técnico-Estrutural e Risco Hidráulico — N:1
-- -----------------------------------------------------------------------------
CREATE TABLE reconstitution_studies (
    study_id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id               UUID NOT NULL
                           REFERENCES infrastructure_assets(asset_id) ON DELETE CASCADE,
    nivel_rigor            TEXT NOT NULL
                           CHECK (nivel_rigor IN ('educacional_preliminar', 'as_built_fotogrametrico', 'verificacao_com_ensaios', 'projeto_executivo_reforco')),
    trem_tipo_ref          TEXT NOT NULL,   -- ex.: TB-450 (NBR 7188:2024), TB-36 (NBR 7188:1984)
    momento_critico_knm    NUMERIC(12, 2) CHECK (momento_critico_knm IS NULL OR momento_critico_knm >= 0),
    armadura_ou_cabos_est  TEXT,            -- ex.: '~27 cabos de 12 cordoalhas CP-190 RB Ø15,2 mm (apoio)'
    nota_risco_hidraulico  SMALLINT CHECK (nota_risco_hidraulico IS NULL OR nota_risco_hidraulico BETWEEN 1 AND 5),
    art_numero             TEXT,            -- NULL para estudos puramente educacionais; obrigatória para serviços técnicos profissionais
    url_memorial           TEXT,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. Triggers de Integridade Temporal e Consistência de Subtipo (OAE vs OAC)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_infrastructure_assets_updated_at
BEFORE UPDATE ON infrastructure_assets
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE OR REPLACE FUNCTION fn_enforce_asset_subtype()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_type TEXT;
BEGIN
    SELECT asset_type INTO v_type
      FROM infrastructure_assets
     WHERE asset_id = NEW.asset_id;

    IF v_type IS DISTINCT FROM TG_ARGV[0] THEN
        RAISE EXCEPTION 'Incompatibilidade de subtipo: asset_id % possui asset_type=%, esperado %',
            NEW.asset_id, COALESCE(v_type, 'NULL'), TG_ARGV[0];
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_oae_bridge_specs_subtype
BEFORE INSERT OR UPDATE OF asset_id ON oae_bridge_specs
FOR EACH ROW EXECUTE FUNCTION fn_enforce_asset_subtype('oae_bridge');

CREATE TRIGGER trg_oac_drainage_specs_subtype
BEFORE INSERT OR UPDATE OF asset_id ON oac_drainage_specs
FOR EACH ROW EXECUTE FUNCTION fn_enforce_asset_subtype('oac_drainage');

-- -----------------------------------------------------------------------------
-- 9. Índices Geoespaciais (GIST) e Relacionais (B-tree / GIN)
-- -----------------------------------------------------------------------------
-- Espacial (obrigatório para bbox, buffers de rota e cruzamento com bacias/rodovias)
CREATE INDEX idx_assets_geom_gist              ON infrastructure_assets USING GIST (geom);

-- Filtros analíticos e buscas cadastrais
CREATE INDEX idx_assets_type_uf                ON infrastructure_assets (asset_type, uf);
CREATE INDEX idx_assets_rodovia_km             ON infrastructure_assets (rodovia, km_rodovia);
CREATE INDEX idx_assets_codigo_oficial         ON infrastructure_assets (codigo_oficial) WHERE codigo_oficial IS NOT NULL;
CREATE INDEX idx_oae_specs_codigo_sgo          ON oae_bridge_specs (codigo_sgo) WHERE codigo_sgo IS NOT NULL;
CREATE INDEX idx_oae_specs_status_projeto      ON oae_bridge_specs (status_projeto);
CREATE INDEX idx_oac_specs_subtipo             ON oac_drainage_specs (subtipo_oac);

-- Chaves estrangeiras 1:N e consultas temporais/operacionais
CREATE INDEX idx_inspections_asset_data        ON oae_inspections_nbr9452 (asset_id, data_inspecao DESC);
CREATE INDEX idx_inspections_nota_critica      ON oae_inspections_nbr9452 (nota_tecnica) WHERE nota_tecnica <= 2;
CREATE INDEX idx_inspections_patologias_gin    ON oae_inspections_nbr9452 USING GIN (patologias);

CREATE INDEX idx_pncp_asset_id                 ON pncp_contracts (asset_id) WHERE asset_id IS NOT NULL;
CREATE INDEX idx_pncp_data_pub                 ON pncp_contracts (data_publicacao DESC);
CREATE INDEX idx_pncp_fornecedor_cnpj          ON pncp_contracts (fornecedor_cnpj) WHERE fornecedor_cnpj IS NOT NULL;
CREATE INDEX idx_pncp_tipo_orgao               ON pncp_contracts (tipo_registro, orgao_nome);

CREATE INDEX idx_lai_asset_id                  ON lai_requests (asset_id) WHERE asset_id IS NOT NULL;
CREATE INDEX idx_lai_status_prazo              ON lai_requests (status, prazo_legal_fim);

CREATE INDEX idx_reconstitution_asset_id       ON reconstitution_studies (asset_id);

-- -----------------------------------------------------------------------------
-- 10. View Operacional de Priorização (Última Inspeção + Contratos + LAI)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_oae_priorizacao AS
SELECT
    a.asset_id,
    a.codigo_oficial,
    b.codigo_sgo,
    a.nome,
    a.orgao_gestor,
    a.uf,
    a.municipio,
    a.rodovia,
    a.km_rodovia,
    b.tipo_oae,
    b.extensao_m,
    b.vao_max_m,
    b.status_projeto,
    li.data_inspecao       AS ultima_inspecao,
    li.nota_tecnica        AS ultima_nota_nbr9452,
    COALESCE(pc.qtd_contratos, 0) AS qtd_contratos_pncp,
    COALESCE(pc.soma_contratos_brl, 0)::NUMERIC(16, 2) AS soma_contratos_brl,
    COALESCE(lr.qtd_lai, 0) AS qtd_pedidos_lai,
    a.geom
FROM infrastructure_assets a
JOIN oae_bridge_specs b
  ON b.asset_id = a.asset_id
LEFT JOIN LATERAL (
    SELECT i.data_inspecao, i.nota_tecnica
      FROM oae_inspections_nbr9452 i
     WHERE i.asset_id = a.asset_id
     ORDER BY i.data_inspecao DESC
     LIMIT 1
) li ON TRUE
LEFT JOIN LATERAL (
    SELECT COUNT(*)::INT AS qtd_contratos,
           SUM(COALESCE(c.valor_acumulado_brl, c.valor_inicial_brl, 0)) AS soma_contratos_brl
      FROM pncp_contracts c
     WHERE c.asset_id = a.asset_id
) pc ON TRUE
LEFT JOIN LATERAL (
    SELECT COUNT(*)::INT AS qtd_lai
      FROM lai_requests r
     WHERE r.asset_id = a.asset_id
) lr ON TRUE
WHERE a.asset_type = 'oae_bridge';
```

### 4.3 Por que essa Arquitetura Suporta a Evolução do Produto

- **Compatibilidade imediata com os dados já coletados na Wave 1:** Os 8.373 pontos de `data/dnit_vgeo_vw_oae.geojson` (já em `EPSG:4674`), as 39 OAEs da rota São Carlos–Bauru (`data/rota_sc_bauru_bridges.geojson`) e os 2.011 registros do PNCP (`data/licitacoes_oae_pncp.json`) entram diretamente nas tabelas acima sem gambiarra de esquema.
- **Consultas espaciais nativas de alto valor comercial:** Com `idx_assets_geom_gist` em `SRID 4674`, o produto cruza em milissegundos pontes críticas (`ultima_nota_nbr9452 <= 2`) com polígonos de manchas de inundação da ANA/SGB, cartas de navegação da Marinha e novos editais do PNCP — a espinha dorsal tanto do **Modelo A (SaaS)** quanto do **Modelo D (API Open-Core)**.
- **Transição sem reescrita para Drenagem/OAC:** Ao incorporar bueiros, galerias celulares e bacias de detenção no Ano 2, nenhuma tabela auxiliar (`pncp_contracts`, `lai_requests`) ou camada geoespacial precisa ser duplicada.
