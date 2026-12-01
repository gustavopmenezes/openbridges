# Template 03 — Pedido LAI à ARTESP (Fala.SP): OAEs de rodovias concedidas (Eixo SP, Arteris ViaPaulista, CCR, EcoRodovias etc.)

**Por que pedir à ARTESP e não à concessionária:** a concessionária é empresa privada com fins lucrativos e não é sujeito passivo direto da LAI (o art. 2º da LAI só estende a lei a entidades privadas **sem fins lucrativos** que recebem recursos públicos). Quem tem o dever de fiscalizar e de guardar os relatórios que a concessionária entrega é o **poder concedente/agência reguladora**: em SP, a **ARTESP** (autarquia estadual). Os relatórios de inspeção e monitoração de OAEs entregues pela concessionária passam a ser **documentos em poder da agência** e, portanto, informação pública (LAI, art. 4º, II, e art. 7º, II, III e VI — o inciso III cobre expressamente a informação "produzida ou custodiada por pessoa física ou entidade privada decorrente de qualquer vínculo" com o órgão).
**Onde protocolar:** Fala.SP — https://fala.sp.gov.br — órgão: *Agência de Transporte do Estado de São Paulo – ARTESP*. Regras: Decreto estadual 68.155/2023 (20 + 10 dias; recursos nos arts. 19–21).
**Para rodovias federais concedidas** (ex.: BR-116 Via Dutra/CCR RioSP, BR-153 Way153): use o mesmo texto no **Fala.BR** (https://falabr.cgu.gov.br), órgão *ANTT*, trocando a base normativa estadual pelo Decreto 7.724/2012. A ANTT publica no seu CKAN o conjunto "Pontes e similares" das rodovias concedidas (https://dados.antt.gov.br/dataset/pontes-similares), mas em 01/12/2026 o conjunto só continha o **dicionário de dados em PDF**, sem os dados e sem nenhum campo de condição estrutural — vale pedir o arquivo.

> Antes de pedir, confirme no CKAN da ARTESP (https://dadosabertos.artesp.sp.gov.br) se o documento já está publicado. Em 01/12/2026 a busca por "obras de arte", "OAE", "monitoração" e "inspeção" só retornou normas técnicas e o conjunto "Engenharia Digital – BIM", sem relatórios de inspeção.

---

## Texto do pedido

**Assunto:** Relatórios de inspeção/monitoração e cadastro das Obras de Arte Especiais do Lote [NOME DO LOTE / CONCESSIONÁRIA] — rodovia(s) [SP-nnn] — [OAE específica, se houver: km nnn+nnn]

Prezados,

Com fundamento no art. 5º, XXXIII, da Constituição Federal, na Lei federal nº 12.527/2011 e no Decreto estadual nº 68.155/2023, solicito, em formato digital, acesso aos seguintes documentos **em poder da ARTESP**, recebidos da concessionária [NOME] no âmbito do Contrato de Concessão nº [NNN/AAAA] ou produzidos pela própria Agência na fiscalização desse contrato:

1. **Cadastro de OAEs do lote** entregue pela concessionária (identificador, rodovia, km, tipo, extensão, largura, sistema estrutural, ano de construção, coordenadas), na versão mais recente.
2. **Relatórios de inspeção e monitoração de OAEs** (inspeção inicial/cadastral e rotineiras/especiais) entregues à ARTESP nos últimos [5] anos, com a **classificação de condição de cada OAE** (ABNT NBR 9452 ou critério previsto no contrato) e as recomendações de intervenção.
3. **Relatórios de fiscalização da ARTESP** sobre OAEs do lote (vistorias, autos de infração, notificações e termos de ajustamento relacionados a pontes e viadutos) no mesmo período.
4. Para a OAE [km nnn+nnn], se houver obra de recuperação, reforço, alargamento ou substituição: o **projeto aprovado pela ARTESP**, o cronograma previsto e o realizado, e o documento de aceitação/recebimento.

Se algum documento estiver publicado, peço o endereço exato. Se a ARTESP entender que não detém algum item, peço que indique quem o detém e informe a **cláusula contratual** que define a entrega desses relatórios ao poder concedente.

Observo que:
- a fiscalização da concessão é dever do poder concedente (Lei 8.987/1995, arts. 3º, 29, I, e 30), e os documentos recebidos nesse exercício são informação pública;
- não procede a negativa por "segredo industrial" ou "sigilo comercial" (LAI, art. 22) para dados de inspeção de estrutura pública que serve ao tráfego: trata-se de informação sobre a condição de bem reversível ao Estado e sobre a segurança dos usuários, não de método produtivo da empresa nem de informação "cuja divulgação possa representar vantagem competitiva a outros agentes econômicos" (critério usado pelo Decreto federal 7.724/2012, art. 5º, §2º, para informações obtidas por agências reguladoras); se houver trecho de fato protegido, peço cópia com ocultação apenas dessa parte (LAI, art. 7º, §2º);
- os direitos patrimoniais de projetos e estudos de bens reversíveis devem estar previstos no contrato de concessão; o acesso para conhecimento não configura uso econômico (Lei 9.610/1998, arts. 28 e 29).

Atenciosamente,
[NOME] — [e-mail]

---

## Concessões citadas no escopo (conferir lote e contrato no site da ARTESP antes de protocolar)

- **Eixo SP** — concessão do lote Piracicaba–Panorama (contrato assinado com a ARTESP em 2020; a SP-225 está entre as rodovias do lote, segundo a imprensa especializada). Atenção: há no PNCP contrato **do DER-SP** de 2026 para "recuperação de obra de arte especial localizada na SP 225, no km 38+500, no município de Pirassununga" (Olipol Engenharia, R$ 434 mil, com 1 termo aditivo — ver `data/licitacoes_oae_pncp.json`, controle 43052497000102-2-000051/2026). Antes de protocolar, confirme se o km da sua OAE está no trecho concedido (pedido à ARTESP) ou no trecho do DER (pedido ao DER-SP, template 02).
- **Arteris ViaPaulista**, **CCR** (diversos lotes), **EcoRodovias** (diversos lotes).

## Rito recursal

- **SP (ARTESP):** autoridade superior → CGE-SP → CEAI, 10 dias cada (Decreto 68.155/2023, arts. 19–21).
- **Federal (ANTT):** autoridade superior → Diretor-Geral → CGU → CMRI, 10 dias cada (Decreto 7.724/2012, arts. 21, 23 e 24).

## Fontes conferidas (01/12/2026)

- CKAN ARTESP: https://dadosabertos.artesp.sp.gov.br/api/3/action/package_search — HTTP 200, 49 conjuntos.
- CKAN ANTT, conjunto "Pontes e similares": https://dados.antt.gov.br/api/3/action/package_show?id=pontes-similares — HTTP 200; único recurso = dicionário de dados em PDF (campos: concessionária, tipo, nome, ano PNV/SNV, extensão, rodovia/UF, pista, sentido, km e coordenadas iniciais e finais).
