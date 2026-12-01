# Template 01 — Pedido LAI ao DNIT (Fala.BR): projeto, inspeções (SGE, antigo SGO) e custos de uma OAE federal

**Onde protocolar:** Plataforma Fala.BR — https://falabr.cgu.gov.br (tipo de manifestação: *Acesso à Informação*; órgão destinatário: *DNIT – Departamento Nacional de Infraestrutura de Transportes*).
**Quem pode pedir:** qualquer pessoa física ou jurídica (Lei 12.527/2011, art. 10). Não é preciso dizer por quê (art. 10, §3º).
**Prazo de resposta:** imediato ou até 20 dias, prorrogável por mais 10 com justificativa (LAI, art. 11, §§1º e 2º; Decreto 7.724/2012, arts. 15 e 16).

> Antes de protocolar, preencha os campos `[...]`. Use **um pedido por OAE** (ou por contrato): pedidos "genéricos" ou "desproporcionais" podem ser negados (Decreto 7.724/2012, art. 13). Peça **documentos que já existem**, não análises novas (art. 13, III). Para localizar a OAE use o código SGO e as coordenadas da camada pública `vgeo:vw_oae` do DNIT (ver `data/dnit_vgeo_vw_oae.geojson`).

---

## Texto do pedido (copiar e colar no Fala.BR)

**Assunto:** Acesso a documentos técnicos da Obra de Arte Especial [NOME/DESCRIÇÃO] — BR-[NNN]/[UF], km [NNN,NNN] — Código SGO [NNNNNN] / Código OAE [OAEnnnUU...]

Prezados,

Com fundamento no art. 5º, XXXIII, da Constituição Federal, nos arts. 6º, 7º, 8º, 10 e 11 da Lei nº 12.527/2011 (LAI) e no Decreto nº 7.724/2012, solicito acesso, **em formato digital** (LAI, art. 11, §5º — a informação armazenada em formato digital é fornecida nesse formato), aos seguintes documentos **já existentes** relativos à Obra de Arte Especial identificada acima (ponte/viaduto sobre [RIO/OBSTÁCULO], município de [MUNICÍPIO]/[UF]):

1. **Cadastro e inspeções (SGE — Sistema de Gerenciamento de Estruturas, sucessor do SGO/SGO Web):** ficha cadastral da OAE (Anexo A da Norma DNIT 010/2024-PRO) e os relatórios das inspeções cadastrais, rotineiras, especiais, extraordinárias e intermediárias realizadas nos últimos [10] anos, incluindo a **nota de condição (1 a 5)** atribuída em cada inspeção e a nota final calculada pelo SGE (critérios da Norma DNIT 010/2024-PRO, da anterior 010/2004-PRO e da ABNT NBR 9452), com fotos e croquis anexos.
2. **Projeto:** projeto básico e/ou executivo da OAE (original e de eventuais intervenções de recuperação, reforço ou alargamento), incluindo pranchas, memorial descritivo, memória de cálculo estrutural, especificações e o trem-tipo/classe de projeto adotado — nos formatos em que estiverem arquivados (PDF, DWG/DXF, IFC/BIM).
3. **Intervenções e custos:** relação dos contratos (número, empresa, objeto, valor inicial, aditivos e valor final, datas de início e término previstas e efetivas) que executaram serviços nesta OAE, com as **medições** e o **termo de recebimento** das obras, quando houver; e, se a OAE estiver em programa do DNIT (PROARTE, CREMA, manutenção), o documento que a inclui no programa.
4. **Anotações de Responsabilidade Técnica (ART)** do projeto, da execução e das inspeções acima, **com tarjamento apenas de dados pessoais** (CPF, endereço, telefone), nos termos do art. 31 da LAI e da Lei 13.709/2018 (LGPD).

Caso algum documento esteja disponível em transparência ativa (PNCP, SEI público, portal do DNIT), peço que seja **indicado o endereço exato** (LAI, art. 11, §6º). Caso o DNIT não detenha algum item, peço que indique o órgão ou entidade que o detém (LAI, art. 11, §1º, III).

Esclareço, desde já, que:

- **Não há impedimento por direito autoral.** Os direitos patrimoniais sobre projetos e serviços técnicos contratados pela Administração são cedidos a ela (Lei 14.133/2021, art. 93; Lei 8.666/1993, art. 111, para contratos anteriores), de modo que a cópia fornecida por dever legal de transparência não depende de autorização de terceiro. Os direitos morais do autor (Lei 9.610/1998, art. 24) são preservados com a indicação de autoria.
- **Informações parcialmente sigilosas** devem ser fornecidas com ocultação apenas da parte sigilosa (LAI, art. 7º, §2º — "certidão, extrato ou cópia com ocultação da parte sob sigilo"). Eventual sigilo com base no art. 23 da LAI exige **classificação formal prévia** (LAI, arts. 24, 27 e 28; Decreto 7.724/2012, arts. 30 e 31 — Termo de Classificação de Informação), cuja existência, número e data peço que sejam informados.
- Em caso de negativa total ou parcial, peço o **inteiro teor da decisão**, a indicação da autoridade competente para o recurso e o prazo (LAI, art. 11, §4º; Decreto 7.724/2012, art. 19).

Atenciosamente,
[NOME COMPLETO] — [e-mail] (identificação conforme LAI, art. 10)

---

## Checklist de protocolo

- [ ] Um pedido por OAE ou contrato; código SGO, BR/UF/km e coordenadas preenchidos.
- [ ] Guardar o NUP (número do protocolo) e a data. Prazo final = data + 20 dias (+10 se prorrogado com justificativa).
- [ ] Se vier resposta "genérica/desproporcional": reformular em itens menores e citar o art. 13, parágrafo único, do Decreto 7.724 (o órgão deve indicar onde estão os dados).
- [ ] Negativa ou resposta incompleta → usar `04-recurso-lai-direito-autoral.md`.

## Rito recursal federal (Decreto 7.724/2012)

| Instância | Para quem | Prazo do cidadão | Prazo de resposta | Base |
|---|---|---|---|---|
| 1ª | Autoridade hierarquicamente superior à que negou | 10 dias da ciência | 5 dias | LAI art. 15; Dec. 7.724 art. 21 |
| 2ª | Autoridade máxima do órgão (Diretor-Geral do DNIT) | 10 dias | 5 dias | Dec. 7.724 art. 21, par. único |
| 3ª | Controladoria-Geral da União (CGU) | 10 dias | 5 dias | LAI art. 16; Dec. 7.724 art. 23 |
| 4ª | Comissão Mista de Reavaliação de Informações (CMRI) | 10 dias | conforme regimento da CMRI | LAI arts. 16 §3º e 35; Dec. 7.724 art. 24 |
| Omissão | Reclamação à autoridade de monitoramento da LAI no órgão (LAI art. 40) | a partir de 30 dias do pedido sem resposta; prazo de 10 dias | 5 dias | Dec. 7.724 art. 22 |

## Fontes conferidas (01/12/2026)

- Camada pública de OAEs do DNIT: `https://servicos.dnit.gov.br/dnitgeo/geoserver/vgeo/ows?service=WFS&request=GetFeature&typeNames=vgeo:vw_oae&outputFormat=application/json` (8.373 OAEs; campos: código OAE, código SGO, tipo, lat/long, ângulo, datas).
- Fala.BR: `https://falabr.cgu.gov.br` (HTTP 200 em 01/12/2026).
- Acórdão TCU 725/2012-Plenário, item 9.1.1 (determina inventário completo e atualizado do SGO) e Acórdão 1185/2020-Plenário, item 9.2.1 (DNIT deve informar em relatório de gestão o total de OAEs, o total cadastrado no SGO e o total classificado como problemático ou crítico) — úteis para mostrar que os dados pedidos existem e são de interesse público.
