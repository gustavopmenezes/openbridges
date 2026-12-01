# Frente 2 — Mercado de OAE, carreira e colapsos

Pesquisa fechada em 1º de dezembro de 2026. Escopo: volume de investimento em pontes e obras de arte especiais (OAEs), quem executa e quem projeta, carreira comparada com outros futuros da engenharia civil, e colapsos no Rio Grande do Sul, no Sul e no resto do país.

Dados estruturados:

- [data/mercado_players.json](C:\dev\openbridges\data\mercado_players.json) — 59 organizações
- [data/colapsos_brasil.json](C:\dev\openbridges\data\colapsos_brasil.json) — 22 indicadores regionais, 11 linhas de causa, 11 casos

Nenhum número abaixo é série oficial de “mercado de pontes”. Onde a frase é estimativa, ela diz isso.

## 1. Mercado

### 1.1 Envelopes verificados, que não podem ser somados

Cada linha é um pote diferente. Somar produz bilhão duplo.

| Pote | Número | O que é | O que não é | Fonte |
| --- | --- | --- | --- | --- |
| Novo PAC, eixo Rodovias | R$ 184,3 bi no programa; R$ 94,2 bi em 2023–2026 e R$ 90,1 bi depois de 2026 | Duplicação, construção, manutenção, estudo e concessão rodoviária | Linha só de ponte | Casa Civil, página Rodovias do Novo PAC, consultada em 01/12/2026, corte até mar/2026. https://www.gov.br/casacivil/pt-br/novopac/transporte-eficiente-e-sustentavel/rodovias |
| Leilões rodoviários 2023–mar/2026 | 21 leilões, mais de 10,3 mil km, R$ 233 bi previstos, dos quais R$ 140 bi de CAPEX e R$ 93 bi de OPEX | Contrato inteiro, em geral 30 anos | Gasto anual, e não é só OAE | Mesma página da Casa Civil |
| ANTT, novembro de 2026 | Cerca de R$ 100 bi já contratados em rodovias e ferrovias para os quatro anos seguintes; cerca de um quarto de R$ 400 bi “em contratação” | Investimento contratado a executar, modal rodoviário e ferroviário juntos | OAE | ANTT, 26/11/2026. https://www.gov.br/antt/pt-br/assuntos/ultimas-noticias-antt/antt-preve-r-100-bilhoes-em-investimentos-em-rodovias-e-ferrovias-nos-proximos-quatro-anos |
| ANTT, ano de 2025 | Concessionárias investiram R$ 7,51 bi; 31 contratos ativos; 15.817,61 km; receita tarifária R$ 9,42 bi | CAPEX executado na malha federal concedida | Parcela de ponte | Relatório de gestão 2025, citado por Carta de Logística, 06/05/2026 |
| Orçamento federal de transportes | 2022: R$ 8 bi. 2023: R$ 14,44 bi em rodovia federal. 2024: anúncio de R$ 24 bi em infraestrutura de transportes | Rodovia e, em 2024, também ferrovia | OAE | Secom, 08/07/2024. https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2024/07/governo-federal-vai-investir-r-24-bilhoes-na-infraestrutura-de-transportes-do-pais-em-2024-aumento-de-quase-200-em-relacao-a-2022 |
| CNT | Pesquisa 2025: R$ 101,10 bi. Pesquisa 2026: R$ 105,9 bi | Necessidade de reconstrução, restauração e manutenção da malha pesquisada | Orçamento, e não é ponte | CNN Brasil, 17/12/2025; Valor, 09/11/2026 |
| Engenharia, não só ponte | 190 maiores empresas faturaram R$ 143,81 bi em 2024; as 100 maiores construtoras, R$ 82,61 bi. IBGE PAIC 2024: receita bruta da construção R$ 577,2 bi | Setor inteiro | Market share de OAE | Revista O Empreiteiro, 18/12/2025; IBGE, PAIC 2024 |
| Rio Grande do Sul, pico | Ver seção 4 | Reconstrução de desastre | Ano normal | Várias, abaixo |

Lançamento original do Novo PAC, agosto de 2023: R$ 280 bi para rodovias e ferrovias, dos quais R$ 185,8 bi em rodovias (R$ 73 bi públicos e R$ 112,8 bi privados). Fonte: O Dia, 17/08/2023, a partir do anúncio do governo. O card atual da Casa Civil, de R$ 184,3 bi só em rodovias, é a revisão viva do programa, não um segundo pacote.

### 1.2 Estoque e manutenção federal

O DNIT administra cerca de 6 mil OAEs; 85% são pontes e viadutos (nota de 04/09/2026). Outra nota, de 16/04/2026, fala em mais de 5,8 mil estruturas cobertas pelo PROARTE ampliado. As duas frases descrevem o mesmo estoque federal, com arredondamentos diferentes. Esse estoque não inclui rodovia concedida, estadual nem municipal. Não há, nas fontes desta rodada, um censo nacional único de pontes.

O PROARTE é o programa de manutenção, reabilitação e recuperação desse estoque não concedido. A Instrução Normativa nº 2, de 5 de março de 2026, separa PROARTE Manutenção, Reabilitação e Recuperação, e inclui ponte, viaduto, passarela, ponte semipermanente, contenção, túnel e estaiada. Não se aplica a rodovia estadual nem a trecho concedido.

A ordem de grandeza do contrato rotineiro, lida em notas do próprio DNIT:

- Noroeste do RS, 2025: 43 pontes e 10 viadutos, cerca de R$ 3 milhões.
- Espírito Santo, 2025: 63 estruturas, cerca de R$ 5,8 milhões.
- Paraná, contrato concluído em fev/2025: 35 estruturas, cerca de R$ 8,5 milhões.
- BR-210/RR, obra nova de cinco OAEs no lugar de ponte de madeira: mais de R$ 56 milhões, Novo PAC, até o início de 2027.
- BR-158/PA, cinco pontes: R$ 28,7 milhões.
- Ponte do Rio Araguaia, Xambioá–São Geraldo do Araguaia: R$ 233,2 milhões (Secom, 2024).
- Ponte JK nova, depois do colapso: CNN citou R$ 171,9 milhões; a nota emergencial do DNIT em dez/2024 falava em mais de R$ 100 milhões.

Manutenção de dezenas de OAEs cabe em poucos milhões. Ponte grande nova cabe em uma ou duas centenas de milhões. Duplicação de serra, como o contorno de Florianópolis (50 km, 4 túneis, 7 pontes duplicadas, R$ 3,9 bi), mistura pavimento, túnel e OAE num número só.

### 1.3 Banda de mercado, com o método à vista

Não existe série do DNIT, da ANTT, da CNT, do SINICON nem do IBGE que isole o investimento anual em construção nova e reabilitação de pontes.

Estimativa desta pesquisa, ano sem catástrofe climática nacional: **R$ 3 a 8 bilhões por ano** em obra de ponte e OAE rodoviária (nova, alargamento, reforço e manutenção relevante), somando a parcela de OAE do investimento público federal, a parcela de OAE do CAPEX de concessão e uma fatia estadual. Projeto, protensão e aparelho de apoio estão dentro dessa obra, não por cima.

Método, de propósito largo:

1. O CAPEX rodoviário federal recente está na casa de R$ 14 bi a R$ 24 bi por ano, conforme a linha da Secom. A OAE é um pedaço disso, grande em serra e travessia urbana e pequeno em restauração de pavimento no plano.
2. O CAPEX executado pelas concessionárias federais em 2025 foi R$ 7,51 bi, também só em parte OAE.
3. Uma fatia de engenharia de 8% a 15% desses dois potes, mais estados, cai na banda de R$ 3 bi a R$ 8 bi. Os 8% a 15% não são estatística publicada. São leitura de composição de obra: duplicação em terreno difícil carrega viaduto; restauração de pista quase não carrega.

O que fica fora da banda, de propósito: saneamento, ferrovia, edifício, o R$ 101 bi da CNT (necessidade, não desembolso) e o R$ 577 bi do IBGE.

Ano de pico, 2024–2026, por causa do Rio Grande do Sul: a banda nacional ganha um extra da mesma ordem de grandeza. Em 9 de maio de 2024 o governo gaúcho estimou R$ 3,609 bilhões só para reconstruir pontes, dentro de um pacote então falado em quase R$ 19 bilhões (UOL). Isso foi estimativa no meio da enchente, não medição de obra pronta. O Ministério dos Transportes assegurou R$ 2,9 bilhões para a reconstrução de transportes no estado em 2024 (Agência Gov, 26/12/2024), número de rodovia, não de ponte. A Defesa Civil federal, em dois anos, aplicou R$ 449,8 milhões em recuperação de pontes, fora o DNIT (SERS, via Sul21, 24/07/2026).

Plurianual, sem transformar em precisão falsa: o Novo PAC de rodovias (R$ 184,3 bi) e o CAPEX dos leilões de 2023–mar/2026 (R$ 140 bi ao longo dos contratos) são os dois tetos onde a OAE nova mora. A parte que vira ponte não está destacada no card.

### 1.4 Market share

Não há Herfindahl público de OAE. O que dá para dizer com fonte:

- No ranking geral de construtoras de 2024 (O Empreiteiro, dez/2025), a OEC lidera. Acciona é a segunda e OHL a terceira. O topo do faturamento de engenharia já não é só o clube antigo da construção pesada brasileira. Esse ranking não separa ponte de pavimento, metro ou saneamento.
- Depois da Lava Jato, a obra grande de rodovia migrou para o CAPEX da concessionária. Quem compra inspeção e reforço todo ano é Motiva (ex-CCR), EcoRodovias, Arteris, EPR, Eixo SP, Entrevias e CART. A empreiteira entra como contratada desse CAPEX ou de lote do DNIT.
- Projeto de ponte é oligopólio de reputação, não de receita publicada. Poucas dezenas de escritórios assinam OAE grande. O XVII CBPE (14 e 15 de maio de 2026, Espaço APAS, São Paulo, cerca de 420 pessoas) mostrou quem paga a mesa: Ecopontes e Gerdau na platina; ArcelorMittal/Belgo, BIM Works, Midas e MC-Bauchemie no ouro; ABCIC, Alzata, DYWIDAG, Multiplus, Orguel, Protende ABS, RDantas, ROMA Neoprene Fretado e TQS na prata (ABECE, jun/2026). https://site.abece.com.br/mais-um-grande-sucesso-do-cbpe-na-capital-paulista/
- Manutenção do estoque federal não concedido é pulverizada em contratos regionais de poucos milhões. Aí o market share é de construtora média e de especialista em recuperação, não da OEC.

Concentração prática, para quem procura vaga ou cliente:

- Obra nova grande e duplicação: OEC, Andrade Gutierrez, Queiroz Galvão, Álya, Barbosa Mello, Acciona, OHLA, e médias regionais quando o lote é menor.
- Canteiro de ponte e viaduto, sobretudo em São Paulo: DP Barros, Heleno & Fonseca, Aterpa, e o nome que o edital do mês trouxer.
- Cálculo: Figueiredo Ferraz, EGT, Kurkdjian & Fruchtengarten, Engecorps/TYPSA, Systra no trilho, Maia Melo no Nordeste, Prosul e Ecoplan no Sul.
- Supervisão, onde há mais crachá: Concremat e Vetec.
- Protensão, estai, junta e apoio: Freyssinet, VSL, DYWIDAG, Protende, Maurer, ROMA.
- Aço: Brafer, Codeme, Usiminas Mecânica, Gerdau como fornecimento.
- Pré-moldado de vão curto e médio: Leonardi, Cassol Pré-fabricados, Protendit. É a linha que o SET de São Carlos ensina.

Nomes do briefing que esta rodada não conseguiu cravar, e que estão no JSON com sede `NI` e site nulo: Arteleste, Paulitec, Trail Infraestrutura, Construtora Cidade, Enecon, Outec, Iguatemi, Alta Engenharia, Engepontes, Neorex e Way. Iguatemi, sem complemento, confunde com o grupo de shoppings. Way não apareceu como concessionária nas notas da ANTT lidas aqui. Neorex não apareceu; no CBPE quem estava em aparelho de neoprene foi a ROMA.

## 2. Players por elo

O arquivo JSON traz nome, categoria, UF da sede, especialidades, obras, perfil de vaga e site. Regra usada: obra só entra como fato se a fonte foi aberta nesta rodada ou se é o portfólio que o próprio site da Figueiredo Ferraz publica. O resto está marcado como não revalidado. Site é domínio de referência para abordagem; vários não foram abertos nesta sessão e podem ter mudado.

Contagem: 18 construtoras, 17 projetistas, 16 especialistas, 8 concessionárias.

### Construtoras

OEC (BA) lidera o faturamento agregado de 2024. Andrade Gutierrez segue em Belo Horizonte. Queiroz Galvão é pernambucana com obra nacional. Álya, em Salvador, é a reorganização da OAS: portfólio antigo não deve ser vendido como obra vigente sem olhar o contrato. Barbosa Mello, em Minas, é alvo mais próximo de OAE rodoviária do que a holding. Marquise é a casa cearense. Aterpa e Heleno & Fonseca são obra paulista. DP Barros é o nome a procurar quando a vaga desejada é canteiro de ponte, não de terraplenagem.

Camargo Corrêa entra como história e como origem do eixo que virou concessão. A participação no consórcio da Ponte Rio-Niterói é atribuição de fonte secundária; a fonte primária não foi reaberta aqui. O braço de canteiro encolheu. A sucessora relevante para carreira, nesse eixo, é a Motiva.

Acciona e OHLA entram porque o ranking de 2024 as coloca à frente de quase todas as brasileiras. Ignorar as duas é descrever o mercado de 2013.

### Projetistas

Figueiredo Ferraz, São Paulo, site http://www.ffcep.com.br/ : Rodovia dos Imigrantes, MASP com 74 m de vão livre em protensão, Ponte Internacional Tancredo Neves, segunda ponte rodoferroviária sobre o Orinoco com vãos estaiados de 300 m, projeto executivo do Santos Dumont citado no site. A marca começa em 1941. Um agregador de CNPJ aponta inaptidão cadastral em 2020; isso não foi conferido na Receita nesta rodada. Tratar a marca como escola e conferir quem assina hoje antes de mandar currículo para um CNPJ morto.

EGT é o escritório de Fernando Stucchi, professor da Escola Politécnica da USP, não do SET da EESC. É referência de ponte estaiada. Quem estuda em São Carlos e quer esse escritório precisa saber que a porta acadêmica é a POLI.

JKMF (Júlio Kassoy e Mário Franco) e França & Associados são elite de estrutura de edifício em São Paulo. Servem de comparação de teto técnico. Não são a fila de contratação de ponte de concessão.

Concremat, no Rio, é supervisão em volume. A empresa também aparece na cadeia da Ciclovia Tim Maia. Isso entra como alerta de responsabilidade de projeto, não como obra para pôr no currículo.

Engecorps/TYPSA cobre saneamento, drenagem e rodovia, o que importa para quem compara carreira. Systra é a porta de ponte de metrô e ferrovia. Maia Melo é a porta de projeto no Recife. Prosul e Ecoplan são a hipótese razoável no Sul; a obra-âncora de cada uma não foi reaberta aqui.

### Especialistas

Freyssinet, VSL, DYWIDAG e Protende são a escola de protensão. DYWIDAG e Protende ABS pagaram prata no CBPE 2026. Ecopontes pagou platina, ao lado da Gerdau; Fernando Cesar Húngaro, diretor técnico e comercial, estava na abertura. É o nome novo mais concreto que o congresso entregou, e o site não foi localizado nesta rodada.

Bauer entra pela estaca e pela parede-diafragma, não pelo tabuleiro. Maurer entra por junta e aparelho. Gerdau entra como aço e como quem sentou na abertura do CBPE, na pessoa de Rosane Bevilaqua. Usiminas fabrica ponte na mecânica, não na usina de Ipatinga. Brafer, no Paraná, é fabricação e montagem de OAE metálica. Medabil, no Rio Grande do Sul, é aço de edificação industrial: comparação, não casa de ponte rodoviária.

Cassol Pré-fabricados é Santa Catarina e não é a loja Cassol Centerlar. Leonardi é a pré-fabricadora paulista alinhada ao que o SET pesquisa.

### Concessionárias

Motiva é o nome do Grupo CCR desde o anúncio de 21/03/2025 (Estadão e CNN). A troca de marca nas concessões se estendeu por 2025 e 2026. A CCR ViaSul, da Freeway, virou Motiva Gaúcha em novembro de 2026 (Jornal do Comércio, 16/11/2026). ANTT cita Motiva Pantanal na BR-163/MS e Motiva Minas SP na BR-381, esta última no lugar da antiga Fernão Dias da Arteris.

EPR, https://grupoepr.com.br/ , sede em São Paulo, nasceu em 2022 da Equipav com a Perfin. Controla Triângulo, Sul de Minas, Vias do Café e Via Mineira, em Minas, e Litoral Pioneiro, Iguaçu e Paraná. Em 23/07/2026 levou a otimização da Régis Bittencourt, contrato estimado pela ANTT em R$ 7,2 bilhões. É a folha nova. O capex dos primeiros anos obriga obra, inclusive OAE.

EcoRodovias continua dona do sistema Anchieta-Imigrantes, cujo projeto de serra é da Figueiredo Ferraz, e a ANTT cita a Ecovias Capixaba na BR-101/ES/BA. Arteris segue grande, com malha em movimento: não mandar currículo para a Fernão Dias nem para a Régis como se ainda fossem dela. Eixo SP, Entrevias e CART são a malha paulista de viaduto e ponte de vão curto, que é o grosso do serviço, não a estaiada de cartão-postal.

## 3. Carreira

### 3.1 Âncoras salariais que existem

Não há pesquisa salarial de “engenheiro de pontes” com amostra aberta. Há duas âncoras de engenharia civil geral.

RAIS, CBO 2142-05, compilação do Empregos.com.br com 59.426 vínculos: mediana de R$ 11.234 por mês. Júnior (0–2 anos) R$ 3.879 a R$ 6.762. Pleno (2–5) R$ 6.762 a R$ 15.249. Sênior (5+) R$ 15.249 a R$ 22.531. Maior mediana estadual no Rio de Janeiro, R$ 13.664; São Paulo, R$ 12.204. Isso é todo engenheiro civil formal, puxado por obra e edifício. Não é sócio de escritório e não é PJ.

Robert Half, página de cargo atualizada para o guia 2026, Brasília, salário-base sem bônus: engenheiro civil/infraestrutura grande porte, percentis 25/50/75 de R$ 8.650, R$ 11.150 e R$ 14.000. Engenheiro de projetos pleno/sênior médio: R$ 8.550, R$ 11.050 e R$ 13.950. Engenheiro de projetos grande porte: R$ 11.000, R$ 14.300 e R$ 17.900. O guia também mostra, em tecnologia, engenheiro de inteligência artificial entre R$ 19.500 e R$ 27.100. A comparação com dados não é retórica: o teto CLT de projeto estrutural em Brasília, nessa tabela, fica abaixo do piso alto de IA.

PJ de cálculo em São Paulo, no topo de ponte, fica fora dessas duas fontes. Não invento múltiplo. O que se pode dizer é qualitativo: o sócio de escritório de OAE ganha no projeto e na responsabilidade técnica, não na mediana da RAIS; o piso de júnior é parecido com o do resto da civil.

### 3.2 Seis futuros, lado a lado

Julgamento de mercado, não pesquisa amostral. As células numéricas são só as da seção 3.1.

| Trilha | Demanda agora | Ciclo | Barreira | Teto patrimonial |
| --- | --- | --- | --- | --- |
| Pontes e OAEs | Alta dentro de um nicho. Concessão nova (EPR, lotes do Paraná, Motiva) e reconstrução do RS puxam obra e inspeção. O estoque federal de cerca de 6 mil OAEs puxa manutenção para sempre. | Alto. Depende de leilão, de orçamento do DNIT e de desastre. 2024–2026 é pico, não platô. | Alta. Protensão, hidráulica, aparelho, junta, trem-tipo, esconsidade, norma de inspeção. Erro vira inquérito, como na Tim Maia e na Ponte JK. | Sócio de escritório ou gerente de capex de concessão. CLT de sênior para na faixa RAIS, perto de R$ 15 mil a R$ 23 mil. O patrimônio grande está na sociedade, não no holerite. |
| Estruturas de edifícios | Mais vagas que ponte. JKMF, França e a massa da ABECE vivem disso. | Segue juros e lançamento imobiliário. Cai quando o crédito trava. | Média para entrar, alta para assinar torre. | Sócio de escritório em São Paulo. Teto técnico comparável ao de ponte, com mais concorrência e mais volume. |
| Geotecnia e barragens | Nicho. Brumadinho e os laudos de barragem criaram demanda regulatória que não existia em 2018. Fundação de ponte (Bauer e estaca da OAE) é a ponte de ligação. | Menos ligado ao PAC rodoviário, mais a mineração, licenciamento e perícia. | Alta. Sondagem, modelo e responsabilidade penal. | Consultor sênior e perito. Poucos crachás, ticket alto por laudo. |
| Drenagem e saneamento | O Novo PAC de água e esgoto é maior, em narrativa política, do que a linha de OAE. Engecorps/TYPSA é o escritório que faz as duas coisas. | Mais estável que obra rodoviária pura, porque há contrato de concessão de saneamento. | Média. Hidráulica e licenciamento, menos protensão. | Quadro de concessionária de saneamento. Estabilidade maior, upside menor que o do sócio de ponte. |
| Infraestrutura e concessões | A maior folha “de mercado” desta década. ANTT fala em R$ 100 bi para executar em quatro anos, rodovia e ferrovia. | Contratual, 30 anos. Menos solavanco que o orçamento anual do DNIT, desde que o contrato não seja relicitado. A Régis e a Fernão Dias mostram que relicitação acontece. | Média de cálculo, alta de contrato, seguro e regulação. | Gerente de obras ou de OAE na concessionária. Salário Robert Half de projeto grande, R$ 11 mil a R$ 18 mil em Brasília, é a referência de quadro, não de diretor. |
| Construtech e dados | Inspeção com drone, gêmeo digital, monitoramento. O DNIT já cita InSAR/PSInSAR para OAE. Demanda crescente e ainda pequena em cabeça. | Pouco ligada ao ano fiscal. Liga a venture e a contrato de software. | Média, se a pessoa já calcula estrutura e aprende dado. Alta, se só programa e não lê fissura. | Equity ou salário de tecnologia. A âncora pública de IA (R$ 19,5 mil a R$ 27,1 mil) supera o sênior mediano de projeto. O teto de patrimônio, quando existe, é cota, não ART. |

Leitura para decisão, não para slogan: ponte paga reputação e responsabilidade, não volume de vaga. Edifício paga volume. Concessão paga estabilidade contratual no meio do caminho. Dado paga mais cedo no CLT e só vira patrimônio se houver sociedade. Geotecnia de barragem é o nicho mais parecido com ponte em barreira e em teto, com menos obra nova.

Quem quer ponte não deveria escolher pela mediana de R$ 11.234. Deveria escolher pela assimetria: júnior ganha pouco e parecido com os outros; pleno que assina OAE de concessão sai da mediana; sócio não aparece na RAIS.

### 3.3 SET/EESC e o que não é SET

Verificado em fonte aberta nesta rodada:

- Mounir Khalil El Debs, engenheiro pela EESC em 1972, titular do Departamento de Engenharia de Estruturas de 2006 a 2014, professor sênior depois disso. Livros *Concreto pré-moldado* e *Pontes de concreto: com ênfase na aplicação de elementos pré-moldados* (Oficina de Textos, 2021). Linha: pré-moldado, ligações, pontes de concreto. Em 2024, com Alex de Sousa (doutorado e pós-doutorado FAPESP na EESC) e Eva Lantsoght, recebeu prêmio do ACI por artigo sobre cisalhamento e punção em lajes de ponte, com uso explícito na pergunta de se laje antiga aguenta o trem-tipo novo. Portal USP São Carlos, 28/08/2024.
- João Bento de Hanai, do mesmo departamento, líder do antigo Grupo São Carlos de Argamassa Armada, citado pelo próprio El Debs em entrevista à revista da ABCIC. É a outra raiz pública do pré-moldado em São Carlos.

Não verificado como lista de egressos: não há, nesta rodada, um rol confiável de ex-alunos do SET dentro da Figueiredo Ferraz, da EGT, da Freyssinet ou da Motiva. Inventar esse rol seria o erro mais caro do texto. A estratégia abaixo é de busca, não de apelido.

Correção útil: Stucchi e a EGT são Politécnica, não São Carlos. Paulo Helene, vice-presidente do IBRACON citado na abertura do CBPE 2026, também é da cena da POLI. O aluno do SET que tratar o ecossistema de pontes como extensão do departamento perde a metade do mapa. Os dois programas colocam gente nos mesmos congressos. O CBPE é o lugar em que eles se encontram, não o corredor do SET.

### 3.4 Associações e o congresso que importa

- **ABPE**, Associação Brasileira de Pontes e Estruturas. Fundada em 21/07/1954 na então Escola Nacional de Engenharia, hoje Politécnica da UFRJ. Grupo brasileiro da IABSE, Zurique. Sede e foro na Avenida Rio Branco, 124, 16º andar, Rio de Janeiro. Anuidade citada no site: R$ 200. http://www.abpe.org.br/ Presidente citado na abertura do CBPE 2026: Rui Oyamada.
- **ABECE**, Associação Brasileira de Engenharia e Consultoria Estrutural, São Paulo. Organiza o CBPE com a ABPE e o ENECE sozinha. Presidente citado em 2026: Ricardo Kerr. https://site.abece.com.br/
- **CBPE**, Congresso Brasileiro de Pontes e Estruturas. Edição XVII em 14 e 15 de maio de 2026, Espaço APAS, São Paulo, cerca de 420 participantes, apoio do IBRACON. A XVIII está anunciada para 12 a 14 de maio de 2027, no Rio de Janeiro. Há outro evento homônimo, o CBPE da ABRAPE (eventos e entretenimento), em novembro no Anhembi. Não confundir. O de ponte é o da ABECE/ABPE.
- **IBRACON**, Instituto Brasileiro do Concreto. Apoio institucional do CBPE 2026. Casa do concreto estrutural, de edifício e de ponte.
- **CBCA**, Centro Brasileiro da Construção em Aço, e **ABCEM**, Associação Brasileira da Construção Metálica. A ABCEM apareceu no site da ABECE como parceira de palestra de aço em dezembro de 2026. São a porta de ponte mista e metálica. O CBCA não teve página reaberta nesta rodada; o nome está correto como instituição, sem número novo.
- **ABE**, sem complemento, é sigla ambígua. Nenhuma ABE específica foi confirmada como associação central de pontes. Não usar a sigla solta em abordagem.
- **IBRAMEM** não foi confirmado como associação ativa do ecossistema de pontes nas fontes desta rodada. Não descrevo finalidade que eu não abri.

Filiação barata que muda a abordagem: ABPE a R$ 200 por ano e ABECE. O crachá de associado reduz a inscrição do CBPE (R$ 1.170 contra R$ 1.300 na tabela de 2026; estudante de graduação R$ 600).

### 3.5 Queries

LinkedIn, copiar como estão. Aspas e parênteses fazem parte da busca.

Egresso do SET em ponte:

```text
("EESC" OR "São Carlos" OR "USP São Carlos" OR "Engenharia de São Carlos") AND (ponte OR pontes OR viaduto OR "obra de arte" OR OAE OR protensão OR "aparelho de apoio") AND (engenheiro OR estrutural OR projetista)
```

Egresso dentro de um empregador-alvo:

```text
("Figueiredo Ferraz" OR Engecorps OR TYPSA OR EGT OR Kurkdjian OR Fruchtengarten OR Freyssinet OR Protende OR Systra OR Concremat OR "DP Barros" OR Motiva OR EcoRodovias OR "Grupo EPR") AND ("EESC" OR "São Carlos" OR "Politécnica" OR POLI)
```

A segunda query inclui POLI de propósito. O mapa de pontes é dos dois programas.

Quem inspeciona, não quem só calcula:

```text
("inspeção de ponte" OR "inspeção de OAE" OR "obra de arte especial" OR PROARTE) AND (engenheiro) AND (DNIT OR concessionária OR Motiva OR Arteris OR EcoRodovias OR EPR)
```

Lattes, busca de assunto e de instituição:

```text
assunto: pontes AND instituição: "Escola de Engenharia de São Carlos"
```

```text
"Mounir Khalil El Debs" AND (ponte OR pontes OR "pré-moldado" OR pre-moldado)
```

```text
assunto: (protensão OR "obras de arte especiais" OR "ponte estaiada") AND instituição: "Universidade de São Paulo"
```

Orientados, para achar gente formada e não só o professor:

```text
"Departamento de Engenharia de Estruturas" AND pontes AND (dissertação OR tese) AND São Carlos
```

A busca por orientador acha a geração que já está em escritório. A busca por instituição sem nome de professor acha quem não ficou na academia.

### 3.6 Playbook de abordagem

1. Chegar com duas pranchas, não com “tenho interesse na área”. Uma viga pré-moldada de vão de 30 m, com trem-tipo, protensão e aparelho, e uma conta simples de scour ou de sobrelevação de cheia. O SET tem a primeira na linha do El Debs. A segunda é o que a enchente do RS cobra e a graduação costuma pular.
2. Ir ao CBPE como ouvinte antes de pedir emprego. A edição de 2027 é no Rio. A de 2026 já passou e deixou a lista de patrocinadores, que é a lista de quem tem orçamento. Ecopontes, Gerdau, DYWIDAG, Protende, ROMA e TQS são abordagem de estande, não de currículo frio.
3. Três conversas, nessa ordem: um projetista (Figueiredo Ferraz, Kurkdjian, EGT ou Maia Melo), um especialista (Freyssinet ou Protende) e uma concessionária (EPR ou Motiva, área de engenharia de obras). Supervisão na Concremat é o plano B com mais vaga.
4. Primeira mensagem, curta, com um caso e um pedido de vinte minutos. Exemplo de conteúdo, não de floreio: “Calculei a reposição da ERS-130, que o DAER entregou 5 m mais alta, e queria saber como o escritório fixa a folga hidráulica hoje. Posso te mostrar a conta em vinte minutos?” Não pedir vaga no primeiro parágrafo.
5. No Lattes, anotar o orientador e o ano. No LinkedIn, a segunda query diz se essa pessoa passou pelo SET ou pela POLI. Abordar quem passou pelos dois lugares com o nome do professor em comum, se o nome for público. Não inventar coleguismo.
6. Para cliente, não para estágio: o comprador recorrente é a concessionária e o DNIT regional, não a prefeitura isolada. Oferta que cabe em escritório novo: inspeção especial e projeto de alargamento de OAE de concessão, não “ponte estaiada”. O contrato de manutenção do PROARTE, de R$ 3 milhões a R$ 9 milhões para dezenas de estruturas, mostra o tamanho real da primeira venda.
7. Separar São Carlos de São Paulo na carta. Dizer EESC-USP logo na linha do curso. Quem lê currículo em escritório da Paulista confunde com a POLI se a linha disser só USP.

## 4. Colapsos

### 4.1 Rio Grande do Sul, 2024: três contagens que não se somam

A enchente de abril e maio de 2024 não tem um número único de “pontes caídas”. Cada órgão conta uma coisa.

| Fonte | Número | Jurisdição | O que entra |
| --- | --- | --- | --- |
| DAER-RS, 29/04/2025 | 10 pontes e mais de 8 mil km de estradas | Estadual | Danificadas. Inclui colapso, como a ERS-130 em 02/05/2024, e não afirma que as dez caíram por inteiro. |
| Grupo RBS, Painel da Reconstrução, 29/11/2024 | 14 travessias, 10 estaduais e 4 federais | Estadual e federal | “Seriamente afetadas” e “danificadas”. O título diz destruídas. As 10 estaduais batem com o DAER. As 4 federais são as que a União identificou para recuperar. Não é lista municipal. |
| MIDR, 28/04/2025 | 330 pontes cuja construção foi autorizada | Sobretudo municipal, dinheiro federal | Autorização de obra, não laudo de colapso. |
| MIDR, 26/11/2025 | 730 pontes em planos aprovados, mais 118 obras de drenagem e 570 de estrada, em 1.518 planos de 274 municípios | Municipal | Carteira. O anúncio maior do dia foi de mais R$ 3,3 bilhões para o estado, dos quais R$ 203,8 milhões novos do MIDR. |
| SERS, via Sul21, 24/07/2026 | 836 obras de recuperação de pontes; R$ 449,8 milhões da Defesa Civil federal em dois anos, fora o DNIT | Mista | Obra feita ou em curso. Inclui dano parcial, cabeceira e reposição. |

Somar 10 + 4 + 330 + 730 + 836 é contar a mesma travessia várias vezes e misturar colapso com pintura de guarda-corpo. A frase defensável é: na malha estadual e federal, 14 travessias foram tratadas como seriamente afetadas, 10 pelo Estado e 4 pela União; no universo municipal, a carteira federal de reconstrução de pontes passou de 330 autorizações, um ano depois, para mais de 800 obras acompanhadas pela secretaria de reconstrução dois anos depois. Quantas dessas caíram por completo não está publicado numa tabela única.

Casos com tipo de dano explícito:

- ERS-130, Lajeado–Arroio do Meio, 02/05/2024. Colapso. Nova ponte: 172 m, 5 m mais alta, vão livre de 2,10 m, R$ 22,6 milhões, entregue em sete meses pela EGR.
- RSC-287, Santa Maria, 30/04/2024. Trecho filmado caindo, sem pessoas em cima. Concessionária Rota de Santa Maria. Nova estrutura liberada em março de 2026: 69 m, 2 m mais alta.
- BR-116 km 174, Rio Caí, entre Caxias do Sul e Nova Petrópolis, meados de maio de 2024. Pilar central comprometido, interdição, risco de colapso. Não é o mesmo fato de um tabuleiro que some no dia. Reconstrução de R$ 31 milhões, inaugurada em dezembro de 2024 (Agência Gov).
- Km 88 da ERS-129, Muçum. Não é queda de tabuleiro: cratera de erosão de 45 m de profundidade no aterro, R$ 8,84 milhões. Entra como scour de encontro e de aterro, que é o modo mais comum e o menos fotografado.

Dinheiro, de novo sem somar o que se sobrepõe: estimativa estadual de 09/05/2024 de R$ 3,609 bi só para pontes; R$ 2,9 bi do Ministério dos Transportes para transportes no estado em 2024; mais de R$ 2,8 bi do Estado um ano depois em estradas, pontes e hidrovias, dos quais mais de R$ 1,7 bi em resiliência de estrada e ponte (DAER e EGR) e R$ 731 milhões em hidrovia e porto; R$ 432 milhões emergenciais em rodovia logo após a enchente, com 94% da malha estadual liberada um ano depois.

### 4.2 Setembro e novembro de 2023

Setembro de 2023, Vale do Taquari: 54 mortos e 4 desaparecidos; prejuízo de R$ 1,3 bilhão segundo a CNM, número do desastre inteiro, não de ponte. O Rio Taquari chegou a cerca de 29 m em Muçum, 10 m acima da cota de inundação (G1, 04/09/2024).

Boletim do DAER em 07/09/2023: duas pontes destruídas em rodovia estadual. ERS-448, km 37, Farroupilha–Nova Roma do Sul, ponte sobre o Rio das Antas levada. ERS-431, Bento Gonçalves no limite com São Valentim do Sul, ponte sobre o Taquari que cedeu. A licitação da segunda foi depois estimada em R$ 31 milhões, com balsa no lugar enquanto isso.

Fora desse boletim: a pista de veículos da Ponte Rodoferroviária Brochado da Rocha, entre Muçum e Roca Sales, foi levada. GZH de 24/11/2023 diz que, no ano de 2023, cinco estruturas ruíram em rodovias do DAER e da EGR. As duas de setembro estão dentro das cinco. O texto não isola quantas das cinco caíram em novembro. Não invento o saldo de novembro.

Municipal, mesmo artigo: Caraá, 72 pontes e pontilhões danificados no ano, a partir da enxurrada de junho; Passo Fundo, 13 pontes com dano estrutural. “Danificado” e “pontilhão” não são colapso de ponte rodoviária. Não somar com as cinco estaduais.

### 4.3 Santa Catarina e Paraná

Santa Catarina, novembro de 2008, Vale do Itajaí: desastre de referência, 135 mortes na síntese histórica, mais de 1,5 milhão de pessoas, porto de Itajaí avariado, rio Itajaí a 11,52 m acima do normal. As fontes abertas nesta rodada não trazem um censo de pontes. Dizer “dezenas” ou “centenas” sem a tabela da Defesa Civil seria chute.

Outubro de 2023: cheias em Rio do Sul, Blumenau e Taió, esta última descrita pelo NSC Total como a maior da história local. De novo sem contagem de OAE.

Paraná: não achei série de colapso. O fato verificado é de manutenção, não de queda: 35 OAEs federais concluídas pelo PROARTE em fev/2025, cerca de R$ 8,5 milhões. O Novo PAC lista como obra concluída a segunda ponte sobre o Rio Paraná, em Foz do Iguaçu, entre Brasil e Paraguai. Isso é construção, não acidente.

### 4.4 Outras regiões

Norte. Dois colapsos federais na BR-319, Amazonas. Curuçá, km 23, 28/09/2022: MPF fala em 5 mortos e 14 feridos; um relato anterior falava em 4. IPT, relatório de 743 páginas obtido por LAI e resumido pelo DNIT (Rádio Rio Mar, 09/09/2025): flambagem com corrosão de até 52% da seção das estacas metálicas. A sobrecarga de uma manifestação que estava na ponte foi descartada. As inspeções ordinárias não tinham visto a corrosão. Autaz Mirim, km 25, 08/10/2022 na data do DNIT (há menção a 09/10): terras caídas na margem, cabeceira. Dois mecanismos no mesmo mês, na mesma rodovia.

Pará, 06/04/2019, terceira ponte da Alça Viária sobre o Rio Moju, jurisdição estadual. Balsa com resíduo de dendê bateu num pilar sem defesa. Cerca de 200 m de uma ponte de cerca de 860 m, quatro pilares, altura de cerca de 23 m. Boletim de 08/04/2019: nenhuma vítima confirmada até ali, busca em curso, testemunhas falando em carros. Não cravo morte. PGE: bloqueio de R$ 185 milhões. Causa clássica de impacto de embarcação, a mesma família dos 20% de Wardhana que misturam sobrecarga e impacto.

Norte/Nordeste, uma vez só. Ponte Juscelino Kubitschek de Oliveira, BR-226, Estreito (MA) e Aguiarnópolis (TO), 22/12/2024, por volta de 14h50. Vão central no Rio Tocantins. 14 mortos e 3 desaparecidos um ano depois; 18 pessoas caíram, uma sobreviveu; 10 veículos, inclusive carga de ácido sulfúrico e agrotóxico. Laudo da Polícia Federal em jul/2025: deformação do vão por excesso de peso, fluência, perda de resistência, manutenção deficiente e uma intervenção dos anos 1990 que expôs a protensão. Relatório do DNIT de 2020 já tinha rachadura, pilar inclinado e 70 cm de rebaixamento no vão. A Casa Civil, no balanço do Novo PAC até março de 2026, lista a ponte nova como concluída. Tocantins é Norte e Maranhão é Nordeste: contar nas duas regiões dobra a tragédia.

Nordeste. Pernambuco, maio e junho de 2022: a Defesa Civil contou mortos (122 no Correio do Povo de 02/06/2022) e municípios em emergência. A imprensa cita uma ponte destruída em Jaboatão dos Guararapes. Não há inventário estadual de OAEs nas fontes lidas. Não estender um caso a “o Nordeste perdeu dezenas de pontes”.

Sudeste. O caso com laudo aberto é a Ciclovia Tim Maia, 21/04/2016, Avenida Niemeyer, Rio. Dois mortos. Onda de ressaca arrancou o tabuleiro de baixo para cima. Crea-RJ: falha de projeto, sem estudo oceanográfico que previsse onda no tabuleiro; a memória usava 2,5 m nos pilares. É OAE costeira municipal, não ponte de rio, e é o exemplo brasileiro limpo de ação hidráulica que não é scour.

Centro-Oeste. Lacuna deliberada. Não achei censo de colapso. As notícias da região nesta rodada são de obra nova: acesso à ponte bioceânica em Porto Murtinho e ponte sobre o Araguaia entre Goiás e Mato Grosso.

Amostra nacional, com o tamanho da amostra no título. André, Pereira, Felinto, Souza e Campelo, IFRN, anais do CONEMI de 28/11/2025, DOI 10.29327/27644294.1201748: 40 colapsos documentados entre 2000 e 2024. 90% de concreto. Nordeste 27,5%, Sul 27,5%, Sudeste 22,5%, nove casos só em 2024. A soma das três regiões citadas no resumo é 77,5%; Norte e Centro-Oeste não foram separados porque o texto integral além do resumo e da figura de causas não foi a base desta ficha. Quarenta casos escolhidos em fonte digital não são o país. Servem para não dizer que “no Brasil a causa é sempre a mesma”.

### 4.5 Causas, literatura e Brasil

Taxonomia usada para ler os casos, não como percentual brasileiro oficial:

1. Erosão e socavamento (scour), inclusive terras caídas e aterro de encontro levado.
2. Galgamento com detrito e empuxo de cheia no tabuleiro.
3. Deterioração: corrosão, fadiga, fluência, perda de protensão, sem manutenção que visse o dano.
4. Sobrecarga acima do trem-tipo original.
5. Impacto de embarcação ou de veículo.
6. Erro de projeto ou de execução, inclusive manutenção que piorou a estrutura.

Internacional, com número:

- Wardhana e Hadipriono, *Journal of Performance of Constructed Facilities* 17(3):144-150, 2003. Mais de 500 falhas nos Estados Unidos, 1989–2000, idade média 52,5 anos. Cheia e scour: quase 53%. Sobrecarga e impacto lateral de caminhão, barcaça, navio e trem, somados: 20%. O abstract não separa os 20%.
- *Journal of Bridge Engineering* 28(4), 2023, DOI 10.1061/JBENF2.BEENG-5763. Revisão de falhas hidráulicas sobre cerca de 1.700 casos em cerca de 200 anos: fatores hidráulicos em torno de 50%. Autores não extraídos do abstract nesta rodada; o percentual é o do resumo.
- Imhof, Cambridge, 2004, *Risk assessment of existing bridge structures*, é a tese clássica europeia pedida no briefing. A tese não foi reaberta. Nenhum percentual é atribuído a ela.

Brasil, amostra de 40 casos (André et al., 2025): evento climático extremo 47,5%; excesso de carga 17,5%; falta de manutenção 10%; comprometimento estrutural 10%; falha de projeto 7,5%; entorno 2,5%. A classe “clima” mistura scour, galgamento e detrito. Por isso o 47,5% brasileiro conversa com o “quase 53%” americano sem ser a mesma definição.

Cruzamento com os casos que têm laudo, não com a amostra:

- RS 2023 e 2024: modo 1 e modo 2. Aterro de encontro, cabeceira, pilar em rio, tabuleiro baixo. A resposta de projeto já mudou a cota: ERS-130 subiu 5 m, RSC-287 subiu 2 m.
- Curuçá: modo 3, corrosão de estaca até a flambagem, com possível agravante hidráulico citado pelo MPF (aterro antigo acelerando a corrente). Não foi sobrecarga.
- Autaz Mirim: modo 1, erosão de margem.
- Moju: modo 5, impacto de balsa, com ausência de defesa que é também modo 6.
- Tim Maia: modo 2 numa variante marítima (onda no tabuleiro) mais modo 6 (projeto que não previu a onda).
- Ponte JK: modos 4 e 3 juntos, com um componente de modo 6 na manutenção dos anos 1990 que expôs a protensão. O laudo da PF não aponta scour como causa do vão central. É o caso que impede de dizer que, no Brasil, ponte cai só de enchente.

Leitura de projeto: a inspeção que olha fissura de tabuleiro e não olha estaca enterrada falha no Curuçá; a que olha estaca e não olha cota de cheia falha no Taquari; a que olha as duas e não pesa o caminhão falha na JK. As três cabem numa carreira só.

## 5. O que esta rodada não fecha

- Série anual oficial de investimento só em OAE. A banda de R$ 3 bi a R$ 8 bi é estimativa e está escrita como estimativa.
- Censo único de pontes caídas no RS em maio de 2024, separado em colapso total, dano estrutural e aterro levado, por ente federativo. As três contagens oficiais medem coisas diferentes.
- Número de pontes destruídas em Santa Catarina em 2008 e em 2023, e qualquer série do Paraná e do Centro-Oeste.
- Lista de egressos do SET em escritório. Há professor, livro e prêmio. Não há diretório de ex-alunos verificado.
- Situação cadastral atual da Figueiredo Ferraz na Receita, e o CNPJ certo de Arteleste, Paulitec, Trail, Construtora Cidade, Enecon, Outec, Alta, Engepontes, Neorex e Way.
- Percentuais da tese de Imhof.

Pedido de LAI que destrava a frente, se houver próxima rodada: extrato do SGO do DNIT com contagem de OAEs por nota de inspeção e por UF; planilha do Novo PAC com a rubrica “Obras de Arte Especiais” que um card antigo do portal chegou a mostrar e a página de março de 2026 não devolveu em tabela; e o relatório do IPT sobre a BR-319, já obtido por um veículo de imprensa, para tirar a corrosão de 52% da segunda mão.

Fontes principais, para não perder o fio: Casa Civil (Novo PAC Rodovias), ANTT (26/11/2026 e 29/07/2026), DNIT (acervo, PROARTE, IN 2/2026, BR-319, notas regionais), DAER-RS (29/04/2025 e boletim de 07/09/2023), MIDR (28/04/2025 e 26/11/2025), Agência Gov (26/12/2024), Secom (08/07/2024), CNT via CNN e Valor, O Empreiteiro (18/12/2025), IBGE PAIC 2024, ABPE, ABECE (CBPE 2026), G1, Fantástico, Agência Brasil, Agência Pará, Oficina de Textos e Portal USP São Carlos (El Debs), Wardhana e Hadipriono 2003, Journal of Bridge Engineering 2023, André et al. 2025.
