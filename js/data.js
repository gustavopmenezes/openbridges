// OpenBridges — caminhos e normalizadores dos datasets (único ponto que lê chaves cruas dos JSONs).
// Sem DOM: roda também no Node para conferir chaves contra data/SCHEMA.md.

export const PATHS = {
  bridges: './data/rota_sc_bauru_bridges.geojson',
  route: './data/rota_sc_bauru_route.geojson',
  vgeo: './data/dnit_vgeo_lite.json',
  fontes: './data/fontes_oficiais.json',
  pncp: './data/licitacoes_oae_pncp_web.json',
  players: './data/mercado_players.json',
  colapsos: './data/colapsos_brasil.json',
  academia: './data/academia_comparativo.json',
  negocio: './data/negocio_modelos.json',
};

export const KEYS = {
  bridge: ['id', 'nome', 'rodovia', 'km_rodovia', 'km_rota', 'municipio', 'curso_agua_ou_obstaculo', 'orgao_concessionaria',
    'extensao_m', 'largura_m', 'faixas', 'tipologia_estrutural', 'ano_construcao_ou_duplicacao', 'classe_carga_estimada',
    'status_projeto', 'nota_sgo_estimada', 'previsao_manutencao', 'solucao_adotada_porque', 'confianca_dados',
    'street_view_url', 'satellite_3d_url', 'lat', 'lon', 'notas', 'adjacente_tiete', 'pista_dupla', 'pistas_agrupadas_osm',
    'extensao_osm_m', 'osm_ids'],
  route: ['id', 'nome', 'rota_principal_estudo', 'corredor', 'distancia_km', 'duracao_min', 'duracao_formatada',
    'rodovias_detectadas', 'origem', 'destino', 'fonte', 'coletado_em'],
  vgeo: ['total', 'uf_counts', 'tipo_counts', 'fonte', 'points'],
  fonte: ['id', 'orgao', 'sistema', 'esfera', 'url', 'formatos', 'campos_disponiveis', 'campos_ausentes', 'exige_lai', 'observacoes'],
  pncpTop: ['metadados', 'resumo', 'registros'],
  pncpResumo: ['total_registros', 'total_editais', 'total_contratos', 'total_enriquecidos', 'top_ufs', 'por_esfera', 'soma_valores_informados_brl'],
  pncpRegistro: ['numero_controle_pncp', 'tipo_registro', 'orgao_nome', 'esfera', 'uf', 'municipio', 'titulo', 'objeto',
    'modalidade', 'situacao', 'valor_total_estimado', 'valor_total_homologado', 'valor_global', 'valor_acumulado',
    'data_publicacao_pncp', 'data_vigencia_inicio', 'data_vigencia_fim', 'fornecedor_nome', 'fornecedor_cnpj',
    'link_pncp', 'enriquecido', 'qtd_arquivos', 'qtd_termos_aditivos', 'arquivos'],
  player: ['nome', 'categoria', 'sede_uf', 'especialidades', 'obras_notaveis', 'perfil_vagas', 'site'],
  colapsosTop: ['resumo_regioes', 'causas_percentuais', 'casos_emblematicos'],
  regiao: ['regiao', 'uf', 'ano', 'evento', 'jurisdicao', 'indicador', 'valor', 'o_que_conta', 'fonte', 'url'],
  causa: ['estudo', 'universo', 'causa', 'percentual', 'ano', 'fonte', 'observacao'],
  caso: ['nome', 'data', 'ano', 'uf', 'regiao', 'jurisdicao', 'tipo_dano', 'vitimas', 'causa_apurada', 'fonte', 'url'],
  academiaTop: ['professores_set_eesc', 'universidades_comparativo', 'bibliografia_por_tema', 'comparativo_materiais'],
  professor: ['nome', 'categoria', 'cargo_registrado', 'status', 'relevancia_pontes', 'formacao', 'linhas_pesquisa_registradas',
    'disciplinas', 'ligacao_com_pontes', 'obras_referencia', 'fontes', 'data_consulta'],
  universidade: ['instituicao', 'departamento', 'curso', 'verificacao', 'disciplinas_graduacao', 'pos_graduacao',
    'observacoes', 'fontes', 'professores_referencia', 'laboratorio'],
  disciplina: ['codigo', 'nome', 'carater', 'semestre_ideal', 'carga_horaria_h', 'creditos', 'docentes',
    'oferecimento_verificado', 'ementa_resumo', 'bibliografia_destaque', 'fontes'],
  bib: ['referencia', 'tipo', 'status_verificacao', 'onde_aparece', 'fontes'],
  sistema: ['sistema', 'material', 'faixa_vao_indicativa_m', 'base_da_faixa', 'onde_vence', 'limitacoes',
    'durabilidade_manutencao', 'evidencias', 'fontes'],
  negocioTop: ['modelos_negocio', 'riscos_mitigacoes', 'comparativo_carreiras'],
  modelo: ['id', 'nome', 'icp', 'dor_resolvida', 'preco_mensal_brl', 'preco_descricao', 'ciclo_venda_meses',
    'margem_bruta_pct', 'cac_brl', 'ltv_brl', 'payback_meses', 'capital_inicial_brl', 'receita_ano1_conservador_brl',
    'receita_ano2_conservador_brl', 'receita_ano2_agressivo_brl', 'barreiras_entrada', 'premissas'],
  risco: ['id', 'titulo', 'severidade', 'descricao', 'mitigacao'],
  carreira: ['area', 'junior_clt_brl', 'pleno_brl', 'senior_brl', 'socio_consultor_brl', 'demanda', 'ciclicidade',
    'barreira_tecnica', 'observacao'],
};

/* ------------------------------------------------------------------ helpers */
export function newReport() { return { missing: {}, notes: [] }; }

export function checkKeys(records, keys, label, report) {
  if (!report) return;
  const list = Array.isArray(records) ? records : [records];
  for (const rec of list) {
    if (!rec || typeof rec !== 'object') { report.missing[label + '.<registro inválido>'] = (report.missing[label + '.<registro inválido>'] || 0) + 1; continue; }
    for (const k of keys) {
      if (!(k in rec)) report.missing[`${label}.${k}`] = (report.missing[`${label}.${k}`] || 0) + 1;
    }
  }
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null));
const str = (v) => (v === null || v === undefined ? '' : String(v));
const arr = (v) => (Array.isArray(v) ? v : []);
const norm = (s) => str(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Primeiro inteiro no início de um texto pt-BR ("1.518" → 1518). */
export function parseLeadingInt(s) {
  const m = str(s).match(/^\s*(\d{1,3}(?:\.\d{3})+|\d+)/);
  return m ? Number(m[1].replace(/\./g, '')) : null;
}

/* ------------------------------------------------------------------ pontes da rota */
export const STATUS_KEYS = ['reconstituido', 'falta-projeto', 'projeto-oficial', 'adjacente'];

export function bridgeStatusKey(p) {
  if (p && p.adjacente_tiete === true) return 'adjacente';
  const s = p ? p.status_projeto : '';
  return STATUS_KEYS.includes(s) ? s : 'falta-projeto';
}

export function normalizeBridges(gj, report) {
  const feats = arr(gj && gj.features);
  const props = feats.map((f) => (f && f.properties) || {});
  checkKeys(props, KEYS.bridge, 'bridges', report);
  const items = feats.map((f) => {
    const p = { ...(f.properties || {}) };
    const c = f.geometry && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : [];
    p.lat = num(p.lat) ?? num(c[1]);
    p.lon = num(p.lon) ?? num(c[0]);
    p.km_rota = num(p.km_rota);
    p.extensao_m = num(p.extensao_m);
    p.extensao_osm_m = num(p.extensao_osm_m);
    p.largura_m = num(p.largura_m);
    p.faixas = num(p.faixas);
    p.nota_sgo_estimada = num(p.nota_sgo_estimada);
    p.osm_ids = arr(p.osm_ids);
    p._source = 'curated';
    p._status = bridgeStatusKey(p);
    p._search = norm([p.id, p.nome, p.rodovia, p.km_rodovia, p.municipio, p.curso_agua_ou_obstaculo, p.orgao_concessionaria, p.tipologia_estrutural].join(' '));
    return p;
  }).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  const meta = (gj && gj.metadata) || {};
  return {
    meta,
    items,
    counts: {
      total: items.length,
      naRota: items.filter((b) => !b.adjacente_tiete).length,
      adjacentes: items.filter((b) => b.adjacente_tiete).length,
      verificados: items.filter((b) => b.confianca_dados === 'verificado').length,
      estimados: items.filter((b) => b.confianca_dados === 'estimado_satelite_osm').length,
      reconstituidos: items.filter((b) => b.status_projeto === 'reconstituido').length,
    },
  };
}

/* ------------------------------------------------------------------ rotas */
export function normalizeRoutes(gj, report) {
  const feats = arr(gj && gj.features);
  checkKeys(feats.map((f) => f.properties || {}), KEYS.route, 'route', report);
  const routes = feats.map((f) => ({
    ...(f.properties || {}),
    distancia_km: num(f.properties && f.properties.distancia_km),
    coords: arr(f.geometry && f.geometry.coordinates).filter((c) => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1])),
  }));
  return {
    meta: (gj && gj.metadata) || {},
    routes,
    main: routes.find((r) => r.rota_principal_estudo === true) || routes[0] || null,
    alt: routes.find((r) => r.rota_principal_estudo === false) || null,
  };
}

/* ------------------------------------------------------------------ DNIT VGeo (lite) */
export function normalizeVgeo(raw, report) {
  checkKeys(raw || {}, KEYS.vgeo, 'vgeo', report);
  const pts = arr(raw && raw.points);
  const points = [];
  let bad = 0;
  for (const t of pts) {
    // tupla [lat, lon, codigo_oae, uf, br, tipo]
    if (!Array.isArray(t) || t.length < 6 || !Number.isFinite(t[0]) || !Number.isFinite(t[1])) { bad++; continue; }
    points.push({ lat: t[0], lon: t[1], cod: str(t[2]), uf: str(t[3]) || 'N/D', br: str(t[4]), tipo: str(t[5]) });
  }
  if (bad && report) report.notes.push(`vgeo: ${bad} tuplas inválidas ignoradas`);
  return {
    total: num(raw && raw.total) ?? points.length,
    uf_counts: (raw && raw.uf_counts) || {},
    tipo_counts: (raw && raw.tipo_counts) || {},
    fonte: str(raw && raw.fonte),
    points,
  };
}

/* ------------------------------------------------------------------ fontes oficiais */
export function esferaGrupo(esfera) {
  const e = norm(esfera);
  if (e.startsWith('federal')) return 'Federal';
  if (e.startsWith('estadual')) return 'Estadual';
  if (e.startsWith('municipal')) return 'Municipal';
  if (e.startsWith('nacional')) return 'Nacional (todas as esferas)';
  if (e.includes('conselho') || e.includes('autarquia')) return 'Conselho profissional';
  return 'Outra';
}

export function normalizeFontes(list, report) {
  const items = arr(list);
  checkKeys(items, KEYS.fonte, 'fontes', report);
  return items.map((f) => ({
    ...f,
    formatos: arr(f.formatos),
    campos_disponiveis: arr(f.campos_disponiveis),
    campos_ausentes: arr(f.campos_ausentes),
    exige_lai: f.exige_lai === true,
    _grupo: esferaGrupo(f.esfera),
    _search: norm([f.id, f.orgao, f.sistema, f.esfera, f.observacoes, ...arr(f.campos_disponiveis), ...arr(f.campos_ausentes), ...arr(f.formatos)].join(' ')),
  }));
}

/* ------------------------------------------------------------------ PNCP */
export function pncpValor(r) {
  if (r.tipo_registro === 'contrato') {
    if (num(r.valor_acumulado) !== null && num(r.valor_acumulado) > (num(r.valor_global) || 0)) return { v: num(r.valor_acumulado), label: 'valor acumulado' };
    if (num(r.valor_global) !== null) return { v: num(r.valor_global), label: 'valor global' };
  }
  if (num(r.valor_total_homologado) !== null) return { v: num(r.valor_total_homologado), label: 'homologado' };
  if (num(r.valor_total_estimado) !== null) return { v: num(r.valor_total_estimado), label: 'estimado' };
  if (num(r.valor_global) !== null) return { v: num(r.valor_global), label: 'valor global' };
  return { v: null, label: 'sem valor' };
}

export function normalizePncp(raw, report) {
  checkKeys(raw || {}, KEYS.pncpTop, 'pncp', report);
  const resumo = (raw && raw.resumo) || {};
  checkKeys(resumo, KEYS.pncpResumo, 'pncp.resumo', report);
  const regs = arr(raw && raw.registros);
  checkKeys(regs, KEYS.pncpRegistro, 'pncp.registros', report);
  const registros = regs.map((r) => {
    const val = pncpValor(r);
    return {
      ...r,
      arquivos: arr(r.arquivos).filter((a) => a && typeof a.url === 'string'),
      qtd_arquivos: num(r.qtd_arquivos) ?? 0,
      qtd_termos_aditivos: num(r.qtd_termos_aditivos) ?? 0,
      enriquecido: r.enriquecido === true,
      _valor: val.v,
      _valorLabel: val.label,
      _search: norm([r.numero_controle_pncp, r.orgao_nome, r.uf, r.municipio, r.titulo, r.objeto, r.fornecedor_nome, r.fornecedor_cnpj, r.modalidade].join(' ')),
    };
  });
  return { metadados: (raw && raw.metadados) || {}, resumo, registros };
}

/* ------------------------------------------------------------------ players */
export const PLAYER_CATS = {
  construtora: 'Construtoras',
  projetista: 'Projetistas',
  especialista: 'Especialistas',
  concessionaria: 'Concessionárias',
};

export function normalizePlayers(list, report) {
  const items = arr(list);
  checkKeys(items, KEYS.player, 'players', report);
  return items.map((p) => ({
    ...p,
    especialidades: arr(p.especialidades),
    obras_notaveis: arr(p.obras_notaveis),
    sede_uf: str(p.sede_uf) || 'NI',
    _search: norm([p.nome, p.categoria, p.sede_uf, ...arr(p.especialidades), ...arr(p.obras_notaveis), p.perfil_vagas].join(' ')),
  }));
}

/* ------------------------------------------------------------------ colapsos */
const RS_SERIES = [
  { panel: 'a', match: 'pontes destruidas em rodovia estadual no boletim de setembro', label: 'DAER · boletim 07/09/2023', sub: 'pontes destruídas (estadual)' },
  { panel: 'a', match: 'estruturas que ruiram em rodovias do daer e da egr', label: 'DAER + EGR · ano de 2023', sub: 'estruturas que ruíram (estadual)' },
  { panel: 'a', match: 'pontes danificadas na malha estadual', label: 'DAER · enchente de 2024', sub: 'pontes danificadas (estadual)' },
  { panel: 'a', match: 'travessias seriamente afetadas em rodovias estaduais e federais', label: 'Painel RBS · nov/2024', sub: '10 estaduais + 4 federais' },
  { panel: 'b', match: 'pontes cuja construcao foi autorizada pelo governo federal', label: 'MIDR · abr/2025', sub: 'pontes autorizadas (municipal)' },
  { panel: 'b', match: 'pontes incluidas em planos de trabalho aprovados', label: 'MIDR · nov/2025', sub: 'pontes em planos aprovados' },
  { panel: 'b', match: 'obras de recuperacao em pontes atingidas', label: 'SERS · jul/2026', sub: 'obras de recuperação (mista)' },
];

export function extractRsSeries(regioes) {
  const out = { a: [], b: [] };
  for (const s of RS_SERIES) {
    const rec = regioes.find((r) => str(r.uf) === 'RS' && norm(r.indicador).includes(s.match));
    if (!rec) continue;
    const value = parseLeadingInt(rec.valor);
    if (!Number.isFinite(value)) continue;
    out[s.panel].push({ label: s.label, sub: s.sub, value, rec });
  }
  return out;
}

export function normalizeColapsos(raw, report) {
  checkKeys(raw || {}, KEYS.colapsosTop, 'colapsos', report);
  const regioes = arr(raw && raw.resumo_regioes);
  const causas = arr(raw && raw.causas_percentuais);
  const casos = arr(raw && raw.casos_emblematicos);
  checkKeys(regioes, KEYS.regiao, 'colapsos.resumo_regioes', report);
  checkKeys(causas, KEYS.causa, 'colapsos.causas_percentuais', report);
  checkKeys(casos, KEYS.caso, 'colapsos.casos_emblematicos', report);
  return {
    regioes: regioes.map((r) => ({ ...r, _search: norm([r.regiao, r.uf, r.ano, r.evento, r.jurisdicao, r.indicador, r.valor, r.o_que_conta, r.fonte].join(' ')) })),
    causas: causas.map((c) => ({ ...c, percentual: num(c.percentual) })),
    casos: casos.map((c) => ({ ...c, uf: arr(c.uf).length ? arr(c.uf) : (c.uf ? [str(c.uf)] : []) })).sort((a, b) => str(b.data).localeCompare(str(a.data))),
    rs: extractRsSeries(regioes),
  };
}

/* ------------------------------------------------------------------ academia */
export const PONTE_CODES = ['SET0412', 'SET0622', 'SET0617'];
const HIGHLIGHT_NAMES = ['marcus vinicius filiagi pastore', 'maximiliano malite', 'julio cesar molina', 'mounir khalil el debs', 'toshiaki takeya'];

export function professorGrupo(p) {
  if (p.categoria === 'docente_ativo_set') return 'ativos';
  if (p.categoria === 'citado_no_pedido_sem_vinculo_set') return 'outras';
  return 'aposentados';
}

export const TEMA_LABELS = {
  concreto_armado_protendido: 'Concreto armado e protendido',
  pontes_metalicas_mistas: 'Pontes metálicas e mistas',
  pontes_madeira: 'Pontes de madeira',
};
export const GRUPO_LABELS = {
  livros_e_apostilas: 'Livros e apostilas',
  livros_e_manuais: 'Livros e manuais',
  normas: 'Normas',
};

const UNIV_SHORT = [
  [/^EESC/i, 'EESC-USP'], [/Polit[eé]cnica/i, 'Poli-USP'], [/^UNICAMP/i, 'Unicamp'], [/^UFSCar/i, 'UFSCar'],
  [/^UNESP/i, 'UNESP Bauru'], [/^UFRGS/i, 'UFRGS'], [/^UFRJ/i, 'UFRJ/COPPE'], [/^ETH/i, 'ETH Zürich'], [/^MIT/i, 'MIT'],
];
export function univShort(name) {
  for (const [re, label] of UNIV_SHORT) if (re.test(str(name))) return label;
  return str(name).split(' (')[0];
}

/** Carga horária em disciplinas com "ponte"/"bridge" no nome, separando obrigatória × optativa. */
export function cargaPontes(univ) {
  let obrig = 0, opt = 0;
  for (const d of arr(univ.disciplinas_graduacao)) {
    if (!/\bpontes?\b|bridge/i.test(str(d.nome))) continue;
    if (/c[oó]digo anterior/i.test(str(d.carater))) continue;
    const h = num(d.carga_horaria_h);
    if (!h) continue;
    if (/optativ|eletiv/i.test(str(d.carater))) opt += h; else obrig += h;
  }
  return { obrig, opt, total: obrig + opt };
}

export function normalizeAcademia(raw, report) {
  checkKeys(raw || {}, KEYS.academiaTop, 'academia', report);
  const profs = arr(raw && raw.professores_set_eesc);
  checkKeys(profs, KEYS.professor, 'academia.professores_set_eesc', report);
  const univs = arr(raw && raw.universidades_comparativo);
  checkKeys(univs, KEYS.universidade, 'academia.universidades_comparativo', report);
  univs.forEach((u) => checkKeys(arr(u.disciplinas_graduacao), KEYS.disciplina, 'academia.disciplinas_graduacao', report));

  const professores = profs.map((p) => {
    const codes = arr(p.disciplinas).map((d) => str(d.codigo));
    return {
      ...p,
      formacao: arr(p.formacao),
      linhas_pesquisa_registradas: arr(p.linhas_pesquisa_registradas),
      disciplinas: arr(p.disciplinas),
      obras_referencia: arr(p.obras_referencia),
      fontes: arr(p.fontes),
      _grupo: professorGrupo(p),
      _rel: norm(p.relevancia_pontes),
      _ponteCodes: codes.filter((c) => PONTE_CODES.includes(c)),
      _highlight: HIGHLIGHT_NAMES.includes(norm(p.nome)),
      _search: norm([p.nome, p.cargo_registrado, p.status, p.relevancia_pontes, ...arr(p.linhas_pesquisa_registradas), ...codes, ...arr(p.disciplinas).map((d) => d.nome), p.ligacao_com_pontes].join(' ')),
    };
  });

  const universidades = univs.map((u) => ({
    ...u,
    disciplinas_graduacao: arr(u.disciplinas_graduacao),
    observacoes: arr(u.observacoes),
    professores_referencia: arr(u.professores_referencia),
    fontes: arr(u.fontes),
    _short: univShort(u.instituicao),
    _carga: cargaPontes(u),
  }));

  const bibliografia = [];
  const temas = (raw && raw.bibliografia_por_tema) || {};
  for (const [tema, grupos] of Object.entries(temas)) {
    for (const [grupo, refs] of Object.entries(grupos || {})) {
      checkKeys(arr(refs), KEYS.bib, `academia.bibliografia.${tema}.${grupo}`, report);
      for (const r of arr(refs)) {
        bibliografia.push({
          ...r,
          onde_aparece: arr(r.onde_aparece),
          fontes: arr(r.fontes),
          _tema: tema,
          _temaLabel: TEMA_LABELS[tema] || tema,
          _grupo: grupo,
          _grupoLabel: GRUPO_LABELS[grupo] || grupo,
          _search: norm([r.referencia, r.tipo, r.status_verificacao, ...arr(r.onde_aparece), r.observacoes].join(' ')),
        });
      }
    }
  }

  const mat = (raw && raw.comparativo_materiais) || {};
  const sistemas = arr(mat.sistemas);
  checkKeys(sistemas, KEYS.sistema, 'academia.comparativo_materiais.sistemas', report);
  return {
    professores,
    universidades,
    bibliografia,
    materiais: {
      nota: str(mat.nota_metodologica),
      sistemas: sistemas.map((s) => ({ ...s, evidencias: arr(s.evidencias), fontes: arr(s.fontes) })),
      sintese: arr(mat.sintese),
    },
  };
}

/* ------------------------------------------------------------------ negócio */
export function isValidNegocio(raw) {
  return !!raw && Array.isArray(raw.modelos_negocio) && raw.modelos_negocio.length > 0
    && Array.isArray(raw.riscos_mitigacoes) && Array.isArray(raw.comparativo_carreiras)
    && raw.modelos_negocio.every((m) => m && typeof m.nome === 'string');
}

export function modeloShort(nome) {
  const m = str(nome).match(/^Modelo\s+([A-Z])\s*[·\-–:]\s*([^(]+)/);
  if (!m) return { letra: '', curto: str(nome).slice(0, 24) };
  const words = m[2].trim().split(/\s+/);
  return { letra: m[1], curto: words.slice(0, 2).join(' ') };
}

export function normalizeNegocio(raw, report) {
  checkKeys(raw || {}, KEYS.negocioTop, 'negocio', report);
  const modelos = arr(raw && raw.modelos_negocio);
  const riscos = arr(raw && raw.riscos_mitigacoes);
  const carreiras = arr(raw && raw.comparativo_carreiras);
  checkKeys(modelos, KEYS.modelo, 'negocio.modelos_negocio', report);
  checkKeys(riscos, KEYS.risco, 'negocio.riscos_mitigacoes', report);
  checkKeys(carreiras, KEYS.carreira, 'negocio.comparativo_carreiras', report);
  const sevRank = (s) => ({ critica: 0, alta: 1, media: 2, baixa: 3 }[norm(s)] ?? 4);
  return {
    nota: str(raw && raw.nota_calibracao),
    premissas: str(raw && raw.premissas_gerais),
    modelos: modelos.map((m) => ({ ...m, _short: modeloShort(m.nome) })),
    riscos: riscos.slice().sort((a, b) => sevRank(a.severidade) - sevRank(b.severidade)),
    carreiras,
  };
}

/**
 * Cópia compacta dos números de data/negocio_modelos.json (versão de 01/12/2026),
 * usada só se o arquivo não carregar. A interface avisa quando isto acontece.
 */
export const FALLBACK_NEGOCIO = {
  nota_calibracao: 'Cópia embutida de 01/12/2026 (premissas bootstrap da pesquisa 05). Hipóteses de trabalho, não resultados observados.',
  premissas_gerais: 'Faixas CLT ancoradas em RAIS CBO 2142-05 e Robert Half 2026; valores de sócio/consultor e recortes por área são estimativas calibradas.',
  modelos_negocio: [
    { id: 'modelo-a-saas', nome: 'Modelo A · SaaS Inteligência OAE (PNCP + VGeo/SGE + CRM)', icp: 'Projetistas de OAE, construtoras médias, fornecedores especializados e CAPEX de concessionárias.', dor_resolvida: 'Monitoramento manual e fragmentado de editais e contratos de OAE.', preco_mensal_brl: 1800, preco_descricao: 'R$ 900 a R$ 3.500/mês (ticket médio R$ 1.800/mês)', ciclo_venda_meses: '1–3 meses', margem_bruta_pct: 82, cac_brl: 4500, ltv_brl: 43200, payback_meses: 3, capital_inicial_brl: 35000, receita_ano1_conservador_brl: 180000, receita_ano2_conservador_brl: 480000, receita_ano2_agressivo_brl: 1200000, barreiras_entrada: 'Reconciliação VGeo/SNV × PNCP × ObrasGov e credibilidade técnica.', premissas: 'Retenção média de 24 meses.' },
    { id: 'modelo-b-inspecao', nome: 'Modelo B · Inspeção & Reconstituição As-Built Tech-Enabled (Drone + NBR 9452)', icp: 'Concessionárias, consórcios intermunicipais, prefeituras e grandes projetistas.', dor_resolvida: 'Inspeções NBR 9452 recorrentes e falta de cadastro as-built.', preco_mensal_brl: 32000, preco_descricao: 'R$ 18.000 a R$ 65.000 por OAE complexa ou lote (ticket médio R$ 32.000/lote)', ciclo_venda_meses: '2–5 meses (B2B) / 4–8 meses (B2G)', margem_bruta_pct: 62, cac_brl: 8500, ltv_brl: 128000, payback_meses: 4, capital_inicial_brl: 65000, receita_ano1_conservador_brl: 256000, receita_ano2_conservador_brl: 576000, receita_ano2_agressivo_brl: 1280000, barreiras_entrada: 'Patologia NBR 9452, drone RTK, ART, seguro E&O e acervo CAT/CAO.', premissas: '4 lotes por cliente em 36–48 meses.' },
    { id: 'modelo-c-boutique', nome: 'Modelo C · Escritório Boutique Paramétrico (Pontes Rurais/Municipais + Drenagem/OAC)', icp: 'Prefeituras, consórcios, construtoras médias e pré-fabricadoras.', dor_resolvida: 'Falta de projetos padronizados e orçados para vãos de 10–40 m e OACs.', preco_mensal_brl: 75000, preco_descricao: 'R$ 45.000 a R$ 140.000 por projeto (ticket médio R$ 75.000)', ciclo_venda_meses: '3–6 meses', margem_bruta_pct: 58, cac_brl: 12000, ltv_brl: 190000, payback_meses: 5, capital_inicial_brl: 50000, receita_ano1_conservador_brl: 300000, receita_ano2_conservador_brl: 675000, receita_ano2_agressivo_brl: 1500000, barreiras_entrada: 'Cálculo estrutural + hidráulica/scour, acervo CREA, revisão independente.', premissas: '~2,5 projetos por cliente recorrente.' },
    { id: 'modelo-d-opencore', nome: 'Modelo D · Plataforma Open-Core OpenBridges (Motor de Autoridade + API/Dados + Leads B2B)', icp: 'Seguradoras, fundos de infraestrutura, construtechs, imprensa e universidades.', dor_resolvida: 'Dados públicos dispersos, sem API limpa nem vínculo ativo × licitação.', preco_mensal_brl: 1000, preco_descricao: 'Núcleo gratuito + API/alertas de R$ 600 a R$ 2.500/mês (médio R$ 1.000)', ciclo_venda_meses: '0,5–2 meses', margem_bruta_pct: 88, cac_brl: 1200, ltv_brl: 24000, payback_meses: 2, capital_inicial_brl: 15000, receita_ano1_conservador_brl: 72000, receita_ano2_conservador_brl: 216000, receita_ano2_agressivo_brl: 600000, barreiras_entrada: 'Curadoria técnico-jurídica contínua e reputação aberta.', premissas: 'CAC orgânico via SEO, GitHub e comunidade acadêmica.' },
  ],
  riscos_mitigacoes: [
    { id: 'risco-1', titulo: 'Burocracia e atrasos em licitações B2G (Lei 14.133/2021)', severidade: 'Alta', descricao: 'Editais lentos, impugnações e exigência de acervo CAT/CAO.', mitigacao: 'Começar por clientes B2B privados; no setor público, subcontratação técnica, consórcios e atas de registro de preço.' },
    { id: 'risco-2', titulo: 'Inadimplência e risco político em prefeituras', severidade: 'Alta', descricao: 'Atrasos de 90–180 dias e descontinuidade administrativa.', mitigacao: 'Empenho prévio, faturamento por marcos e contratos lastreados em transferências vinculadas.' },
    { id: 'risco-3', titulo: 'Oligopólio de grandes projetistas e fornecedores', severidade: 'Alta', descricao: 'O topo de pontes complexas é um oligopólio de reputação.', mitigacao: 'Nicho na cauda longa (10–40 m, manutenção regional, OAC) e parceria com as grandes.' },
    { id: 'risco-4', titulo: 'Responsabilidade civil, ART e CREA em estudos reconstituídos', severidade: 'Alta', descricao: 'Ambiguidade entre estudo preliminar e projeto executivo expõe a ações e sanções.', mitigacao: 'Escopo delimitado em contrato e ART, ensaios antes de laudo de capacidade, revisão independente e seguro E&O.' },
    { id: 'risco-5', titulo: 'Instabilidade de APIs e portais públicos', severidade: 'Média', descricao: 'Mudanças silenciosas de esquema, bloqueios HTTP e dupla codificação.', mitigacao: 'ETL idempotente com retry, snapshots versionados e monitoramento de schema.' },
    { id: 'risco-6', titulo: 'Comoditização por IA genérica', severidade: 'Média', descricao: 'IA barateia scrapers simples e rascunhos genéricos.', mitigacao: 'Ativos cumulativos: base reconciliada, respostas LAI, dados de campo e acervo técnico.' },
  ],
  comparativo_carreiras: [
    { area: 'Pontes / OAE', junior_clt_brl: 6800, pleno_brl: 11800, senior_brl: 18500, socio_consultor_brl: 38000, demanda: 'Alta em nicho', ciclicidade: 'Alta', barreira_tecnica: 'Muito alta', observacao: 'Pouca vaga CLT, alta assimetria para quem assina OAE.' },
    { area: 'Estruturas de Edifícios', junior_clt_brl: 6200, pleno_brl: 10800, senior_brl: 16500, socio_consultor_brl: 32000, demanda: 'Alta em volume', ciclicidade: 'Alta', barreira_tecnica: 'Média na entrada', observacao: 'Maior porta de entrada em número de vagas.' },
    { area: 'Geotecnia e Barragens', junior_clt_brl: 6900, pleno_brl: 12500, senior_brl: 19200, socio_consultor_brl: 40000, demanda: 'Seletiva e contínua', ciclicidade: 'Média', barreira_tecnica: 'Muito alta', observacao: 'Nicho parecido com pontes em barreira e teto.' },
    { area: 'Drenagem e Saneamento', junior_clt_brl: 6100, pleno_brl: 10500, senior_brl: 15200, socio_consultor_brl: 26000, demanda: 'Crescente e estável', ciclicidade: 'Baixa a média', barreira_tecnica: 'Média', observacao: 'Menor volatilidade; segunda perna do OpenBridges.' },
    { area: 'Infraestrutura e Concessões', junior_clt_brl: 6700, pleno_brl: 11500, senior_brl: 17900, socio_consultor_brl: 35000, demanda: 'Muito alta', ciclicidade: 'Baixa a média', barreira_tecnica: 'Média em cálculo, alta em gestão', observacao: 'Faixa CLT alinhada ao Robert Half 2026.' },
    { area: 'Construtech e Dados de Engenharia', junior_clt_brl: 7800, pleno_brl: 14500, senior_brl: 22500, socio_consultor_brl: 36000, demanda: 'Crescente em nicho', ciclicidade: 'Baixa ligação fiscal', barreira_tecnica: 'Alta na interseção', observacao: 'CLT acelera mais cedo; teto depende de equity.' },
  ],
};
