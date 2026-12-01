# OpenBridges — Frente 3: Mapeamento Georreferenciado Real (São Carlos → Bauru), Reconstituição Estrutural da Ponte sobre o Rio Tietê, História/Lenda Regional e Gefirofobia

> **Projeto:** OpenBridges (EESC-USP / Transparência e Engenharia de Obras de Arte Especiais)  
> **Escopo:** Frente 3 — Levantamento georreferenciado real via OSRM + Overpass/OSM, curadoria técnica de 39 OAEs (38 na rota + 1 marco histórico adjacente no Rio Tietê), estudo preliminar de reconstituição estrutural da **Ponte Prefeito Michel Neme (SP-225)**, investigação histórico-folclórica da "lenda do engenheiro da ponte sobre o Tietê" e revisão técnico-científica sobre **gefirofobia**.  
> **Artefatos de dados vinculados:**
> - Script reproduzível: [fetch_route_bridges.py](file:///C:/dev/openbridges/scripts/fetch_route_bridges.py)
> - Geometria da rota (OSRM): [rota_sc_bauru_route.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_route.geojson)
> - Inventário de pontes e viadutos (OSM + curadoria): [rota_sc_bauru_bridges.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_bridges.geojson)

---

## 1. Coleta Georreferenciada Real — Rota São Carlos (EESC-USP) → Bauru

### 1.1 Roteamento Real via OSRM

A coleta da geometria rodoviária real partiu das coordenadas de referência da **EESC-USP em São Carlos** (`-47.8965, -22.0074`) até **Bauru** (`-49.0587, -22.3145`) via API pública OSRM (`router.project-osrm.org`). O levantamento capturou e gravou **duas rotas completas** em [rota_sc_bauru_route.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_route.geojson):

| Rota | Corredor Rodoviário | Municípios Principais | Distância (OSRM) | Duração Estimada | Papel no Estudo |
| :--- | :--- | :--- | ---: | ---: | :--- |
| **Principal (Estudo)** | **SP-310 → SP-225** *(com trecho concorrente SP-255 no Contorno de Jaú)* | São Carlos → Itirapina → Brotas → Dois Córregos → Jaú → Pederneiras → Bauru | **173,27 km** | **2h 11min** (131,3 min) | Corredor completo analisado para inventário de OAEs |
| **Alternativa (OSRM Direta)** | **SP-310 → SP-255 → SP-225** | São Carlos → Araraquara → Boa Esperança do Sul → Jaú → Pederneiras → Bauru | **159,35 km** | **2h 05min** (124,7 min) | Alternativa mais curta retornada pelo OSRM padrão *(também cruza o Rio Tietê na mesma Ponte Prefeito Michel Neme em Jaú–Pederneiras)* |

**Nota metodológica:** A consulta direta sem ponto intermediário no OSRM privilegiou o eixo norte via Araraquara/SP-255 (159,35 km) e não retornou o corredor sul via Itirapina/Brotas como alternativa automática por exceder o limiar de desvio padrão do OSRM. Para atender integralmente ao corredor **SP-310 → SP-225**, o script [fetch_route_bridges.py](file:///C:/dev/openbridges/scripts/fetch_route_bridges.py) manteve a rota direta do OSRM como alternativa e gerou o traçado exato SP-310 → SP-225 usando um ponto de passagem sobre a pista oeste (sentido Bauru) da Ponte sobre o Rio Jacaré-Pepira em Brotas (`-48.22876, -22.26324`, `bearings=;280,45;`), garantindo **zero desvio urbano ou retorno**.

### 1.2 Extração Overpass API, Filtragem e Deduplicação de Pistas Duplas

Para evitar *timeouts* nos servidores públicos da Overpass API (`overpass-api.de`, fallback `overpass.kumi.systems` e espelho secundário `maps.mail.ru`), o traçado principal de 173,27 km foi fatiado em **6 caixas envolventes (*bounding boxes*) sequenciais** com margem de `0,006°` (~660 m), consultando `way["bridge"~"^(yes|viaduct|movable|cantilever|arch)$"]["highway"]`.

O pipeline de filtragem geométrica e deduplicação produziu os seguintes números exatos:
1. **Segmentos brutos de pontes/viadutos retornados no corredor:** **276** *ways* OSM.
2. **Filtragem de pertencimento à rota:** excluídas passarelas de pedestres/ciclovias e viadutos transversais que cruzam *por cima* da rodovia (critério: distância do ponto médio $\le 30\text{ m}$, distância máxima dos nós $\le 38\text{ m}$ e desalinhamento angular $\le 38^\circ$ em relação ao rumo local da rota) → **70 *ways* efetivamente percorridos pela rota** (206 rejeitados).
3. **Deduplicação em dois estágios:**
   - *Estágio 1 (segmentos contíguos da mesma pista):* união de *ways* que compartilham nó OSM ou extremidade a $\le 3{,}5\text{ m}$ **sem sobreposição longitudinal** (`overlap_km <= 0.008`), somando extensões.
   - *Estágio 2 (pistas paralelas de rodovia duplicada):* agrupamento de pistas opostas com sobreposição longitudinal (`overlap_km >= -0.045`) ou distância entre centroides $\le 55\text{ m}$, preservando o comprimento físico da obra (`max`) em vez de duplicá-lo e registrando `pista_dupla = true`.
4. **Resultado consolidado:** **38 OAEs reais deduplicadas ao longo dos 173,27 km da rota** + **1 marco histórico adjacente no Rio Tietê** (**Ponte Campos Salles**, `adjacente_tiete = true`) = **39 Features GeoJSON válidas** em [rota_sc_bauru_bridges.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_bridges.geojson).

### 1.3 Distribuição Jurisdicional e Concessionárias da Rota

A pesquisa documental (ARTESP, DER-SP, Eixo SP, EcoNoroeste, Arteris ViaPaulista e ViaRondon) permitiu mapear exatamente as interfaces administrativas ao longo dos 173,27 km:
- **Trecho urbano de saída em São Carlos (km_rota 0,0–7,0):** Prefeitura Municipal de São Carlos (1 OAE: Córrego do Gregório).
- **SP-310 — Rodovia Washington Luís (km_rota 7,0–28,8; marcos rodoviários ~km 228 → km 206,5):** a divisa contratual entre **EcoNoroeste** (ao norte, a partir do km 227+800) e **Eixo SP** (de Cordeirópolis até o km 227+800) situa-se logo na saída sul de São Carlos; todas as 9 OAEs rodoviárias capturadas na SP-310 (km 224,7 a km 210,5) situam-se sob jurisdição da **Eixo SP**.
- **SP-225 — Rodovia Engenheiro Paulo Nilo Romano (Itirapina km 92 → Brotas → Dois Córregos → Jaú km 175):** administrada pela **Eixo SP** (Lote PiPa, concessão de 30 anos iniciada em 2020; anteriormente operada pela Centrovias).
- **Contorno Rodoviário de Jaú — Antônio Prado Galvão de Barros (SP-255/SP-225/BR-369, km 177,5–182,0):** trecho concorrente sob operação principal da **Arteris ViaPaulista** em interface direta com a **Eixo SP**.
- **SP-225 — Rodovia Comandante João Ribeiro de Barros (Jaú km 185 → Ponte sobre o Rio Tietê km 199,8 → Pederneiras → Bauru km 229):** administrada pela **Eixo SP** (duplicação entregue originalmente pela Centrovias em setembro de 2001).
- **Entrada urbana de Bauru — Viaduto Av. Rodrigues Alves sobre a SP-300 (km_rota 172,29):** **ViaRondon** (SP-300 — Rodovia Marechal Rondon) em interface com a **Prefeitura de Bauru / Emdurb** e o acesso **SPA 228/225 (Eixo SP)**.

---

## 2. Curadoria Técnica das Pontes e Viadutos da Rota (38 OAEs + 1 Adjacente)

Das 39 estruturas catalogadas em [rota_sc_bauru_bridges.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_bridges.geojson):
- **17 OAEs** possuem `confianca_dados = "verificado"` (cruzadas com fontes oficiais DER-SP, Eixo SP, Arteris ViaPaulista, ViaRondon, Marinha do Brasil/CFTP, ALESP ou CONDEPHAAT);
- **22 OAEs** possuem `confianca_dados = "estimado_satelite_osm"` (geometria e coordenadas exatas do OpenStreetMap/OSRM com tipologia e largura inferidas a partir do padrão rodoviário estadual);
- **Status de transparência de projeto (`status_projeto`):** **38 estruturas** classificadas como `"falta-projeto"` (nenhuma possui projeto executivo aberto ao público, evidenciando o déficit de dados abertos que motiva o OpenBridges) e **1 estrutura** — a **Ponte Prefeito Michel Neme (SP-225)** — classificada como `"reconstituido"` (Seção 3).

### 2.1 Destaques Estruturais e Principais OAEs Verificadas da Rota

| ID | km Rota | Rodovia / km Rodovia | Nome da OAE | Município | Obstáculo | Extensão (m) | Faixas | Concessionária / Órgão | Status / Confiança | Visualização |
| :--- | ---: | :--- | :--- | :--- | :--- | ---: | :---: | :--- | :--- | :--- |
| `sc-bauru-01` | 2,78 | Via Urbana (Rua São Paulo / Av. Alfredo Maffei) | Ponte sobre o Córrego do Gregório | São Carlos | Córrego do Gregório | 14,3 | 2 | Pref. São Carlos | `falta-projeto` / OSM | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.021016,-47.885645) · [Sat 3D](https://www.google.com/maps/@-22.021016,-47.885645,180m/data=!3m1!1e3) |
| `sc-bauru-08` | 20,62 | SP-310 / km 214,0 | **Ponte sobre o Ribeirão do Feijão** | Divisa São Carlos / Itirapina | Ribeirão do Feijão (formador do Jacaré-Guaçu) | 33,6 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.148072,-47.796739) · [Sat 3D](https://www.google.com/maps/@-22.148072,-47.796739,180m/data=!3m1!1e3) |
| `sc-bauru-11` | 34,13 | SP-225 / km ~96,7 | **Viaduto da SP-225 sobre a Ferrovia Paulista** | Itirapina | Linha Tronco Ferrovia Paulista (Rumo) | 274,1* | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.242340,-47.810473) · [Sat 3D](https://www.google.com/maps/@-22.242340,-47.810473,180m/data=!3m1!1e3) |
| `sc-bauru-15` | 66,29 | SP-225 / km ~128,9 | **Viaduto sobre o Ramal Itirapina–Panorama** | Brotas | Ramal Ferroviário Itirapina–Panorama | 43,2 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.283415,-48.108430) · [Sat 3D](https://www.google.com/maps/@-22.283415,-48.108430,180m/data=!3m1!1e3) |
| `sc-bauru-17` | 79,42 | SP-225 / km 142,0 | **Ponte sobre o Rio Jacaré-Pepira** | Brotas | Rio Jacaré-Pepira | **190,8** | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.263284,-48.228855) · [Sat 3D](https://www.google.com/maps/@-22.263284,-48.228855,180m/data=!3m1!1e3) |
| `sc-bauru-20` | 97,02 | SP-225 / km ~159,6 | **Viaduto de Acesso a Dois Córregos** | Dois Córregos | Via Dr. Fernando de Oliveira Simões | 35,5 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.264862,-48.381110) · [Sat 3D](https://www.google.com/maps/@-22.264862,-48.381110,180m/data=!3m1!1e3) |
| `sc-bauru-23` | 115,25 | SP-255/SP-225 / km ~177,5 | **Viaduto do Entroncamento SP-225 / SP-255** | Jaú | Entroncamento SP-225 / SP-255 | 74,0 | 4 | Arteris ViaPaulista / Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.256766,-48.550898) · [Sat 3D](https://www.google.com/maps/@-22.256766,-48.550898,180m/data=!3m1!1e3) |
| `sc-bauru-24` | 116,32 | Contorno Jaú / km 178,9 | **Viaduto Antônio Manoel Caseiro** | Jaú | Acesso urbano secundário | 50,4 | 4 | Arteris ViaPaulista | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.264707,-48.556613) · [Sat 3D](https://www.google.com/maps/@-22.264707,-48.556613,180m/data=!3m1!1e3) |
| `sc-bauru-25` | 117,14 | Contorno Jaú / km 179,5 | **Viaduto Irmãos Carinhato** | Jaú | Av. Adelina Malpelli Sanzovo | 38,5 | 4 | Arteris ViaPaulista | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.270964,-48.561043) · [Sat 3D](https://www.google.com/maps/@-22.270964,-48.561043,180m/data=!3m1!1e3) |
| `sc-bauru-26` | 118,22 | Contorno Jaú / km 180,5 | **Ponte sobre o Rio Jaú (Trevo Ides Baptista Gatto)** | Jaú | Rio Jaú e alça marginal | **119,4** | 4 | Arteris ViaPaulista | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.279072,-48.566806) · [Sat 3D](https://www.google.com/maps/@-22.279072,-48.566806,180m/data=!3m1!1e3) |
| `sc-bauru-27` | 119,87 | Contorno Jaú / km 181,3 | **Viaduto Giordano Sanzovo** | Jaú | Rua João Ávila Franco | 41,2 | 4 | Arteris ViaPaulista | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.288061,-48.577747) · [Sat 3D](https://www.google.com/maps/@-22.288061,-48.577747,180m/data=!3m1!1e3) |
| `sc-bauru-28` | 120,88 | Contorno Jaú / km 182,0 | **Viaduto Eugênio Espricigo** | Jaú | Av. Caetano Perlati | 37,5 | 4 | Arteris ViaPaulista / Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.297099,-48.576449) · [Sat 3D](https://www.google.com/maps/@-22.297099,-48.576449,180m/data=!3m1!1e3) |
| `sc-bauru-31` | **137,59** | **SP-225 / km 199,8** | **Ponte Prefeito Michel Neme (Rio Tietê)** | **Divisa Jaú / Pederneiras** | **Rio Tietê / Reservatório de Bariri (Hidrovia Tietê-Paraná)** | **300,8** *(~526 m hist.)* | **4** | **Eixo SP / DH-SEMIL / Marinha-CFTP** | **`reconstituido` / Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.321144,-48.729270) · [Sat 3D](https://www.google.com/maps/@-22.321144,-48.729270,180m/data=!3m1!1e3) |
| `sc-bauru-32` | 141,02 | SP-225 / km ~203,2 | **Viaduto sobre a Rodovia Osni Mateus (SP-261)** | Pederneiras | SP-261 (acesso Pederneiras / Terminal Intermodal) | 38,9 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.331262,-48.760161) · [Sat 3D](https://www.google.com/maps/@-22.331262,-48.760161,180m/data=!3m1!1e3) |
| `sc-bauru-33` | 142,54 | SP-225 / km ~204,7 | **Viaduto sobre Av. Vicentina Martins Dário** | Pederneiras | Av. Vicentina Martins Dário / Estr. Saltino | 30,2 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.333776,-48.774642) · [Sat 3D](https://www.google.com/maps/@-22.333776,-48.774642,180m/data=!3m1!1e3) |
| `sc-bauru-36` | 148,39 | SP-225 / km ~210,6 | **Viaduto sobre Rod. Vicinal João dos Santos** | Pederneiras | Rodovia Vicinal João dos Santos | 33,4 | 4 | Eixo SP | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.342959,-48.830678) · [Sat 3D](https://www.google.com/maps/@-22.342959,-48.830678,180m/data=!3m1!1e3) |
| `sc-bauru-38` | 172,29 | Av. Rodrigues Alves / SPA 228/225 | **Viaduto Av. Rodrigues Alves sobre a SP-300** | Bauru | Rodovia Marechal Rondon (SP-300) e marginais | **164,4** | 4 | ViaRondon / Pref. Bauru (Emdurb) | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.318651,-49.054005) · [Sat 3D](https://www.google.com/maps/@-22.318651,-49.054005,180m/data=!3m1!1e3) |
| `tiete-adj-campos-salles` | *ADJ* | Ligação Urbana Histórica *(adjacente_tiete=true)* | **Ponte Campos Salles ("Ponte dos Arcos")** | Divisa Barra Bonita / Igaraçu do Tietê | Rio Tietê (montante / eclusa de Barra Bonita) | **149,6** *(162,1 m OSM)* | 2 | Prefs. Barra Bonita & Igaraçu / CONDEPHAAT | `falta-projeto` / **Verificado** | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.500032,-48.561235) · [Sat 3D](https://www.google.com/maps/@-22.500032,-48.561235,180m/data=!3m1!1e3) |

*\*Nota sobre `sc-bauru-11`: no OpenStreetMap, uma das pistas marca 274,1 m (englobando a transposição completa do vale e da ferrovia em Itirapina) enquanto a pista paralela marca apenas 52,4 m no trecho estritamente sobre os trilhos. As demais 21 OAEs intermediárias da rota (córregos tributários, passagens inferiores rurais e dispositivos de retorno) constam integralmente com coordenadas exatas e links em [rota_sc_bauru_bridges.geojson](file:///C:/dev/openbridges/data/rota_sc_bauru_bridges.geojson).*

---

## 3. Reconstituição Técnico-Estrutural Preliminar — Ponte Prefeito Michel Neme (Rio Tietê, SP-225)

> [!IMPORTANT]
> **Aviso Metodológico (Engenharia Reversa Educacional):** Os cálculos e dimensionamentos desta seção constituem uma **reconstituição técnico-estrutural preliminar de caráter educacional**, elaborada a partir de dados públicos verificados (Marinha do Brasil/CFTP, ALESP, DER-SP/Centrovias/Eixo SP, imprensa técnica e geometria geodésica OSM/satélite). **Não substitui o projeto executivo oficial, o *as-built* estrutural nem laudos de inspeção especial NBR 9452** — justamente pela indisponibilidade pública desses documentos na infraestrutura rodoviária brasileira.

### 3.1 Dados Verificados e Histórico da Travessia (Jaú–Pederneiras, SP-225 km 199,8)

| Parâmetro | Valor / Fato Verificado | Fonte Pública |
| :--- | :--- | :--- |
| **Denominação oficial** | Ponte Prefeito Michel Neme *(prefeito de Pederneiras por 3 mandatos: 1956–59, 1964–68, 1973–76)* | ALESP / Prefeitura de Pederneiras / OSM |
| **Localização rodoviária** | SP-225 / BR-369 (Rod. Com. João Ribeiro de Barros), **km 199,8** (logo após a praça de pedágio de Jaú, km 199+400) | ALESP / Eixo SP / CETESB |
| **Localização hidroviária** | Rio Tietê — **Reservatório de Bariri**, km 25,2 da carta de navegação (Hidrovia Tietê-Paraná) | Marinha do Brasil (CFTP) |
| **Coordenadas (centroide)** | `-22.321144, -48.729270` (`km_rota = 137,59 km` desde EESC-USP) | Overpass OSM / OSRM |
| **Configuração viária atual** | **Pista dupla** (2 tabuleiros paralelos independentes, 2 faixas + acostamento em cada sentido = 4 faixas totais) | OSM (`ways 154052122` e `154052273`) / Eixo SP |
| **Extensão (reconciliação de fontes)** | **300,8 m** (pista leste) e **297,0 m** (pista oeste) sobre o espelho d'água principal no OSM; **~526 m** nos registros históricos de obra/desmonte (incluindo encontros/aproximação na várzea alagada) | OSM + Sampi / Jornal da Cidade de Bauru |
| **Gabarito de navegação (Roteiro oficial)** | **Vão navegável = 41,0 m** (entre **pilares 14 e 15**); **altura livre = 7,4 m** acima do nível máximo normal de operação (**427,50 m.s.n.m.**) | Marinha do Brasil — Roteiro da Hidrovia Tietê-Paraná |
| **Evolução e ampliação do vão** | Ponte original (DER-SP, pilares a ~30 m) sofreu colisões recorrentes de barcaças de soja e foi **interditada em dez/1997** (com travessia emergencial por balsas). A **nova ponte duplicada da Centrovias** (inaugurada em **set/2001**) elevou o greide e ampliou o vão principal (reportado em até **~70 m**); a ponte antiga foi **desmontada mecanicamente a partir de nov/2003** (descartou-se implosão para evitar abalos sísmicos na ponte nova vizinha) | Folha de S.Paulo / UOL (1997), Folha de Londrina, ALESP (2001), Sampi/JCNet (2003) |

**Observação forense sobre a numeração "pilares 14 e 15":** Se adotarmos vãos típicos de aproximação de $28{,}5\text{ m}$ somados a um vão navegável de $41\text{ m}$, a geometria de $17 \times 28{,}5\text{ m} + 41\text{ m} = \mathbf{525{,}5\text{ m}}$ explica simultaneamente (i) a extensão histórica citada na imprensa (**526 m**) e (ii) por que o vão navegável na carta da Marinha aparece exatamente entre os **pilares 14 e 15**! Já o trecho efetivamente mapeado como `bridge=yes` no OpenStreetMap (`297–301 m`) corresponde ao espelho d'água aberto central entre os aterros de aproximação avançados no reservatório. Por rigor científico, a reconstituição abaixo analisa **os dois cenários de vão navegável documentados**: **Cenário A ($L_{\text{nav}} = 41\text{ m}$, gabarito da Marinha)** e **Cenário B ($L_{\text{nav}} = 70\text{ m}$, vão central ampliado da obra Centrovias)**.

### 3.2 Comparação Direta com a Ponte do TP SET 412 (Gustavo — EESC-USP)

| Parâmetro Estrutural | Ponte TP SET 412 (Gustavo — Referência Acadêmica) | Ponte Prefeito Michel Neme — SP-225 (Reconstituição) | Fator de Escala |
| :--- | :--- | :--- | :--- |
| **Extensão total** | **92,0 m** (4 vãos × 23,0 m) | **300,8 m** (OSM lâmina d'água) a **~526 m** (total hist.) | **3,3× a 5,7×** |
| **Vão máximo ($L_{\max}$)** | **23,0 m** (vãos iguais) | **41,0 m** (Cenário A) a **70,0 m** (Cenário B) | **1,8× a 3,0×** |
| **Fator quadrático de momentos ($L^2$)** | $23^2 = 529\text{ m}^2$ (base $1{,}0\times$) | $41^2 = 1.681\text{ m}^2$ (**3,18×**) · $70^2 = 4.900\text{ m}^2$ (**9,26×**) | **3,2× a 9,3×** |
| **Seção transversal e pistas** | Pista simples (seção aberta **E0**, ~10,8 m, 2 faixas) | Pista dupla (2 tabuleiros paralelos de **~11,8 m** cada = **23,6 m**, 4 faixas) | **2,2× em área de tabuleiro** |
| **Material e sistema estrutural** | **Concreto armado pré-moldado** (vigas isostáticas/contínuas) | **Concreto protendido** (vigas pré-moldadas nos vãos de aproximação + **viga-caixão celular em balanços sucessivos** no vão navegável) | Salto qualitativo: CA → CP |
| **Obstáculo e método construtivo** | Travessia seca/rio menor (içamento convencional / guindaste) | **Reservatório profundo + Hidrovia ativa** (sem cimbramento no canal; execução por balanços sucessivos ou treliça lançadeira) | Alta complexidade executiva |
| **Ação excepcional dominante** | Impacto de veículos em pilares / vento | **Choque de comboio fluvial** (barcaças de 3.000–6.000 t na Hidrovia Tietê-Paraná) | Ação lateral da ordem de **5–12 MN** |

**Lição didática central:** Enquanto em $L = 23\text{ m}$ (TP SET 412) o concreto armado pré-moldado atende com folga aos estados limites de serviço (abertura de fissuras e flechas) e último, no vão navegável de $41\text{–}70\text{ m}$ o momento de peso próprio explode quase **uma ordem de grandeza** ($9{,}3\times$ para 70 m). Sem protensão, a altura necessária em concreto armado ($h \approx L/10 = 7\text{ m}$) inviabilizaria tanto o peso próprio quanto o gabarito de navegação (7,4 m) e os acessos rodoviários.

### 3.3 Concepção Estrutural Reconstituída e Justificativa ("Por que essa solução?")

1. **Vãos de aproximação ($L_{\text{ap}} \approx 28{,}5\text{ a }32{,}0\text{ m}$):** Superestrutura em **4 ou 5 vigas pré-moldadas de concreto protendido** (seção I/AASHTO modificada, $h \approx 1{,}60\text{–}1{,}80\text{ m}$) com pré-lajes e capa moldada *in loco*, apoiadas sobre travessas de concreto armado e pares de pilares circulares/tubulões cravados no substrato rochoso basáltico sob o reservatório. *Por quê?* Alta velocidade construtiva e industrialização em canteiro marginal, com lançamento por treliça lançadeira sem cimbramento dentro da represa.
2. **Vão central navegável (Cenário A: $L = 41\text{ m}$ contínuo; Cenário B: $42\text{ m} - \mathbf{70\text{ m}} - 42\text{ m}$ em balanços sucessivos):** Superestrutura em **viga-caixão unicelular de concreto protendido** por tabuleiro (largura total $b = 11{,}80\text{ m}$, pista rolamento útil $b_{\text{rol}} = 10{,}80\text{ m}$ — 2 faixas de $3{,}60\text{ m}$ + acostamento $2{,}50\text{ m}$ + refúgio $1{,}10\text{ m}$ + duas barreiras rígidas New Jersey de $0{,}50\text{ m}$). *Por quê?*
   - **Execução sobre lâmina d'água e hidrovia ativa:** o método de **balanços sucessivos** com aduelas moldadas *in loco* em treliças de avanço (*form travelers*) dispensa escoramento no rio e não interrompe o tráfego de barcaças da Hidrovia Tietê-Paraná;
   - **Rigidez à torção:** o caixão fechado resiste com altíssima eficiência a cargas móveis excêntricas (TB-45 posicionado no bordo da pista) e ao vento transversal sobre o espelho d'água;
   - **Gabarito de navegação:** a variação parabólica da altura (seção mais alta nos pilares e esbelta na chave central, $h_{\text{chave}} \approx 2{,}10\text{ m}$) maximiza o gabarito vertical de 7,4 m no centro do canal sem elevar excessivamente os aterros de acesso.

### 3.4 Pré-Dimensionamento Geométrico e Aparelhos de Apoio (1 Tabuleiro = 11,80 m)

| Elemento | Cenário A — Vão Contínuo $L = 41\text{ m}$ | Cenário B — Balanço Sucessivo $L = 70\text{ m}$ | Critério Técnico Adotado |
| :--- | :--- | :--- | :--- |
| **Relação altura/vão ($h/L$)** | $h \approx L/16\text{ a }L/20 = 2{,}05\text{–}2{,}56\text{ m}$ → **$h = 2{,}30\text{ m}$** (constante) | Apoio: $L/16\text{ a }L/18 = 3{,}89\text{–}4{,}38\text{ m}$ → **$h_{\text{ap}} = 4{,}20\text{ m}$** · Chave: $L/33$ → **$h_{\text{ch}} = 2{,}10\text{ m}$** | Literatura clássica (Leonhardt / Pfeil / Mason) para pontes protendidas |
| **Largura do caixão / balanços** | Caixão $b_{\text{inf}} = 6{,}0\text{ m}$, balanços laterais $2{,}9\text{ m}$ | Caixão $b_{\text{inf}} = 6{,}2\text{ m}$, almas $0{,}45\text{–}0{,}55\text{ m}$, laje sup. $0{,}28\text{–}0{,}40\text{ m}$, laje inf. $0{,}25\text{–}0{,}60\text{ m}$ (nos apoios) | Otimização de peso próprio e alojamento de cabos na laje superior |
| **Área média de concreto ($A_c$)** | $\approx 6{,}8\text{ m}^2$ ($g_{\text{pp}} = 170{,}0\text{ kN/m}$) | Apoio $10{,}5\text{ m}^2$ → Chave $6{,}7\text{ m}^2$ (média $8{,}6\text{ m}^2$; $g_{\text{pp,méd}} = 215{,}0\text{ kN/m}$) | $\gamma_c = 25\text{ kN/m}^3$ (concreto $f_{ck} \ge 40\text{ MPa}$) |
| **Aparelhos de apoio** | Neoprene fretado especial ou panela (*pot bearing*) para reação $\sim 6.500\text{ kN}$/pilar | **Aparelhos tipo panela (*pot bearings*)** de $9.000\text{–}10.000\text{ kN}$ (2 por pilar; reação em serviço $\approx \mathbf{17.300\text{ kN}}$) ou **engastamento monolítico** em pilar de lâmina dupla | Reações verticais elevadas + deslocamentos térmicos ($\Delta L \approx \pm 60\text{–}90\text{ mm}$ em 300 m) |

### 3.5 Ações Verticais (NBR 7188:2013 TB-45 vs NBR 7188:1984 TB-36) e Esforços Solicitantes

Considerando **1 tabuleiro paralelo** ($b_{\text{tot}} = 11{,}80\text{ m}$, largura carregável $b_{\text{rol}} = 10{,}80\text{ m}$, 2 faixas de tráfego $\Rightarrow \text{CNF} = 1{,}00$), pavimentação asfáltica de $9\text{ cm}$ ($g_{\text{pav}} = 23{,}3\text{ kN/m}$, prevendo recapeamento) e 2 barreiras rígidas ($g_{\text{bar}} = 13{,}0\text{ kN/m}$):
- **TB-450 (NBR 7188:2013):** veículo-tipo de $450\text{ kN}$ (3 eixos de $150\text{ kN}$ espaçados de $1{,}5\text{ m}$, área $18\text{ m}^2$) + carga de multidão $q = 5{,}0\text{ kN/m}^2$ em toda a pista ($q_{45} = 54{,}0\text{ kN/m}$ + excedente concentrado $P_{\text{exc}} = 360\text{ kN}$), majorada pelo Coeficiente de Impacto Vertical $\text{CIV} = 1 + 1{,}06 \cdot \frac{20}{L + 50}$ (e $\text{CIA} = 1{,}25$ nas juntas de dilatação).
- **TB-36 (NBR 7188:1984 / NB-6 — norma da ponte antiga):** veículo-tipo de $360\text{ kN}$ ($P_{\text{exc}} = 270\text{ kN}$), $q = 5{,}0\text{ kN/m}^2$ na faixa do veículo ($3\text{ m}$) e $q' = 3{,}0\text{ kN/m}^2$ no restante da pista ($q_{36} = 38{,}4\text{ kN/m}$), majorada por $\varphi = \max(1{,}0;\; 1{,}4 - 0{,}007 L)$.

| Estrutura / Vão Analisado (1 Tabuleiro) | $g_{\text{tot}}$ (kN/m) | $\text{CIV}_{2013}$ / $\varphi_{1984}$ | $M_{g,\text{iso}}$ (kN·m) | $M_{q,\text{TB45,iso}}$ (kN·m) | $M_{q,\text{TB36,iso}}$ (kN·m) | **Aumento TB-45 vs TB-36** | $V_{d,\text{TB45}}$ apoio (kN) |
| :--- | ---: | :---: | ---: | ---: | ---: | :---: | ---: |
| **TP SET 412 — Gustavo** ($L = 23{,}0\text{ m}$, $b_{\text{rol}}=10{,}0\text{ m}$) | 154,6 | 1,290 / 1,239 | 10.223 | 6.705 | 4.706 | **+42,5%** | 4.165 |
| **Michel Neme — Aproximação** ($L = 28{,}5\text{ m}$) | 176,3 | 1,270 / 1,200 | 17.903 | 9.992 | 6.828 | **+46,3%** | 5.508 |
| **Michel Neme — Cenário A** ($L_{\text{nav}} = 41{,}0\text{ m}$) | 206,3 | 1,233 / 1,113 | 43.355 | 18.318 | 11.911 | **+53,8%** | 8.399 |
| **Michel Neme — Cenário B** ($L_{\text{nav}} = 70{,}0\text{ m}$) | 251,3 | 1,177 / 1,000 | 153.938 | 46.119 | 28.110 | **+64,1%** | 15.833 |

*Nota crítica de engenharia:* O salto de **+46% a +64%** nos momentos móveis entre a antiga **TB-36** e a atual **TB-45 (NBR 7188:2013)** decorre de três efeitos cumulativos: +25% no veículo-tipo, +66,7% na sobrecarga distribuída fora da faixa do veículo ($3 \to 5\text{ kN/m}^2$) e redução mais suave do fator de impacto $\text{CIV}$ em vãos longos. Esse salto numérico explica por que pontes paulistas da década de 1960–1970 (como a antiga ponte da SP-225, interditada em 1997) operavam próximas ao limite frente aos rodotrens modernos de 74 t.

#### Ordem de Grandeza de Esforços de Projeto (ELU: $M_d = 1{,}35 M_g + 1{,}50 M_q$) e Capacidade Limite

- **Cenário A — Vão contínuo $L = 41\text{ m}$ ($h = 2{,}30\text{ m}$, braço de alavanca $z \approx 1{,}89\text{ m}$):**
  - Momento negativo no pilar: $M_g^- \approx 36.850\text{ kN}\cdot\text{m}$; $M_{q,\text{TB45}}^- \approx 15.570\text{ kN}\cdot\text{m}$ $\Rightarrow$ **$M_d^- \approx 73.100\text{ kN}\cdot\text{m}$**.
  - Momento positivo no vão: $M_g^+ \approx 28.180\text{ kN}\cdot\text{m}$; $M_{q,\text{TB45}}^+ \approx 11.910\text{ kN}\cdot\text{m}$ $\Rightarrow$ **$M_d^+ \approx 55.900\text{ kN}\cdot\text{m}$**.
  - **Protensão longitudinal estimada (CP-190 RB Ø15,2 mm, $F_{ud} \approx 208{,}6\text{ kN}$/cordoalha):** $\sim 185$ cordoalhas no apoio (**~16 cabos de 12 cordoalhas**) e $\sim 142$ cordoalhas no meio do vão (**~12 cabos de 12 cordoalhas**).
- **Cenário B — Vão em balanços sucessivos $L = 70\text{ m}$ (meia-envergadura $a = 35\text{ m}$, $h_{\text{ap}} = 4{,}20\text{ m}$, $h_{\text{ch}} = 2{,}10\text{ m}$):**
  - Momento negativo no apoio (peso próprio da aduela variável $M_{\text{pp,bal}} = (\frac{g_{\text{ap}}}{6} + \frac{g_{\text{ch}}}{3})\,a^2 \approx 122.000\text{ kN}\cdot\text{m}$ + $0{,}67 M_{\text{pav+bar}}$ contínuo $\Rightarrow M_g^- \approx 136.900\text{ kN}\cdot\text{m}$; $M_{q,\text{TB45}}^- \approx 34.600\text{ kN}\cdot\text{m}$): **$M_d^- \approx 236.700\text{ kN}\cdot\text{m}$**.
  - Momento positivo na chave (redistribuição por fluência $\sim 15\%$ de $M_{\text{pp,bal}}$ + pavimentação + TB-45): $M_g^+ \approx 25.600\text{ kN}\cdot\text{m}$; $M_{q,\text{TB45}}^+ \approx 20.750\text{ kN}\cdot\text{m}$ $\Rightarrow$ **$M_d^+ \approx 65.700\text{ kN}\cdot\text{m}$**.
  - **Protensão longitudinal estimada:** no apoio ($z \approx 3{,}57\text{ m}$), força última $F_u \approx 66.300\text{ kN}$ → **~318 cordoalhas (~27 cabos de 12 cordoalhas CP-190 RB Ø15,2 mm na laje superior, ~13–14 cabos por alma)**; na chave de continuidade ($z \approx 1{,}79\text{ m}$), $F_u \approx 36.800\text{ kN}$ → **~177 cordoalhas (~15 cabos de 12 cordoalhas na laje inferior)**.
- **Ação Fluvial Excepcional (Choque de Comboios da Hidrovia Tietê-Paraná):**
  - Um comboio padrão Tietê-Paraná com massa $m = 3.000\text{ a }6.000\text{ t}$ navegando a $v = 2{,}0\text{–}2{,}5\text{ m/s}$ (coeficiente de massa hidrodinâmica adicional $C_H = 1{,}05$) carrega energia cinética $E_c = \frac{1}{2} C_H m v^2$ de **6,3 MJ a 19,7 MJ**, gerando forças equivalentes de impacto da ordem de **5 a 12 MN (500 a 1.200 tf)**. Pilares de ponte rodoviária comuns não suportam esse impacto lateral sem colapso localizado — o que valida historicamente os danos críticos sofridos pela ponte antiga em 1996/1997/1999 e torna obrigatórios **dolfins independentes / defensas elásticas flutuantes** protegendo os pilares do canal navegável.

### 3.6 Previsão de Degradação e Plano de Manutenção / Inspeção (ABNT NBR 9452)

| Componente / Mecanismo de Degradação | Risco na Ponte do Tietê (SP-225) | Ação Preventiva / Periodicidade (NBR 9452) |
| :--- | :--- | :--- |
| **Juntas de dilatação e lajes de transição** | **Alto** — impacto cíclico de rodotrens (CIA = 1,25) rompe perfis elastoméricos e infiltra água sobre aparelhos de apoio | Inspeção rotineira **anual**; substituição preventiva de juntas a cada **7–10 anos**; reparo imediato de degraus na cabeceira |
| **Drenagem de tabuleiro (buzinotes e pingadeiras)** | **Médio-Alto** — entupimento gera lâmina d'água (aquaplanagem) e escorrimento contaminado sobre almas/travessas | Limpeza semestral de drenos; prolongamento de buzinotes para afastar efluente da face do concreto |
| **Dolfins / defensas anticolisão e sinalização náutica** | **Crítico (Segurança)** — abalroamento por comboios fluviais em névoa ou falha de leme; perda de boias de boreste/bombordo | Inspeção conjunta Eixo SP + DH/Marinha; verificação **subaquática a cada 5 anos** (ou imediata pós-abalroamento) das estacas dos dolfins e batimetria de solapamento |
| **Protensão, carbonatação e corrosão em ambiente úmido** | **Médio (Longo Prazo)** — alta umidade relativa sobre o Reservatório de Bariri favorece carbonatação e infiltração em nichos de ancoragem | Inspeção especial **quinquenal** (NBR 9452) com ensaios não destrutivos (esclerometria, potencial de corrosão, cobrimento, inspeção interna das células do caixão) |
| **Aparelhos de apoio (panela / neoprene fretado)** | **Médio** — esmagamento, distorção excessiva ou corrosão em chapas deslizantes PTFE | Verificação anual de abertura/deslocamento sob variação térmica; previsão de macaqueamento e troca em ciclo de **25–30 anos** |

---

## 4. Investigação Histórica & Folclórica — A Lenda da Ponte sobre o Rio Tietê

Nas viagens de ônibus intermunicipais entre **São Carlos, Jaú, Pederneiras, Barra Bonita e Bauru**, circula há décadas um relato recorrente ouvido por passageiros ao cruzar o Rio Tietê: *"o engenheiro responsável pela ponte teria se matado durante ou logo após a obra — seja porque descobriu que as duas metades não encaixariam no meio, seja porque a esposa recém-casada o abandonou ou faleceu"*.

Uma investigação rigorosa em arquivos municipais, registros da ALESP, CONDEPHAAT, jornais regionais e levantamentos de folclore brasileiro e internacional permite **separar com nitidez o fato histórico documentado do mito urbano recorrente da engenharia**.

### 4.1 Dossiê das Pontes Paulistas Investigadas (Fato vs. Mito)

| Ponte / Localidade | Fatos Históricos Documentados | Relação com a Lenda do "Engenheiro Suicida / Desencaixe" |
| :--- | :--- | :--- |
| **Ponte Campos Salles ("Ponte dos Arcos")**<br>Barra Bonita / Igaraçu do Tietê (1915) | Encomendada em 1911 sob articulação do ex-presidente **Manuel Ferraz de Campos Salles** (fazendeiro de café local) junto ao governo estadual; estrutura metálica inteiriça fabricada na Alemanha pela **MAN (*Maschinenfabrik Augsburg-Nürnberg*)**, intermediada pela *Bromberg Hacker & Co.* Comprimento total de **149,6 m** (3 vãos fixos de 45 m em treliça semi-parabólica + **vão central levadiço / "alçapão" de 12 m** para passagem de barcos a vapor antes das barragens). Montada por técnicos alemães hospedados e traduzidos pelo morador Germano Güther. **Inaugurada em 05/03/1915** e tombada pelo **CONDEPHAAT em dez/2015**. **Fato trágico real:** Campos Salles **faleceu em 1913**, sem ver a obra pronta. | **Não há qualquer registro histórico** de suicídio de engenheiro ou erro de encaixe nesta ponte. Entretanto, por ser uma ponte metálica centenária de "engenharia alemã", com um dramático "alçapão" que se abria no meio, aliada à morte prematura de Campos Salles (1913) e a lamentáveis ocorrências policiais isoladas ao longo das décadas, tornou-se um ímã natural para a transposição de lendas de grandes obras. |
| **Ponte Prefeito Michel Neme (SP-225)**<br>Jaú / Pederneiras (km 199,8) | Ponte rodoviária original do DER-SP sofreu **interdição em dez/1997** por problemas estruturais e abalroamentos de barcaças (1996/1997/1999), obrigando travessia por balsas. A concessionária **Centrovias** entregou a nova ponte duplicada em **set/2001** e executou o **desmonte mecânico da antiga a partir de nov/2003**. | **Nenhum registro** de engenheiro suicida ou erro geométrico de encaixe. Porém, a visão das duas gerações de pontes lado a lado (1999–2003) e as interdições dramáticas alimentaram o imaginário popular dos viajantes da SP-225. |
| **Ponte Ferroviária Ayrosa Galvão**<br>Jaú / Pederneiras (Potunduva) | Homenageia o engenheiro **Ayrosa Galvão** (Cia. Paulista de Estradas de Ferro). Em **14/07/2016**, a tentativa de implosão do vão central de concreto (~30–35 m) para ampliar o canal da Hidrovia Tietê-Paraná **falhou parcialmente** (o bloco central permaneceu de pé, exigindo corte mecânico com guindastes antes do içamento sincronizado de uma treliça metálica de 1.400 t com ~115 m de vão). | **Episódio real de engenharia que alimenta causos de estrada** na exata divisa Jaú–Pederneiras ("a ponte sobre o Tietê que deu errado na obra"), embora sem relação com suicídio ou drama passional. |
| **Ponte Novo Oriente**<br>Pereira Barreto (1935) | Projetada com participação do engenheiro **Kazuo Nakashima** (colonização japonesa / BRATAC), inaugurada em 1935 sobre o Tietê. **Fato marcante:** foi **completamente submersa em 1990** pela formação do lago da UHE Três Irmãos, tornando-se ícone melancólico da memória regional. | Sem registro do mito do engenheiro suicida; sua fama lendária decorre da submersão integral sob as águas do Tietê. |
| **Pontes de Boracéia, Anhembi, Tietê, Laranjal Paulista e Pongaí (SP-333)** | **Pongaí / Novo Horizonte (SP-333):** *Ponte Eng. Gilberto Paim Pamplona* (2.410 m, uma das maiores do estado, recentemente duplicada). **Laranjal Paulista:** episódios reais e recorrentes de desabamento da ponte vicinal do bairro Bueninho em temporais/cheias. **Boracéia / Anhembi / Tietê:** marcos históricos de travessia de balsas e represamentos da CESP. | **Ausência de registro histórico ou folclórico catalogado** que vincule qualquer dessas pontes paulistas a um engenheiro suicida ou noiva abandonada. |

### 4.2 A Origem Real do Arquétipo: A Lenda Migratória do Engenheiro e da Noiva

A história contada no ônibus da região Bauru–Jaú–São Carlos é um exemplo clássico de **contaminação folclórica (lenda migratória)** que funde dois motivos muito conhecidos da cultura brasileira e internacional:

1. **O caso brasileiro real que originou o mito do "engenheiro que se matou porque a ponte não encaixou": a Ponte Ferroviária do Barreto (Triunfo/RS, 1909).**  
   - Na construção da ponte ferroviária sobre o Rio Taquari no início do século XX, o engenheiro francês **Cláudius Mathon** tirou a própria vida em janeiro de 1909 às vésperas da conclusão da obra. A tradição oral brasileira eternizou a versão de que ele teria descoberto um erro milimétrico de alinhamento entre as duas frentes vindas das margens opostas — e, detalhe crucial que ecoa no relato ouvido em São Paulo, **sua esposa permanecera na França aguardando a inauguração para vir ao Brasil**, tendo recebido inicialmente a notícia disfarçada de morte por doença tropical. Embora pesquisadores locais apontem forte carga mitológica sobre o suposto "desencaixe", o episódio real de Mathon irradiou-se pelo país e passou a ser recontado e "localizado" por moradores e passageiros em pontes monumentais de outros estados (incluindo o Rio Tietê, Ponte Hercílio Luz e Ponte Rio-Niterói).
2. **O arquétipo internacional do "construtor desonrado":**  
   - Folkloristas catalogam mundialmente a mesma estrutura narrativa em grandes túneis e pontes (como o lendário *Tunnel No. 33* da ferrovia Kalka–Shimla na Índia, atribuído ao engenheiro britânico Barog, além de variantes europeias e norte-americanas): duas frentes avançam em direção ao centro, o engenheiro acredita ter falhado no cálculo e se mata — frequentemente com a ironia trágica de a obra se encaixar perfeitamente logo depois.
3. **A fusão com o motivo da "Noiva da Ponte":**  
   - O elemento passional ("a esposa recém-casada o deixou ou morreu") cruza o arquétipo do engenheiro com outra lenda pan-brasileira de rodovias e ferrovias: a **Noiva / Loira da Ponte** (documentada em dezenas de cidades do interior paulista, fluminense e catarinense, como a *Noiva da Ponte de Ferro* em Canoinhas/SC).
4. **Por que o "desencaixe irreversível" é um mito na engenharia de pontes:**  
   - Pontes construídas em balanços sucessivos a partir de margens opostas passam por controle geodésico e topográfico contínuo a cada aduela (3 a 5 m), além de preverem **aduela de fechamento (chave central)** com macaqueamento hidráulico e ajustes de contraflecha para compensar deformações térmicas e fluência do concreto. Pequenos desvios milimétricos são corrigidos rotineiramente antes da concretagem da chave; o "erro descoberto só no último metro" pertence ao domínio do drama literário, não da prática construtiva real.

---

## 5. Gefirofobia ("A Moça que Deu Carona")

A experiência relatada no contexto do projeto — alguém que dirige bem em rodovias comuns, mas sente pavor paralisante ao se aproximar de uma grande ponte sobre água (como a SP-225 sobre o Rio Tietê) — não é frescura nem raridade: trata-se de um quadro clínico bem descrito na psiquiatria e na neurociência perceptiva.

### 5.1 Etimologia e Classificação Clínica

- **Etimologia:** Do grego antigo ***géphyra*** ($\gamma\acute{\varepsilon}\varphi\upsilon\rho\alpha$, "ponte") + ***phóbos*** ($\varphi\acute{o}\beta o\varsigma$, "medo, pavor"). Em inglês, *gephyrophobia* (em português, **gefirofobia**; ocasionalmente grafada como *gefiropofobia*).
- **Classificação no DSM-5 / DSM-5-TR:** Não possui código isolado independente; enquadra-se em **Fobia Específica — Subtipo Situacional** (dentro dos Transtornos de Ansiedade), junto a fobias de túneis, elevadores e voos. O diagnóstico clínico requer medo ou ansiedade acentuados, desproporcionais ao risco estatístico real, persistentes ($\ge 6$ meses), provocando evitação ativa (desvios longos de rota) ou sofrimento intenso durante a travessia.
- **Epidemiologia e prevalência:** Não existem censos epidemiológicos isolados exclusivos para a gefirofobia; porém, o grupo das **Fobias Específicas** figura entre os transtornos mais frequentes da população:
  - Prevalência em 12 meses: **~5,5% globalmente** (pesquisas *World Mental Health* / OMS) e **7% a 9% em adultos nos EUA**;
  - Prevalência ao longo da vida: **~12,5%** da população adulta;
  - Distribuição por sexo: aproximadamente **2 mulheres para cada 1 homem** (razão 2:1), com sobreposição frequente com **acrofobia** (medo de altura), **agorafobia/claustrofobia** (medo de ficar preso sem saída) e **aquafobia** (medo de águas profundas).

### 5.2 Mecanismos Neurocognitivos e Psicológicos

O pânico ao cruzar uma grande ponte resulta de uma convergência de gatilhos sensoriais e cognitivos reais:
1. **Conflito e sobrecarga vestibular (visuoespacial):** Em estradas comuns, árvores, barrancos e postes oferecem pistas periféricas ricas de estabilidade vertical. Sobre uma ponte longa acima de um reservatório aberto como o Tietê, **desaparecem as referências periféricas próximas**; restam apenas o horizonte de água e a mureta baixa. Somado a ventos laterais, vibração natural do tabuleiro ou juntas de dilatação, o cérebro pode gerar **ilusões de movimento** (*vection* / sensação falsa de que o carro está inclinando, balançando ou sendo "puxado" para a borda), disparando tontura, vertigem e taquicardia imediata.
2. **Sensação de aprisionamento (componente situacional/agorafóbico):** Uma vez sobre a ponte, não é possível parar no acostamento, dar meia-volta ou sair do veículo — exatamente o cenário que amplifica o medo de sofrer um ataque de pânico "sem fuga".
3. **Efeito de disponibilidade e amplificação midiática:** Embora o risco estatístico de colapso estrutural durante uma travessia individual seja ínfimo frente a acidentes rodoviários comuns, imagens virais de colapsos marcantes (Tacoma Narrows 1940, Ponte Morandi em Gênova 2018, Francis Scott Key Bridge em Baltimore 2024, Ponte Juscelino Kubitschek no Tocantins 2024 — ou notícias locais de colisões de barcaças na própria SP-225!) ficam gravadas na memória emocional e distorcem a percepção subjetiva de risco.
4. **Catastrofização antecipatória:** A ansiedade costuma atingir o pico *antes* mesmo de entrar na ponte, quando o motorista avista o espelho d'água ao longe e antecipa "vou travar no meio e perder o controle".

### 5.3 Casos Emblemáticos: Serviços Oficiais de Escolta e Travessia Assistida

A gefirofobia é tão reconhecida na engenharia de tráfego que grandes pontes norte-americanas mantêm há décadas serviços dedicados para impedir que motoristas paralisem no meio do vão:
- **Mackinac Bridge ("The Mighty Mac" — Michigan, EUA):** Ponte pênsil de ~8 km (5 milhas) com pistas centrais em grelha metálica vazada (que deixa ver o estreito abaixo e faz o volante "dançar"). A própria autoridade rodoviária (**Mackinac Bridge Authority — MBA**) opera um **Driver Assistance Program**: o motorista para no pedágio, um funcionário treinado assume o volante e atravessa o carro enquanto o dono vai no banco do passageiro.
- **Chesapeake Bay Bridge (Maryland, EUA):** Famosa pela altura de ~57 m, rampas íngremes e muretas que dão a ilusão de dirigir rumo ao céu. Após anos de operação pública pela *Maryland Transportation Authority*, a demanda passou a ser atendida por empresas especializadas de *drive-over* (como a **Kent Island Express**), que atravessam milhares de motoristas por ano.
- **Histórico na antiga Tappan Zee Bridge (Nova York, EUA):** Também contou com protocolo oficial de assistência da autoridade estadual para motoristas com crises de pânico durante a travessia do Rio Hudson.

### 5.4 Tratamento Baseado em Evidências e Guia Prático Empático (Volante e Carona)

- **Tratamentos clínicos de primeira linha:**
  - **Terapia Cognitivo-Comportamental (TCC)** associada à **Terapia de Exposição Gradual (Dessensibilização Sistemática)** — considerada o padrão-ouro, progredindo de imaginação e vídeos (incluindo *Street View* da própria ponte) até travessias acompanhadas e, por fim, autônomas;
  - **Terapia de Exposição por Realidade Virtual (VRET):** permite treinar o cérebro e o sistema vestibular em pontes virtuais controladas antes da exposição real;
  - **Suporte psiquiátrico temporário** apenas nos casos severos com ataques de pânico incapacitantes.
- **Dicas práticas e empáticas para o momento da travessia (ao volante ou dando/pegando carona):**
  1. **Zero julgamento e planejamento prévio:** Combinar *antes* da viagem quem dirige nos trechos de ponte (ex.: trocar de motorista no posto/pedágio de Jaú, 400 m antes da Ponte Prefeito Michel Neme!) elimina a ansiedade antecipatória e preserva a segurança viária de todos.
  2. **Ponto focal fixo à frente (estabilização visual):** Olhar exclusivamente para a faixa do asfalto e para a traseira do veículo à frente — **evitar olhar lateralmente para a lâmina d'água**, cortando o gatilho do conflito vestibular.
  3. **Pista da direita e velocidade constante:** Evitar acelerações bruscas ou frenagens; manter ritmo estável reduz a duração percebida (a 90 km/h, os 300 m principais da Ponte sobre o Tietê na SP-225 duram apenas **12 segundos**; mesmo os 526 m totais duram **21 segundos**!).
  4. **Âncoras sensoriais e respiração 4-2-4:** Inspirar pelo nariz contando até 4, segurar 2 segundos, expirar devagar contando até 4; ar-condicionado fresco no rosto e conversa calma e leve com o acompanhante redirecionam o foco atencional para fora dos sintomas autonômicos.
  5. **Pré-visualização dessensibilizadora:** Conhecer previamente a ponte no mapa (como os links de *Street View* do OpenBridges) retira o fator surpresa e mostra concretamente que a travessia possui pista dupla larga, acostamento e barreiras rígidas robustas.

---

## 6. Referências e Fontes Verificadas

1. **OSRM / OpenStreetMap:** Roteamento real (`router.project-osrm.org`) e geometria geodésica das OAEs via Overpass API (`overpass-api.de`, `overpass.kumi.systems`, `maps.mail.ru`).
2. **Marinha do Brasil — Capitania Fluvial do Tietê-Paraná (CFTP):** *Roteiro da Hidrovia Tietê-Paraná* (dados oficiais de gabarito de navegação da ponte SP-225 — pilares 14 e 15, vão de 41 m, altura livre 7,4 m acima de 427,50 m.s.n.m.).
3. **ARTESP / Concessionárias Eixo SP, Arteris ViaPaulista, EcoNoroeste e ViaRondon:** Limites contratuais de concessão da SP-310 (divisa EcoNoroeste/Eixo SP no km 227+800), SP-225 (Lote PiPa — Eixo SP), SP-255 (Contorno de Jaú — Arteris ViaPaulista) e SP-300 em Bauru (ViaRondon).
4. **ALESP / Imprensa Regional (Folha de S.Paulo/UOL, Folha de Londrina, Sampi/JCNet, G1):** Histórico da Ponte Prefeito Michel Neme (km 199,8 SP-225), interdição de dez/1997 e colisões de barcaças (1996/1997/1999), inauguração da duplicação Centrovias (set/2001), desmonte da ponte antiga (nov/2003) e ampliação da Ponte Ferroviária Ayrosa Galvão (jul/2016).
5. **Prefeitura de Barra Bonita / CONDEPHAAT / iPatrimônio / Estadão:** Documentação histórica da Ponte Campos Salles (inauguração 05/03/1915, fabricação alemã MAN, 149,6 m, 3 vãos de 45 m + vão levadiço de 12 m, tombamento em dez/2015).
6. **ABNT:** NBR 7188:2013 (*Carga móvel rodoviária e de pedestres em pontes, viadutos, passarelas e outras estruturas*), NBR 7188:1984 (referência histórica TB-36) e NBR 9452:2023 (*Inspeção de pontes, viadutos e passarelas de concreto — Procedimento*).
7. **Psiquiatria e Folclore:** American Psychiatric Association (*DSM-5 / DSM-5-TR* — Specific Phobia, Situational Type); World Mental Health Surveys (prevalência de fobias específicas); Mackinac Bridge Authority (*Driver Assistance Program*); arquivos regionais de Triunfo/RS sobre Cláudius Mathon e a Ponte Ferroviária do Barreto (1909).
