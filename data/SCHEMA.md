# Schemas dos Datasets OpenBridges (`data/`)

Todos os arquivos abaixo estão em UTF-8 e validados para consumo pelo portal estático (via caminhos relativos `./data/...`) e para pesquisa aberta.

## 1. Datasets Geoespaciais de Rota e Inventário

### `rota_sc_bauru_route.geojson`
`FeatureCollection` com 2 rotas reais coletadas via OSRM (`scripts/fetch_route_bridges.py`):
- `rota-sc-bauru-sp310-sp225` (173,27 km · 2h 11min · 1.615 vértices) — rota principal via SP-310 → Itirapina → SP-225 → Brotas → Dois Córregos → Jaú → Pederneiras → Bauru.
- `rota-sc-bauru-alt-osrm-1` (159,35 km · 2h 05min · 1.424 vértices) — rota alternativa via SP-310 → Araraquara → SP-255 → Jaú → SP-225 → Bauru.
- Propriedades por Feature: `id`, `nome`, `rota_principal_estudo`, `corredor`, `distancia_km`, `duracao_min`, `duracao_formatada`, `rodovias_detectadas`, `origem`, `destino`, `fonte`, `coletado_em`.

### `rota_sc_bauru_bridges.geojson`
`FeatureCollection` com **39 OAEs** (38 deduplicadas sobre a rota principal SP-310 → SP-225 + 1 marco histórico adjacente no Rio Tietê: Ponte Campos Salles, `adjacente_tiete: true`).
- Propriedades por Feature:
  - Identificação: `id`, `nome`, `rodovia`, `km_rodovia`, `km_rota`, `municipio`, `curso_agua_ou_obstaculo`, `orgao_concessionaria`, `adjacente_tiete`, `pista_dupla`, `pistas_agrupadas_osm`, `osm_ids`
  - Dimensões e estrutura: `extensao_m`, `extensao_osm_m`, `largura_m`, `faixas`, `tipologia_estrutural`, `ano_construcao_ou_duplicacao`, `classe_carga_estimada`, `solucao_adotada_porque`
  - Status & curadoria: `status_projeto` (`"reconstituido"` | `"falta-projeto"` | `"projeto-oficial"`), `nota_sgo_estimada`, `previsao_manutencao`, `confianca_dados` (`"verificado"` | `"estimado_satelite_osm"`), `notas`
  - Visualização 3D / mapa: `lat`, `lon`, `street_view_url`, `satellite_3d_url`

### `dnit_vgeo_vw_oae.geojson`, `dnit_vgeo_vw_oae_resumo.json` e `dnit_vgeo_lite.json`
- Fonte: GeoServer público do DNIT, camada `vgeo:vw_oae` via WFS GetFeature (`8.373` feições).
- `dnit_vgeo_lite.json` (~543 KB): versão compacta para renderização rápida no navegador via Leaflet `L.canvas()` com encoding corrigido (`Pontilhão`, `Túnel`):
  - `total`: `8373`
  - `uf_counts`: contagem por UF extraída do padrão `OAE{BR}{UF}...` (97,5% de correspondência; demais em `N/D`)
  - `tipo_counts`: contagem por `Tipo_OAE` (`Ponte: 5795`, `Viaduto: 1870`, `Pontilhão: 363`, `Ponte de Madeira: 227`, etc.)
  - `points`: array de tuplas `[lat, lon, codigo_oae, uf, br, tipo]`

## 2. Fontes Oficiais e Licitações (PNCP)

### `fontes_oficiais.json`
Array de **36 fontes oficiais** (federais, estaduais e municipais).
- Campos: `id`, `orgao`, `sistema`, `esfera`, `url`, `formatos`, `campos_disponiveis`, `campos_ausentes`, `exige_lai`, `observacoes`.

### `licitacoes_oae_pncp.json` e `licitacoes_oae_pncp_web.json`
- Completo (`5,45 MB`): `metadados` + **2.011 registros reais** do PNCP (`1.080` editais e `931` contratos), sendo `100` registros enriquecidos com anexos, fornecedor e termos aditivos.
- Versão web (`licitacoes_oae_pncp_web.json`, `295 KB`): `metadados`, `resumo` (`total_registros`, `total_editais`, `total_contratos`, `total_enriquecidos`, `top_ufs`, `por_esfera`, `soma_valores_informados_brl`) e `registros` (250 registros selecionados: todos os 100 enriquecidos + 150 top por valor/data).

## 3. Mercado, Colapsos, Academia e Negócio

- `mercado_players.json`: array com **59 organizações** (`categoria`: `construtora`, `projetista`, `especialista`, `concessionaria`) com `nome`, `categoria`, `sede_uf`, `especialidades`, `obras_notaveis`, `perfil_vagas`, `site`.
- `colapsos_brasil.json`: objeto com `resumo_regioes` (22 indicadores com jurisdição separada), `causas_percentuais` (11 linhas de causas/estudos) e `casos_emblematicos` (11 casos verificados).
- `academia_comparativo.json`: objeto com `professores_set_eesc` (47 perfis), `universidades_comparativo` (9 instituições / 46 disciplinas), `bibliografia_por_tema` (`concreto_armado_protendido` com `livros_e_apostilas`+`normas`; `pontes_metalicas_mistas` e `pontes_madeira` com `livros_e_manuais`+`normas`) e `comparativo_materiais` (`sistemas`: 10 sistemas).
- `negocio_modelos.json`: objeto calibrado com `modelos_negocio`, `riscos_mitigacoes` e `comparativo_carreiras`.

## 4. Extensibilidade Unificada (`asset_type`: Pontes → Drenagem)

O modelo de dados relacional em `research/05-negocio-arquitetura-consolidado.md` adota uma tabela raiz geoespacial `infrastructure_assets` em SIRGAS 2000 (`SRID 4674`) com discriminador `asset_type`:
- `"oae_bridge"` → Obras de Arte Especiais (pontes, viadutos, passarelas, pontilhões) vinculadas a `oae_bridge_specs`, `oae_inspections_nbr9452`, `reconstitution_studies`.
- `"oac_drainage"` → Obras de Arte Correntes e Drenagem Urbana/Rodoviária (bueiros BSTC/BSCC, galerias celulares, bacias de detenção, sarjetas e canais) vinculadas a `oac_drainage_specs`, reutilizando `pncp_contracts` e `lai_requests` sem alterar o núcleo geoespacial.
