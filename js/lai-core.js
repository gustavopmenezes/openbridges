// OpenBridges — núcleo do gerador LAI: separa o texto do pedido, preenche placeholders, sugere modelo.
// Sem DOM: testável no Node.

export const LAI_TEMPLATES = {
  '01': { file: './templates-lai/01-fala-br-dnit-projeto-sgo.md', label: 'DNIT · Fala.BR', slug: 'dnit-fala-br' },
  '02': { file: './templates-lai/02-sic-sp-der-sp-oae.md', label: 'DER-SP · Fala.SP', slug: 'der-sp-fala-sp' },
  '03': { file: './templates-lai/03-sic-sp-artesp-concessionaria.md', label: 'ARTESP · Fala.SP', slug: 'artesp-fala-sp' },
  '04': { file: './templates-lai/04-recurso-lai-direito-autoral.md', label: 'Recurso LAI', slug: 'recurso-lai' },
};

export const EMPTY_FIELDS = {
  nome: '', rodovia: '', km: '', municipio: '', uf: '', obstaculo: '', orgao: '',
  codigoOae: '', sgo: '', lat: '', lon: '', contrato: '',
  nup: '', dataDecisao: '', instancia: '', documentos: '', requerente: '', email: '', local: '',
};

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const clean = (s) => String(s ?? '').trim();

/** Separa cabeçalho (como protocolar), corpo ("Texto do pedido/recurso") e anexos (checklist, ritos). */
export function splitTemplate(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const hIdx = lines.findIndex((l) => /^##\s+Texto do (pedido|recurso)/i.test(l));
  if (hIdx < 0) return { title: '', header: String(md || ''), body: '', after: '' };
  let end = lines.findIndex((l, i) => i > hIdx && /^---\s*$/.test(l));
  if (end < 0) end = lines.length;
  const titleLine = lines.find((l) => /^#\s+/.test(l)) || '';
  const headerLines = lines.slice(0, hIdx).filter((l) => l !== titleLine);
  while (headerLines.length && /^(---\s*|\s*)$/.test(headerLines[headerLines.length - 1])) headerLines.pop();
  return {
    title: titleLine.replace(/^#\s+/, '').trim(),
    header: headerLines.join('\n').trim(),
    body: lines.slice(hIdx + 1, end).join('\n').trim(),
    after: lines.slice(end + 1).join('\n').trim(),
  };
}

/** Modelo 04: separa a introdução, os blocos opcionais (### Bloco X) e o pedido final. */
export function parseBlocks(body) {
  const lines = String(body || '').split('\n');
  const intro = [];
  const sections = [];
  let cur = null;
  for (const l of lines) {
    const m = l.match(/^###\s+(.*)$/);
    if (m) {
      cur = { title: m[1].trim(), lines: [] };
      const k = cur.title.match(/^Bloco\s+([A-Z0-9]+)/i);
      cur.key = k ? k[1].toUpperCase() : null;
      sections.push(cur);
      continue;
    }
    (cur ? cur.lines : intro).push(l);
  }
  return {
    intro: intro.join('\n').trim(),
    sections: sections.map((s) => ({ key: s.key, title: s.title, text: s.lines.join('\n').trim() })),
  };
}

export function kmLabel(km) {
  const k = clean(km);
  if (!k) return '';
  return /^km\b/i.test(k) ? k : `km ${k}`;
}

export function coordText(f) {
  const lat = Number(String(f.lat).replace(',', '.'));
  const lon = Number(String(f.lon).replace(',', '.'));
  if (!clean(f.lat) || !clean(f.lon) || !Number.isFinite(lat) || !Number.isFinite(lon)) return '';
  return `coordenadas aproximadas ${lat.toFixed(6)}, ${lon.toFixed(6)} (WGS84/SIRGAS 2000)`;
}

function munUf(f) {
  const mun = clean(f.municipio), uf = clean(f.uf).toUpperCase();
  if (!mun && !uf) return '';
  return `${mun || '[MUNICÍPIO]'}/${uf || '[UF]'}`;
}

function signature(f) {
  if (!clean(f.requerente) && !clean(f.email)) return '';
  return `${clean(f.requerente) || '[NOME]'} — ${clean(f.email) || '[e-mail]'}`;
}

function identification(f) {
  const parts = [];
  if (clean(f.nome)) parts.push(clean(f.nome));
  const road = [clean(f.rodovia), kmLabel(f.km)].filter(Boolean).join(', ');
  if (road) parts.push(road);
  if (munUf(f)) parts.push(munUf(f));
  const c = coordText(f);
  if (c) parts.push(c);
  if (clean(f.codigoOae)) parts.push(`Código OAE ${clean(f.codigoOae)}`);
  return parts.join(' — ');
}

function rules(id, f, opts) {
  const km = kmLabel(f.km);
  const coord = coordText(f);
  const ident = identification(f);
  const sig = signature(f);
  switch (id) {
    case '01': {
      const mu = munUf(f);
      return [
        ['[NOME/DESCRIÇÃO]', clean(f.nome)],
        ['BR-[NNN]/[UF]', clean(f.rodovia) ? `${clean(f.rodovia)}/${clean(f.uf).toUpperCase() || '[UF]'}` : (clean(f.uf) ? `BR-[NNN]/${clean(f.uf).toUpperCase()}` : '')],
        ['km [NNN,NNN]', km],
        ['Código SGO [NNNNNN]', clean(f.sgo) ? `Código SGO ${clean(f.sgo)}` : ''],
        ['Código OAE [OAEnnnUU...]', clean(f.codigoOae) ? `Código OAE ${clean(f.codigoOae)}` : ''],
        ['[RIO/OBSTÁCULO]', clean(f.obstaculo)],
        ['[MUNICÍPIO]/[UF]', (mu || coord) ? [mu || '[MUNICÍPIO]/[UF]', coord].filter(Boolean).join('; ') : ''],
        ['[10]', '10'],
        ['[NOME COMPLETO] — [e-mail]', sig ? sig.replace('[NOME]', '[NOME COMPLETO]') : ''],
      ];
    }
    case '02':
      return [
        ['[OPÇÃO A: malha inteira / OPÇÃO B: OAE específica]', opts.escopo === 'A' ? 'malha inteira' : (clean(f.nome) ? `OAE específica — ${clean(f.nome)}` : 'OAE específica')],
        ['[nome/rodovia SP-nnn/km nnn+nnn/município]', ident],
        ['[NOME] — [e-mail]', sig],
      ];
    case '03':
      return [
        ['[NOME DO LOTE / CONCESSIONÁRIA]', clean(f.orgao)],
        ['rodovia(s) [SP-nnn]', clean(f.rodovia) ? `rodovia(s) ${clean(f.rodovia)}` : ''],
        ['[OAE específica, se houver: km nnn+nnn]', (clean(f.nome) || km) ? [clean(f.nome), km].filter(Boolean).join(', ') : ''],
        ['concessionária [NOME]', clean(f.orgao) ? `concessionária ${clean(f.orgao)}` : ''],
        ['Contrato de Concessão nº [NNN/AAAA]', clean(f.contrato) ? `Contrato de Concessão nº ${clean(f.contrato)}` : ''],
        ['últimos [5] anos', 'últimos 5 anos'],
        ['Para a OAE [km nnn+nnn]', (clean(f.nome) || km) ? `Para a OAE ${[clean(f.nome), km, coord].filter(Boolean).join(', ')}` : ''],
        ['[NOME] — [e-mail]', sig],
      ];
    case '04':
      return [
        ['[NNNNN.NNNNNN/AAAA-NN]', clean(f.nup)],
        ['decisão de [DATA]', clean(f.dataDecisao) ? `decisão de ${clean(f.dataDecisao)}` : ''],
        ['[autoridade hierarquicamente superior / dirigente máximo / CGU / CGE-SP]', clean(f.instancia)],
        ['[listar: projeto executivo, relatórios de inspeção etc.]', clean(f.documentos)],
        ['da OAE [identificação]', ident ? `da OAE ${ident}` : ''],
        ['[Local], [data].', `${clean(f.local) || '[Local]'}, ${opts.today || '[data]'}.`],
        ['[NOME] — [e-mail]', sig],
      ];
    default:
      return [];
  }
}

/** Markdown → texto simples para protocolo. */
export function mdToPlain(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/^###\s+(.*)$/gm, (_, t) => t.toUpperCase())
    .replace(/^#{1,2}\s+/gm, '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g, '$1$2')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\[([^\]\n]+)\]\((https?:[^)\s]+)\)/g, '$1 ($2)')
    .replace(/^>\s?/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const PLACEHOLDER_RE = /\[[^\]\n]{1,90}\]/g;

/**
 * Monta o texto final do modelo `id` a partir do corpo Markdown.
 * opts: { escopo: 'A'|'B' (modelo 02), blocos: ['A','B',…] (modelo 04), today: 'dd/mm/aaaa' }
 * Retorna { text, placeholders }.
 */
export function fillTemplate(id, body, fields = {}, opts = {}) {
  const f = { ...EMPTY_FIELDS, ...fields };
  let text = String(body || '');
  if (id === '02') {
    if (opts.escopo === 'A') text = text.replace(/\*\*Opção B[\s\S]*?(?=\n\s*Se parte da informação)/, '');
    else text = text.replace(/\*\*Opção A[\s\S]*?(?=\*\*Opção B)/, '');
  }
  if (id === '04') {
    const { intro, sections } = parseBlocks(text);
    const chosen = new Set((opts.blocos && opts.blocos.length ? opts.blocos : ['A']).map((b) => String(b).toUpperCase()));
    const parts = [intro];
    for (const s of sections) {
      if (s.key && !chosen.has(s.key)) continue;
      parts.push(`### ${s.title}\n\n${s.text}`);
    }
    text = parts.join('\n\n');
  }
  for (const [find, value] of rules(id, f, opts)) {
    if (value) text = text.split(find).join(value);
  }
  const plain = mdToPlain(text);
  const placeholders = plain.match(PLACEHOLDER_RE) || [];
  return { text: plain, placeholders };
}

/* ------------------------------------------------------------------ dados da ponte → campos */
const CONCESSIONARIAS = ['Eixo SP', 'Arteris ViaPaulista', 'ViaRondon', 'EcoNoroeste', 'Entrevias', 'Motiva', 'CCR', 'EcoRodovias', 'EPR', 'Way153', 'Rota de Santa Maria', 'CART'];

export function extractKm(kmRodovia) {
  const m = String(kmRodovia || '').match(/km\s*(~?)\s*(\d+(?:[.,+]\d+)?)/i);
  return m ? `${m[1]}${m[2]}` : '';
}

export function cleanRodovia(r) {
  const s = String(r || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return s || String(r || '').trim();
}

/** Concessionária citada primeiro no texto do órgão (ex.: "ViaRondon (...) / ... Eixo SP" → ViaRondon). */
export function concessionariaFrom(orgao) {
  const o = String(orgao || '').toLowerCase();
  let best = '', bestIdx = Infinity;
  for (const c of CONCESSIONARIAS) {
    const i = o.indexOf(c.toLowerCase());
    if (i >= 0 && i < bestIdx) { best = c; bestIdx = i; }
  }
  return best;
}

export function fieldsFromCurated(b) {
  const conc = concessionariaFrom(b.orgao_concessionaria);
  return {
    nome: clean(b.nome),
    rodovia: cleanRodovia(b.rodovia),
    km: extractKm(b.km_rodovia),
    municipio: clean(b.municipio),
    uf: 'SP', // toda a base curada (rota São Carlos → Bauru e Tietê) está em SP
    obstaculo: clean(b.curso_agua_ou_obstaculo),
    orgao: conc || clean(b.orgao_concessionaria),
    lat: Number.isFinite(b.lat) ? b.lat.toFixed(6) : '',
    lon: Number.isFinite(b.lon) ? b.lon.toFixed(6) : '',
    _orgaoCompleto: clean(b.orgao_concessionaria),
  };
}

export function fieldsFromVgeo(p) {
  return {
    nome: `${clean(p.tipo) || 'OAE'} federal ${clean(p.cod)}`.trim(),
    rodovia: p.br ? `BR-${clean(p.br)}` : '',
    uf: clean(p.uf) === 'N/D' ? '' : clean(p.uf),
    orgao: 'DNIT',
    codigoOae: clean(p.cod),
    lat: Number.isFinite(p.lat) ? p.lat.toFixed(6) : '',
    lon: Number.isFinite(p.lon) ? p.lon.toFixed(6) : '',
  };
}

export function fieldsFromOsm(item) {
  const t = item.tags || {};
  const ref = clean(t.ref).replace(/;/g, ' / ');
  const out = {
    nome: clean(item.name) || `${item.tipo || 'Ponte'} sem nome no OpenStreetMap`,
    rodovia: ref,
    orgao: clean(t.operator),
    lat: Number.isFinite(item.lat) ? item.lat.toFixed(6) : '',
    lon: Number.isFinite(item.lon) ? item.lon.toFixed(6) : '',
  };
  if (item.dnit) {
    out.codigoOae = clean(item.dnit.cod);
    out.uf = clean(item.dnit.uf) === 'N/D' ? '' : clean(item.dnit.uf);
    out.orgao = out.orgao || 'DNIT';
    if (!out.rodovia && item.dnit.br) out.rodovia = `BR-${item.dnit.br}`;
  }
  return out;
}

/** Escolhe o modelo mais provável pelo órgão, rodovia e código DNIT. */
export function suggestTemplate(f) {
  const org = norm(f.orgao) + ' ' + norm(f._orgaoCompleto);
  const rod = norm(f.rodovia);
  if (clean(f.codigoOae) || /\bdnit\b/.test(org)) return '01';
  if (CONCESSIONARIAS.some((c) => org.includes(norm(c))) || /concession/.test(org)) return '03';
  if (/\bder\b|der-sp/.test(org)) return '02';
  if (/\bbr-?\d/.test(rod) && !/\b(sp|rs|mg|pr|sc|go|ba|pe)-?\d/.test(rod)) return '01';
  return '02';
}

/** Aviso contextual quando o modelo não casa 100% com a ponte. */
export function templateNote(id, f) {
  const uf = clean(f.uf).toUpperCase();
  const org = norm(f.orgao) + ' ' + norm(f._orgaoCompleto);
  if ((id === '02' || id === '03') && uf && uf !== 'SP') {
    return `Este modelo foi escrito para São Paulo (Fala.SP, Decreto 68.155/2023). Para ${uf}, protocole no SIC estadual e troque a base normativa estadual.`;
  }
  if (id === '02' && /prefeitura|municipal|emdurb/.test(org)) {
    return 'OAE municipal: protocole no e-SIC da prefeitura, usando este texto como base e citando o decreto municipal de acesso à informação (ou a própria LAI).';
  }
  if (id === '01' && /\bsp-\d/.test(norm(f.rodovia)) && !clean(f.codigoOae)) {
    return 'Rodovia estadual: confirme se a OAE está na malha federal (DNIT). Em SP, rodovia concedida vai à ARTESP (modelo 03) e não concedida ao DER-SP (modelo 02).';
  }
  return '';
}
