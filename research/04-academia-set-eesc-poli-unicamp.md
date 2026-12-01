# Frente 4: SET/EESC-USP, comparativo curricular e pontes metálicas, mistas e de madeira

Pesquisa fechada em 1º de dezembro de 2026. Escopo: corpo docente atual e histórico do Departamento de Engenharia de Estruturas da EESC-USP (SET) ligado a pontes, grades e bibliografias de pontes na EESC, na Poli-USP, na Unicamp e em referências externas, e onde pontes de aço, mistas e de madeira vencem no Brasil.

Dados estruturados: [data/academia_comparativo.json](C:\dev\openbridges\data\academia_comparativo.json)

- `professores_set_eesc`: 47 pessoas (22 docentes ativos do SET, 23 aposentados, in memoriam ou históricos, 2 nomes do pedido que não são do SET)
- `universidades_comparativo`: 9 instituições, 46 disciplinas
- `bibliografia_por_tema`: 58 referências em 3 temas (concreto, aço e mistas, madeira), com normas
- `comparativo_materiais`: 10 sistemas estruturais

Regra usada para status: só vale o que uma fonte oficial ou primária diz (página do SET, JupiterWeb, histórico do departamento, notícia institucional). Sem fonte, o campo fica "não confirmado". Nenhum "in memoriam" foi deduzido por ausência.

## Principais achados

1. **Quem dá Pontes de Concreto hoje é Marcus Vinícius Filiagi Pastore** (Professor Doutor, doutor pelo Imperial College London em 2021). Ele é o professor da turma 2027.1 de SET0412 no JupiterWeb e da turma 2026.2. Os docentes responsáveis cadastrados são Pastore, Ricardo Carrazedo e Vladimir Guilherme Haach. Mounir Khalil El Debs (Professor Titular aposentado) e Toshiaki Takeya (aposentado) são os autores do texto-base da disciplina, não os professores atuais.
2. **A EESC é a única das escolas comparadas com três disciplinas de pontes:** SET0412 Pontes de Concreto (obrigatória, 75 h, 9º semestre), SET0622 Pontes Metálicas e SET0617 Pontes de Madeira (optativas livres, 60 h cada). Em 2027.1, Pontes Metálicas é dada por Maximiliano Malite e Pontes de Madeira por Julio Cesar Molina, com Carlito Calil Junior registrado em atividades didáticas.
3. **A Poli trata pontes como concepção, não como projeto.** PEF3404 Pontes e Grandes Estruturas (60 h, período ideal 8) divide a carga com edifícios altos, estruturas mistas, membranas e cascas. O projeto de grandes pontes de concreto fica na eletiva PEF3523 Tópicos Avançados em Pontes (Kalil José Skaf e Rui Nobhiro Oyamada). Dos códigos do pedido, PEF3508 é Geotecnia Ambiental e PEF3512 é Trabalho de Formatura; nenhum dos dois é de pontes.
4. **A Unicamp dá 30 h obrigatórias de pontes** (CV817 Estruturas de Pontes, 2 créditos, 8º semestre), restritas a ações e esforços em longarina, transversina e laje de pontes de concreto. O catálogo cita "NBR-7189" com o título da NBR 7188, erro de número.
5. **Dois nomes do pedido não são do SET.** Julio Soriano é Professor Associado da FEAGRI-Unicamp. André Luis Christoforo é professor do DECiv-UFSCar (doutorou-se no SET em 2007). O docente de madeira do SET com prenome Julio é Julio Cesar Molina.
6. **Existe norma brasileira própria de pontes de aço e mistas:** ABNT NBR 16694:2020. A NBR 8800 (revisada em 02/10/2024) é de edificações. Nenhuma ementa consultada cita a NBR 16694.
7. **As ementas oficiais estão atrás das normas.** O JupiterWeb de SET0412 ainda lista a NBR 7188:2013 (os slides de 2026.2 já usam a NBR 7188:2024); SET0622 cita AASHTO 2012 e a NBR 7189, cancelada em 2015; SET0617 cita a NBR 7190 de 1996/97; a Unicamp cita NBR 8800:2008 e NBR 6118:2014.
8. **"Pfeil, Pontes em Aço" não foi localizado.** O clássico brasileiro de pontes de aço citado pelo SET é Mason (1976), *Pontes metálicas e mistas em viga reta* (LTC), ao lado de Pinho & Bellei (2007, IBS/CBCA). O "Calil Jr. & Dias" do pedido é o *Manual de projeto e construção de pontes de madeira* (Suprema, 2006), de Calil Junior, Dias e mais oito autores.
9. **Livro novo de referência:** El Debs, *Pontes de concreto com ênfase na aplicação de elementos pré-moldados* (Oficina de Textos, 2021, 480 p.), confirmado nas ementas da EESC e da UFSCar.
10. **Pioneirismo do LaMEM confirmado em fonte primária:** a dissertação de Thalita Fernandes da Fonte (EESC, 2004, orientação de Calil Junior) registra o projeto e a construção da primeira ponte protendida de madeira da América do Sul, em eucalipto citriodora, com provas de carga.

## 1. Fontes e método

O site do SET (`set.eesc.usp.br`) e o da pós-graduação (`ppgset.eesc.usp.br`) responderam com HTTP 401 (senha) em 01/12/2026. As páginas do departamento foram lidas em cópias do Wayback Machine, todas do próprio site do SET:

| Página do SET | Cópia usada | Uso |
| --- | --- | --- |
| Docentes | 21/10/2026 | cargo, marca de aposentado ou in memoriam, formação, linhas de pesquisa |
| Histórico | 14/04/2026 | chefias desde 1970, cadeiras de 1955, fundadores |
| Livros e e-books | 16/10/2026 | obras dos docentes |
| Linhas de pesquisa (concreto, metálicas, madeira) | 15/03, 12/05 e 16/10/2026 | docentes envolvidos |
| Docentes aposentados (portal antigo) | 28/12/2019 | lista oficial de aposentados |
| Catálogo de disciplinas da pós (PPGSET) | 09/03/2026 | disciplinas de pós |

Fontes vivas consultadas em 01/12/2026: JupiterWeb (fichas de disciplina, turmas 2027.1, grades e requisitos da EESC e da Poli), página de docentes do PEF, catálogo DAC 2026 da Unicamp, páginas da FECFAU, PPC 2025 da UFSCar, página e programa da disciplina 2134 da UNESP Bauru, LEME/UFRGS, catálogo VVZ da ETH, catálogo do MIT, catálogos de normas e teses do LaMEM. As URLs completas estão na seção 7 e em cada item do JSON.

Duas observações de leitura:

- O campo "docente responsável" do JupiterWeb guarda aposentados (Sáles e Gonçalves em SET0622, Takeya em SET0610). Quem dá aula foi conferido pela página de turmas.
- A grade da EESC consultada é o currículo 18023 com início em 01/01/2027. A turma de 2026.2 cursou a versão anterior, com o mesmo código SET0412.

## 2. SET/EESC-USP

### 2.1 Disciplinas de pontes e correlatas na graduação

Curso 18023 Engenharia Civil, 10 semestres ideais. Todas as linhas abaixo vêm das fichas do JupiterWeb e da grade curricular.

| Código | Disciplina | Caráter | Semestre ideal | Carga | Docentes responsáveis (cadastro) | Quem leciona (turma verificada) |
| --- | --- | --- | --- | --- | --- | --- |
| SET0412 | Pontes de Concreto | obrigatória | 9º | 75 h (3 aula + 1 trabalho) | Pastore, Ricardo Carrazedo, Haach | Pastore (2026.2 e 2027.1, ter 13:20-16:00) |
| SET0411 | Concreto Protendido | obrigatória | 9º | 75 h | Kataoka, Pastore, Haach | |
| SET0409 | Estruturas de Concreto Armado I | obrigatória | 7º | 60 h | Kataoka, Haach | |
| SET0410 | Estruturas de Concreto Armado II | obrigatória | 8º | 90 h | Kataoka, Haach | |
| SET0417 | Estruturas Metálicas 1 | obrigatória | 7º | 45 h | Malite | |
| SET0418 | Estruturas Metálicas 2 | obrigatória | 8º | 75 h | Malite, R. M. Gonçalves | |
| SET0406 | Estruturas de Madeira | obrigatória | 7º | 60 h | Rocco Lahr, Molina | |
| SET0408 | Estruturas de Fundações | obrigatória | 10º | 30 h | | |
| SET0622 | Pontes Metálicas | optativa livre | 9º | 60 h (2 + 1) | Sáles, Malite, R. M. Gonçalves | Malite (2027.1, ter 10:10-12:00, 20 vagas) |
| SET0617 | Pontes de Madeira | optativa livre | 9º | 60 h (2 + 1) | nenhum cadastrado | Molina (2027.1, qua 08:10-10:00); Calil Jr. em atividades didáticas, 0 h |
| SET0633 | Estruturas Mistas de Aço e Concreto | optativa livre | 8º | 30 h | Kataoka, Nicoletti | sem oferecimento cadastrado |
| SET0608 | Estruturas de Concreto Pré-Moldado | optativa livre | 9º | 60 h | Kataoka, Pastore | |
| SET0610 | Análise Experimental de Estruturas | optativa livre | 8º | 60 h | Malite, Takeya | |
| SET0629 | Patologia e Recuperação das Estruturas de Concreto | optativa livre | 6º | 60 h | Alessandra L. de Castro | |
| SET0634 | Modelagem Computacional para Estruturas de Concreto | optativa livre | 9º | 60 h | Pastore, Carrazedo | |
| SET0614 | Laboratório de Madeiras e de Estruturas de Madeira | optativa livre | 4º | 60 h | | |
| SET0613 | Formas e Cimbramentos de Madeira | optativa livre | 8º | 60 h | | |

Ementas, em resumo:

- **SET0412:** introdução às pontes; ações permanentes, variáveis e excepcionais; sistemas em viga, pórtico, arco, estaiada e pênsil; seções em laje maciça e vazada, viga T e caixão; aparelhos de apoio, pilares e fundações; trem-tipo, linhas e superfícies de influência, distribuição de esforços; dimensionamento e detalhamento com fadiga. Em 2026.2 o trabalho prático foi o anteprojeto de uma ponte rodoviária de concreto armado em grupos de até três, com quatro vistos e apresentação final.
- **SET0622:** histórico; viga reta, treliça, pórtico, arco e suspensas; sistemas construtivos; trens-tipo rodoviários e ferroviários; dimensionamento pela AASHTO; vigas mistas no tabuleiro (momento, cortante, enrijecedores); fadiga e redundância; inspeção, manutenção e reforço. A avaliação é o projeto de um tabuleiro rodoviário em viga mista.
- **SET0617:** parte da "deficiência da infraestrutura viária nacional" e da oferta de madeiras nativas e de reflorestamento; pontes em vigas de peças roliças, serradas e de MLC, em placas protendidas, em treliça e em placas mistas de peças roliças com tabuleiro de concreto; preservação, inspeção, manutenção e fundações.

A grade também prevê certificado de especialidade em Engenharia de Estruturas para quem cursar pelo menos 16 créditos-aula do conjunto de optativas da área.

### 2.2 Docentes ativos ligados a pontes

Status, cargo e formação da página de docentes do SET (cópia de 21/10/2026). "Direta" indica disciplina ou linha de pesquisa de pontes, concreto, aço, mista ou madeira; "correlata", mecânica, métodos numéricos, materiais ou confiabilidade.

| Docente | Cargo | Formação | Ligação com pontes |
| --- | --- | --- | --- |
| Marcus Vinícius Filiagi Pastore | Professor Doutor | EESC 2011; mestrado USP 2015; doutorado Imperial College London 2021 | Direta. Professor de SET0412; responsável por SET0411, SET0608 e SET0634 |
| Ricardo Carrazedo | Professor Associado | UNIOESTE 2000; mestrado USP 2002; doutorado USP 2005 | Direta. Responsável por SET0412, SET0605 e SET0634 |
| Vladimir Guilherme Haach | Professor Associado | UFPR 2002; mestrado USP 2005; doutorado Univ. do Minho 2009 | Direta. Responsável por SET0412, SET0411, SET0409 e SET0410 |
| Marcela Novischi Kataoka | Professora Doutora | UFSCar 2004; mestrado UFSCar 2007; doutorado USP 2011 | Direta. Pré-moldado, protendido e mistas (SET0633, SET0608, SET0411) |
| Renato Silva Nicoletti | Professor Doutor | UFSCar 2019; mestrado 2021; doutorado 2023 (UFSCar) | Direta. Único ativo com a linha "Pontes mistas de aço e concreto" declarada; SET0633, SET0632, SET0605 |
| Maximiliano Malite | Professor Titular | USP 1988; mestrado 1990; doutorado 1993 (USP) | Direta. Professor de SET0622 Pontes Metálicas; SET0417, SET0418, SET0618, SET0610; prova de carga da ponte rodoferroviária sobre o rio Paraná (1998) |
| Julio Cesar Molina | Professor Doutor | UNESP 2001; mestrado UNESP 2004; doutorado USP 2008; pós-doc Michigan State 2011 | Direta. Professor de SET0617 Pontes de Madeira; SET0406 e SET0615 |
| Francisco Antonio Rocco Lahr | Professor Titular (sem marca de aposentado na página) | EESC 1975; mestrado 1978; doutorado 1983 (USP) | Direta. Madeira/LaMEM; SET0406 e SET0615 |
| Davi Fagundes Leal | Professor Doutor | UFV 2009; mestrado USP 2011; doutorado USP 2022 | Direta. Aço, mistas e incêndio |
| Gisele Cristina Antunes Martins | Professora Doutora | UFOP 2010; mestrado 2012; doutorado 2016 (USP) | Correlata. Madeira, incêndio, silos |
| Jorge Munaiar Neto | Professor Associado | EESC 1988; mestrado 1994; doutorado 1998 (USP) | Correlata. Aço e mistas; chefe do SET a partir de jun/2021 segundo o histórico |
| Alessandra Lorenzetti de Castro | Professora Doutora | EESC 2000; doutorado direto USP 2007 | Correlata. Patologia e recuperação (SET0629) e tecnologia do concreto (SET0628) |
| Rogério Carrazedo | Professor Associado | PUC-PR 2000; mestrado UFPR 2004; doutorado USP 2009 | Correlata. Concreto, materiais, métodos numéricos |
| Humberto Breves Coda | Professor Titular | UFSCar 1986; mestrado 1990; doutorado 1993 (USP) | Correlata. Mecânica computacional |
| Sergio Persival Baroncini Proença | Professor Titular | UFPR 1978; mestrado 1981; doutorado 1988 (USP) | Correlata. Mecânica dos materiais, métodos numéricos |
| Edson Denner Leonel | Professor Associado | UFMG 2003; mestrado 2006; doutorado 2009 (USP) | Correlata. Métodos numéricos e fratura; vice-chefe a partir de jun/2021 |
| Rodrigo Ribeiro Paccola | Professor Associado | UNESP 1998; mestrado UNICAMP 2001; doutorado USP 2004 | Correlata. Mecânica computacional |
| André Teófilo Beck | Professor Associado | UFRGS 1996; mestrado UFSC 1998; doutorado Univ. of Newcastle 2003 | Correlata. Confiabilidade estrutural |

Completam o quadro ativo, com ligação periférica a pontes: Adair Roberto Aguiar, Ayrton Ribeiro Ferreira, João Batista de Paiva e Rodolfo André Kuche Sanches. São 22 ativos ao todo na página de outubro de 2026.

Nenhuma página do SET consultada usa o rótulo "Professor Sênior"; esse status não foi atribuído a ninguém.

### 2.3 Aposentados, in memoriam e históricos

| Docente | Status e fonte | Ligação com pontes |
| --- | --- | --- |
| Mounir Khalil El Debs | Professor Titular (Aposentado), página de 2026 | Autor dos textos-base de SET 412 com Takeya (1995; 2007; 2010), de *Concreto pré-moldado* (2. ed. 2017) e de *Pontes de concreto com ênfase na aplicação de elementos pré-moldados* (2021). Chefe do SET 2011-2013 |
| Toshiaki Takeya | aposentado, lista oficial de 2019 | Coautor dos textos de SET 412; ainda cadastrado em SET0610 |
| Ana Lúcia Homce de Cresce El Debs | Professora Associada (Aposentada), página de 2026 | Concreto e mistas; chefe do SET a partir de jun/2019 |
| Carlito Calil Junior | Professor Titular (Aposentado), página de 2026 | Primeiro autor do *Manual de pontes de madeira* (2006) e das notas de aula de pontes de madeira (1997); orientou Okimoto (2001) e Fonte (2004); chefe 2005-2009; ainda registrado na turma de SET0617 |
| Antonio Alves Dias | Professor Associado (in memoriam), página de 2026 | Coautor do *Manual de pontes de madeira* (2006) |
| José Jairo de Sáles | aposentado, lista de 2019 | Aço; ainda cadastrado em SET0622; coautor de *Segurança nas estruturas* e *Sistemas estruturais* |
| Roberto Martins Gonçalves | aposentado, lista de 2019 | Tese de 1992 sobre inspeção e recuperação de pontes de aço ferroviárias; ainda cadastrado em SET0622 e SET0418 |
| João Bento de Hanai | aposentado, lista de 2019 | Protendido e pré-moldado; *Fundamentos do concreto protendido* (e-book EESC, 2005); chefe 1995-1997 |
| José Samuel Giongo | aposentado, lista de 2019 | Concreto armado; ainda "docente envolvido" na linha de concreto (página de 03/2026) |
| Libânio Miranda Pinheiro | aposentado, lista de 2019 | Concreto armado |
| Wilson Sergio Venturini | aposentado (2019); falecimento noticiado pela Agência FAPESP | Método dos elementos de contorno; chefe 1997-1999 e 2003-2005 |
| Dante Ângelo Osvaldo Martinelli | aposentou-se em 1986, histórico do SET | Regente da Cadeira de Estruturas de Concreto (1963), fundador do Laboratório de Estruturas (1958), diretor da EESC. Falecimento não confirmado |
| Frederico Schiel | aposentado em 1975 como Professor Emérito, histórico | Cadeira de Ciência das Construções (1955); primeiro chefe do departamento (1970) |
| Hermann Schulte | aposentado em 1976, histórico | Cadeira de Estruturas Metálicas (1968) |
| João César Hellmeister | aposentado, lista de 2019 | Trouxe a madeira para o SET (1969); laboratório de madeiras instalado em 1970 |
| Ílio Montanari, Eddie Mancini | aposentados, lista de 2019 | Cadeira de Estruturas de Concreto; Montanari coordenou a pós em 1970 |
| Walter Savassi, José Elias Laier, Marcio Antonio Ramalho, Márcio Roberto Silva Corrêa, Roberto Luiz de Arruda Barbato | aposentados, página de 2026 | Concreto, alvenaria, mecânica e métodos numéricos |
| Dagoberto Dario Mori | aposentado, lista de 2019 | Flexo-torção de barras de paredes delgadas |

A lista de 2019 traz ainda Eloy Ferraz Machado Junior, Helena Maria Cunha do Carmo Antunes, João Carlos Antunes de Oliveira e Souza, Munir Rachid, Paulo dos Santos Netto e Walter Abrahão Nimir, sem ligação com pontes identificada nas fontes. Miguel Carlos Stamato, regente de Estática das Estruturas, morreu em 1973 segundo o histórico.

### 2.4 Nomes do pedido, um a um

| Nome no pedido | Resultado |
| --- | --- |
| Mounir Khalil El Debs | SET, Professor Titular aposentado |
| Toshiaki Takeya | SET, aposentado |
| Dante Angelo Osvaldo Martinelli | SET, aposentado em 1986; in memoriam não confirmado |
| José Samuel Giongo | SET, aposentado |
| Libânio Miranda Pinheiro | SET, aposentado |
| João Bento de Hanai | SET, aposentado |
| Ana Lúcia Homce de Cresce El Debs | SET, Professora Associada aposentada |
| Maximiliano Malite | SET, Professor Titular ativo |
| Carlito Calil Jr. | SET, Professor Titular aposentado |
| Francisco Antonio Rocco Lahr | SET, Professor Titular (sem marca de aposentado) |
| Vladimir Guilherme Haach | SET, Professor Associado ativo |
| Ricardo Carrazedo | SET, Professor Associado ativo |
| Rodrigo Ribeiro Paccola | SET, Professor Associado ativo |
| Jorge Munaiar Neto | SET, Professor Associado ativo |
| Humberto Breves Coda | SET, Professor Titular ativo |
| Sergio Persival Baroncini Proença | SET, Professor Titular ativo |
| Edson Denner Leonel | SET, Professor Associado ativo |
| Julio Soriano | **Não é do SET.** Professor Associado da FEAGRI-Unicamp, livre-docente em estruturas de madeira e concreto (2017), pesquisa estruturas mistas concreto-madeira |
| André Luis Christoforo | **Não é do SET.** Professor do DECiv-UFSCar (antes UFSJ); doutorado no programa do SET (2007) |

Faltavam no pedido e entram no levantamento: Pastore (professor atual de SET0412), Molina (SET0617), Nicoletti (linha de pontes mistas), Kataoka, Davi Fagundes Leal, Antonio Alves Dias, Sáles e Roberto Martins Gonçalves.

### 2.5 O SET em poucas linhas

Segundo o histórico do departamento (fonte: Calil Jr., Minatel e Rodrigues, *50 anos do SET*, 2009):

- Em 1955, com a primeira turma, o então Departamento de Estruturas e Arquitetura tinha cinco cadeiras, entre elas "Pontes e Estruturas".
- Frederico Schiel regia Ciência das Construções; Dante Martinelli fundou o Laboratório de Estruturas em 1958 e assumiu a Cadeira de Estruturas de Concreto em 1963; Hermann Schulte criou a de Estruturas Metálicas em 1968; João César Hellmeister abriu a frente de madeira em 1969, e o laboratório de madeiras (hoje LaMEM) foi instalado em 1970.
- O nome Departamento de Estruturas vem de 1970 e o atual, Departamento de Engenharia de Estruturas, de 1994. A pós-graduação regular começou em 1970.

### 2.6 Pós-graduação

O catálogo completo do PPGSET (cópia de 09/03/2026) tem 41 disciplinas e nenhuma com "Pontes" no título. As mais próximas: SET5816 Análise Experimental de Estruturas (provas de carga; cita a tese de Gonçalves e *Bridge management*, de Harding), SET5978 Estruturas Mistas de Aço e Concreto, SET5981 Plasticidade aplicada ao concreto, SET5847 e SET5854 Dinâmica, SET5878 Instabilidade de elementos de aço, SET5855 Flexo-torção, SET5923 Propriedades de peças estruturais de madeira, SET5977 Incêndio, SET5915 e SET5952 Confiabilidade e SET5976 Monitoramento de saúde estrutural com IoT.

## 3. Comparativo curricular

### 3.1 Visão geral

| Instituição | Disciplina de pontes | Caráter e período | Carga | Foco | Docentes (verificados) |
| --- | --- | --- | --- | --- | --- |
| EESC-USP | SET0412 Pontes de Concreto | obrigatória, 9º | 75 h | Projeto completo de ponte de concreto (super, meso e infra, fadiga) | Pastore; responsáveis Carrazedo e Haach |
| EESC-USP | SET0622 Pontes Metálicas | optativa livre, 9º | 60 h | Projeto de tabuleiro em viga mista; AASHTO; fadiga | Malite |
| EESC-USP | SET0617 Pontes de Madeira | optativa livre, 9º | 60 h | Pontes em viga, placa protendida, treliça e mista madeira-concreto | Molina (com Calil Jr.) |
| Poli-USP | PEF3404 Pontes e Grandes Estruturas | habilitação Civil, período ideal 8 (caráter obrigatório não explícito na grade 2027) | 60 h | Concepção de pontes, edifícios, mistas, membranas e cascas | Oyamada, Pauletti |
| Poli-USP | PEF3523 Tópicos Avançados em Pontes | eletiva da trilha de Estruturas e Geotecnia, 9º | 60 h | Caixão, obras por fases, balanços sucessivos, estaiadas, lançamento incremental, cimbramento móvel | Oyamada (2027.1); responsável também Skaf |
| Unicamp | CV817 Estruturas de Pontes | obrigatória (núcleo comum), 8º | 30 h | Ações e esforços em longarina, transversina e laje de concreto | não confirmado |
| UFSCar | Estruturas de Pontes (PPC 2025) | optativa, 9º | 60 h | Projeto de uma ponte mista aço-concreto e de uma ponte de concreto em viga reta | não confirmado |
| UNESP Bauru | 2134 Pontes | não confirmado | não confirmado | Concepção, hidrologia, geometria, linhas de influência, pontes de duas e de várias vigas | Paulo Sérgio dos Santos Bastos |
| UFRGS | Pontes (código não confirmado) | etapa 10 (plano 2020/1) | não confirmado | Tabuleiro, esforços horizontais, pontes em aço e em concreto protendido | não confirmado |
| ETH Zürich | 101-0138-00L Bridge Design | eletiva do mestrado (major em estruturas) | 6 ECTS, 4 h/semana | Da concepção à construção, todos os materiais, inclusive estaiadas e pênseis | W. Kaufmann |
| MIT | nenhuma dedicada | | | Pontes aparecem em 1.562 Structural Design Project I (grande vão) e 1.582 Design of Steel Structures | |

Disciplinas de base comparadas (obrigatórias): concreto armado EESC 150 h (SET0409 + SET0410), Poli 120 h (PEF3303 + PEF3403), Unicamp 120 h (CV716 + CV816); protendido EESC 75 h (SET0411), Unicamp 30 h (CV815), Poli sem disciplina própria localizada; aço EESC 120 h (SET0417 + SET0418), Poli 75 h (PEF3402), Unicamp 60 h (CV717); madeira EESC 60 h (SET0406), Unicamp 30 h (CV614), Poli com PEF3530 ativada em 15/07/2026 e caráter não confirmado.

### 3.2 Poli-USP (PEF) em detalhe

- **PEF3404 Pontes e Grandes Estruturas** (2 créditos-aula + 1 trabalho, ativação 2025): sistemas estruturais; história e classificação das pontes; ações; meso e infraestrutura com vinculação, rigidez de apoios, distribuição longitudinal e P-Delta; edifícios de andares múltiplos e especiais; estruturas mistas; membranas; cascas delgadas e reticuladas. Bibliografia: Fusco (1976), Leonhardt & Mönnig (1977), Montoya et al. (2009), Pfeil, Mason, Mathivat & Ferroux, Margarido (2003) e obras de cascas e membranas. Código anterior com o mesmo nome: PEF2404 (2003, responsável cadastrado Kalil José Skaf). Sem oferecimento em 2027.1.
- **PEF3523 Tópicos Avançados em Pontes** (4 créditos-aula): seções celulares (análise longitudinal e transversal), obras por fases e redistribuição por fluência, balanços sucessivos e controle de flechas, estaiadas (forças de implantação nos estais), incrementos sucessivos e cimbramentos móveis. Turma 2027.1 com Oyamada, 25 vagas.
- Quadro atual do PEF (página de docentes) inclui Fernando Rebouças Stucchi, Kalil José Skaf, Rui Nobhiro Oyamada, Ruy Marcelo de Oliveira Pauletti, Túlio Nogueira Bittencourt e Valério da Silva Almeida. Stucchi tem trabalho sobre interação flexão-cortante em almas de vigas caixão (2001); cargo e disciplinas atuais dele não foram confirmados.
- Péricles Brasiliense Fusco e João Cyro André não estão no quadro atual. O status de ambos (aposentado ou in memoriam) não foi confirmado. Fusco segue citado nas ementas de PEF3404 e PEF3523; João Cyro André aparece em material da PEF3401 de agosto de 2023.
- Os códigos PEF3508 (Tópicos Especiais em Geotecnia Ambiental, Maria Eugênia Gimenez Boscov) e PEF3512 (Trabalho de Formatura em Projeto Estrutural e Geotécnico II, Pauletti) não são de pontes.

### 3.3 Unicamp (FECFAU) em detalhe

- Curso 12 Engenharia Civil, catálogo 2026. CV817 Estruturas de Pontes: 15 h teóricas e 15 h práticas, oferecida em semestres pares, pré-requisito parcial CV716. Bibliografia: NBR 7187 (2021), "NBR-7189" (2013) com o título da NBR 7188, NBR 8681, Leonhardt v. 6, tabelas de Rüsch (1965), Pfeil (1979) e Marchetti (2008).
- CV815 Concreto Protendido (30 h, 8º) usa Cholfe & Bonilha (2018), Souza & Migliore Jr. (2021), Carvalho (2017) e o e-book de Hanai (EESC, 2005). CV717 Estruturas Metálicas (60 h, 7º) usa NBR 8800:2008, Fakury et al. (2016), Pfeil & Pfeil (2009), Andrade & Vellasco (2016) e Sáles, Munaiar Neto & Malite (2015). CV614 Estruturas de Madeira (30 h, 6º) já usa a NBR 7190:2022 e trata de MLC e CLT.
- Eletivas ligadas: CV092 Instabilidade e Flexo-Torção em Elementos Metálicos, CV912 e CV913 (aço), CV910 Concreto Armado III, CV921 Superestrutura Ferroviária, CV015 Dinâmica das Estruturas.
- O Departamento de Estruturas (DES), criado em 1995, tem 17 docentes; chefe Cilmar Donizeti Basaglia e vice Thomaz Eduardo Teixeira Buttignol (mandato até 19/12/2026). O docente de CV817 não foi confirmado.

### 3.4 Outros benchmarks

- **UFSCar (DECiv):** "Estruturas de Pontes" é optativa de 60 h no 9º período do PPC 2025, exige Estruturas de Concreto 2 e Estruturas de Aço 1, e pede o projeto de uma ponte mista e de uma ponte de concreto. Bibliografia: El Debs (2021), Marchetti (2. ed., 2018), Pfeil (1990) e Pinho (2007). Roberto Chust Carvalho aparece vinculado à UFSCar no último projeto FAPESP, com ensino de concreto armado e protendido; cargo atual não confirmado.
- **UNESP Bauru (FEB):** disciplina 2134 Pontes, Prof. Paulo Sérgio dos Santos Bastos. Programa de 2019 com Leonhardt (1979), Marchetti (2008), Mason (1977), O'Connor (1975), Pfeil (3. ed., 1983), Vasconcelos (*Pontes brasileiras*, 2. ed., 2012) e Barker & Puckett (2006); a página usa a apostila de El Debs & Takeya (2007) e os manuais DNIT/IPR 698 e 709. UNESP Ilha Solteira não foi verificada.
- **UFRGS:** o LEME (Laboratório de Ensaios e Modelos Estruturais, desde 1974, coordenado pela Prof.ª Ângela Gaio Graeff) tem histórico de vistorias de viadutos de Porto Alegre e inspeções da Ponte Internacional Mauá e da ponte rodoferroviária sobre o rio Tocantins, e apoia o PPGEC. A disciplina de Pontes aparece em plano de ensino de 2020/1 na etapa 10; código e carga não confirmados.
- **UFRJ/COPPE:** não verificada nesta rodada.
- **ETH Zürich:** 101-0138-00L Bridge Design, W. Kaufmann, 6 ECTS, primavera. Conteúdo em nove blocos (concepção, superestrutura, apoios, mesoestrutura, arcos, pórticos, vigas especiais, estaiadas e pênseis), com palestras de projetistas da indústria. Bibliografia: Menn, *Prestressed Concrete Bridges* (1990), e Hirt & Lebet, *Steel Bridges* (2013). Exige aço, mistas, concreto armado e protendido já cursados.
- **MIT:** o catálogo do Course 1 não tem disciplina de pontes. O tema entra em 1.562 Structural Design Project I (projeto em equipe de estrutura de grande vão) e em 1.582 Design of Steel Structures (que cita pontes entre os sistemas e não é oferecida regularmente).

### 3.5 Leitura do comparativo

- Em carga dedicada a pontes, a EESC lidera entre as brasileiras: 75 h obrigatórias e mais 120 h optativas em aço e madeira. A Poli tem 60 h obrigatórias de concepção e 60 h eletivas de grandes pontes de concreto. A Unicamp tem 30 h obrigatórias.
- Entre as brasileiras lidas, só EESC (SET0622) e UFSCar pedem projeto de ponte mista, e só a EESC tem disciplina de pontes de madeira.
- A ETH coloca pontes no mestrado, depois de aço, mistas e protendido, e cobre todos os materiais numa disciplina; é o modelo mais próximo da soma SET0412 + SET0622 + SET0617.
- Pfeil, *Pontes em concreto armado*, é o único livro presente nas cinco escolas brasileiras com ementa lida (EESC, Poli, Unicamp, UFSCar, UNESP). Leonhardt aparece em quatro (o v. 6 explicitamente em três; a Poli cita a coleção de Leonhardt & Mönnig); Marchetti em três.

## 4. Bibliografia por tema

Legenda: V = verificado em ementa oficial, catálogo ou fonte primária; P = parcial; N = não localizado.

### 4.1 Concreto armado e protendido

| Referência | Onde aparece | V/P/N |
| --- | --- | --- |
| EL DEBS, M. K. *Pontes de concreto com ênfase na aplicação de elementos pré-moldados*. São Paulo: Oficina de Textos, 2021. 480 p. | SET0412; UFSCar | V |
| EL DEBS, M. K.; TAKEYA, T. *Introdução às pontes de concreto*. Texto provisório de apoio à SET 412. São Carlos: EESC-USP, 2007 e 2010 | SET0412 (slides 2026.2); UNESP | V |
| EL DEBS, M. K.; TAKEYA, T. *Pontes de concreto*. São Carlos: EESC-USP, 1995 (notas de aula, fascículos 1 a 7) | SET0412; SET0622 | V |
| LEONHARDT, F. *Construções de concreto*, v. 6: princípios básicos da construção de pontes de concreto. Rio de Janeiro: Interciência, 1979. 241 p. | SET0412; CV817; UNESP; Poli (Leonhardt & Mönnig, 1977) | V |
| PFEIL, W. *Pontes em concreto armado*: elementos de projeto, solicitações, superestrutura. Rio de Janeiro: LTC, 1979 (3. ed. 1983) | todas as brasileiras lidas | V |
| MARCHETTI, O. *Pontes de concreto armado*. São Paulo: Blucher, 2008 (2. ed. 2018) | CV817; UNESP; UFSCar | V |
| MASON, J. *Pontes em concreto armado e protendido*: princípios do projeto e cálculo. Rio de Janeiro: LTC, 1977. 305 p. | UNESP; PEF3404; PEF3523 | V |
| O'CONNOR, C. *Pontes*: superestruturas. Rio de Janeiro: LTC/EDUSP, 1975. v. 1 | UNESP | V |
| RÜSCH, H. *Berechnungstafeln für rechtwinklige Fahrbahnplatten von Straßenbrücken*. Berlin: Ernst & Sohn, 1965 | CV817 | V |
| VASCONCELOS, A. C. *Pontes brasileiras*. 2. ed. São Paulo: ed. do autor, 2012 | UNESP | V |
| FUSCO, P. B. *Fundamentos do projeto estrutural*. São Paulo: EDUSP/McGraw-Hill, 1976 | PEF3404; PEF3523 | V |
| MENN, C. *Prestressed concrete bridges*. Basel: Birkhäuser, 1990 | ETH | V |
| BARKER, R. M.; PUCKETT, J. A. *Design of highway bridges*: an LRFD approach. Wiley, 2006 | UNESP (grafado "A.P. Jay") | P |
| Stucchi, apostila de pontes da EPUSP | arquivo no e-Disciplinas; fora das ementas oficiais | P |
| HANAI, J. B. *Fundamentos do concreto protendido*. EESC-USP, 2005 (e-book); CARVALHO, R. C. *Estruturas em concreto protendido*. 2. ed. Pini, 2017; CHOLFE, L.; BONILHA, L. *Concreto protendido*. 2. ed. Oficina de Textos, 2018 | CV815 | V |

### 4.2 Pontes metálicas e mistas

| Referência | Onde aparece | V/P/N |
| --- | --- | --- |
| MASON, J. *Pontes metálicas e mistas em viga reta*: projeto e cálculo. Rio de Janeiro: LTC, 1976 | SET0622 | V |
| PINHO, F. O.; BELLEI, I. H. *Pontes e viadutos em vigas mistas*. Rio de Janeiro: IBS/CBCA, 2007 (Manual de Construção em Aço) | SET0622; UFSCar | V |
| PFEIL, W. "Pontes em aço" (título do pedido) | nenhuma | N |
| PFEIL, W.; PFEIL, M. *Estruturas de aço*: dimensionamento prático. LTC, 8. ed. 2009 (9. ed. 2021). Livro de edificações | CV717 | V |
| MALITE, M. et al. *Ponte rodoferroviária sobre o rio Paraná*: prova-de-carga. EESC-USP, 1998. Relatório técnico | SET0622 | V |
| GONÇALVES, R. M. *Alguns aspectos relativos à inspeção e recuperação de pontes de aço*: ênfase em pontes ferroviárias. Tese, EESC-USP, 1992 | SET0622; SET5816 | V |
| SIDERBRÁS. *Pontes rodoviárias metálicas*: parte II, pontes padronizadas. Brasília, 1989 | SET0622 | V |
| MEYER, K. F. *Estruturas metálicas*: passarelas e pontes para dutos, 1996; HARDING, J. E. et al. *Bridge management*, 1990 | SET0622 | V |
| HIRT, M. A.; LEBET, J.-P. *Steel bridges*. EPFL Press, 2013 | ETH | V |
| FAKURY, R. H. et al. (2016); QUEIROZ, G. et al. (2001); SÁLES, MUNAIAR NETO & MALITE (2015) | CV717 | V |

Malite não tem livro de pontes; nas fontes, a contribuição dele ao tema é a disciplina SET0622 e a prova de carga de 1998.

### 4.3 Pontes de madeira

| Referência | Onde aparece | V/P/N |
| --- | --- | --- |
| CALIL JUNIOR, C.; DIAS, A. A.; GÓES, J. L. N.; CHEUNG, A. B.; STAMATO, G. C.; PIGOZZO, J. C.; OKIMOTO, F. S.; LOGSDON, N. B.; BRAZOLIN, S.; LANA, E. L. *Manual de projeto e construção de pontes de madeira*. São Carlos: Suprema, 2006. 252 p. ISBN 85-98156-19-1 | catálogo de livros do SET | V |
| CALIL JUNIOR, C.; OKIMOTO, F. S. *Pontes de madeira*. Notas de aula. EESC-USP, 1997. 72 p. | SET0617 | V |
| RITTER, M. A. *Timber bridges*: design, construction, inspection, and maintenance. Washington: USDA Forest Service, 1990. EM 7700-8. 944 p. | referência do pedido; SET0617 cita "TBIRC, 1991" (não confirmado que seja o mesmo) | V |
| OKIMOTO, F. S. *Análise da perda de protensão em pontes protendidas de madeira*. Tese, EESC-USP, 2001 | teses LaMEM | V |
| FONTE, T. F. *Pontes protendidas de eucalipto citriodora*. Dissertação, EESC-USP, 2004 | teses LaMEM | V |
| Alves (2002) e Acosta (2015), dissertações EESC sobre pontes protendidas (vigas T; cordoalhas engraxadas) | teses LaMEM | P |
| CALIL JUNIOR, C.; BRITO, L. D. *Manual de projeto e construção de estruturas com peças roliças de madeira de reflorestamento*. EESC-USP, 2010 | catálogo do SET | V |
| BAKHT, B.; JAEGER, L. G. *Bridge analysis simplified*, 1985 | SET0617 | P |
| *Wood handbook* FPL-GTR-190 (2010); Calil Jr. et al., *Estruturas de madeira*, Elsevier (2019) | CV614 | V / P |

### 4.4 Normas: situação em 01/12/2026

| Norma | Título e data vigentes | O que as ementas citam |
| --- | --- | --- |
| NBR 7187 | Projeto de pontes, viadutos e passarelas de concreto, 07/2021 | SET0412 e CV817 usam o título antigo, de 2003 |
| NBR 7188 | Ações devido ao tráfego de veículos rodoviários e de pedestres em pontes, viadutos e passarelas, 17/01/2024, errata 12/2024 | JupiterWeb de SET0412 e SET0622: edição 2013. Slides de SET 412 em 2026.2: 2024. CV817: "NBR-7189" |
| NBR 6118 | Projeto de estruturas de concreto, 2023 | SET0412 em dia; CV815 ainda 2014 |
| NBR 8681 | Ações e segurança nas estruturas, 2003 | SET0412, CV817, CV815 |
| NBR 9452 | Inspeção de pontes, viadutos e passarelas, 12/2023 (abrange concreto, aço e mistas, segundo literatura) | nenhuma ementa lida |
| NBR 16694 | Projeto de pontes rodoviárias de aço e mistas de aço e concreto, 07/2020, errata 08/2023, confirmada 12/2025 | nenhuma ementa lida |
| NBR 8800 | Projeto de estruturas de aço e de estruturas mistas de aço e concreto de edificações, 02/10/2024 | CV717 ainda 2008. Não é norma de pontes |
| NBR 7190 | Projeto de estruturas de madeira, partes 1 a 7, 2022 (parte 1 em 06/2022; parte 6 MLC; parte 7 CLT) | CV614 em dia; SET0617 cita "1996" |
| NBR 7189 / NBR 17245 | A NBR 7189 (cargas ferroviárias) foi cancelada em 2015. A NBR 17245 (tráfego ferroviário e metroferroviário) tem edição 06/2026 nos catálogos | SET0622 ainda cita a NBR 7189 de 1985. Não confirmado que a 17245 seja a substituta formal |
| DNIT 010/2024-PRO | Inspeções de pontes, viadutos e passarelas rodoviárias | nenhuma |
| AASHTO LRFD BDS | 10ª edição, 2024 | SET0622 cita 2012 |
| Eurocódigos EN 1992-2, 1993-2, 1994-2, 1995-2 | edição vigente não verificada (transição para a 2ª geração) | CV614 cita só EN 1995-1-1:2004 |

### 4.5 Correções ao pedido

- "Pfeil, *Pontes em Aço*": não localizado. Para aço e mistas, use Mason (1976) e Pinho & Bellei (2007).
- "Calil Jr. & Dias, *Pontes de Madeira*": é o *Manual de projeto e construção de pontes de madeira* (2006), com dez autores.
- "Malite" como livro de pontes: não existe nas fontes; há o relatório de prova de carga (1998).
- NBR 8800 como norma de pontes metálicas: a norma de pontes é a NBR 16694:2020.
- "Stucchi" como livro: só há indício de apostila no e-Disciplinas; não está nas ementas oficiais da Poli.
- PEF3508 e PEF3512 não são disciplinas de pontes.

## 5. Pontes metálicas, mistas e de madeira no Brasil: onde cada sistema vence

As faixas de vão marcadas como "julgamento" são indicativas e não vêm das fontes; dependem de carga, geometria, logística e preço do material. O que vem de fonte está indicado.

| Sistema | Faixa de vão indicativa | Onde vence | Limitações e manutenção | Evidência |
| --- | --- | --- | --- | --- |
| Concreto armado moldado no local (laje, vigas T) | laje até ~15 m; viga T até ~25-30 m (julgamento) | Obras rodoviárias correntes, com material e mão de obra locais | Cimbramento, prazo, peso próprio, fadiga em longarinas | É o objeto do trabalho de SET0412 e das ementas de CV817 e UNESP 2134 |
| Concreto protendido com vigas pré-moldadas | ~20-45 m (julgamento) | Vãos repetidos, industrialização, lançamento de vigas | Transporte e içamento; juntas e apoios | El Debs (2021) centra o livro de pontes no pré-moldado; SET0608 |
| Concreto protendido em caixão (balanços sucessivos, lançamento incremental, cimbramento móvel) e estaiadas | ~60-250 m em caixão; estaiadas acima de ~200 m (julgamento) | Grandes vãos sem cimbramento no solo | Fluência, controle de flechas, projeto por fases, inspeção de cabos | PEF3523. A primeira ponte de concreto em balanços sucessivos foi a do rio do Peixe, entre Herval d'Oeste e Joaçaba (SC), em 1930, destruída pela enchente de 1983 (El Debs & Takeya, 2007) |
| Mista aço-concreto em vigas de alma cheia | ~20-80 m, mais em contínuas (julgamento) | Viadutos urbanos e obras com prazo curto: peças leves, montagem rápida, menos interferência no tráfego | Fadiga, redundância, corrosão e pintura, custo do aço, fabricação especializada | Ementa de SET0622 e da UFSCar; NBR 16694:2020 com flecha L/800, ou L/1000 com pedestres (fonte secundária) |
| Treliça metálica | 50-120 m biapoiada, até 250 m contínua, altura de 1/8 a 1/15 do vão | Cargas pesadas e ferrovias; peças transportáveis | Muitas ligações, fadiga, pintura | Pinho & Bellei (2007, p. 22), citado em trabalho acadêmico; tese de Gonçalves (1992); prova de carga da ponte rodoferroviária sobre o rio Paraná (1998) |
| Estaiada com tabuleiro misto aço-concreto | ~200-600 m de vão principal (julgamento) | Grandes vãos: tabuleiro mais leve que o de concreto, menos carga nos estais e torres, montagem em balanço com aduelas metálicas e lajes pré-moldadas | Montagem especializada, fadiga em ligações e ancoragens, inspeção e troca de estais | PEF3523 trata de estaiadas com foco em concreto; ETH 101-0138 cobre estaiadas e pênseis em todos os materiais. Nenhuma fonte brasileira sobre estaiadas mistas foi localizada nesta rodada |
| Madeira em vigas de peças roliças ou serradas | até ~10-12 m (julgamento) | Estradas rurais e vicinais, madeira de reflorestamento local, construção simples | Tratamento preservativo, classificação, detalhes contra água, inspeção periódica | Ementa de SET0617 ("deficiência da infraestrutura viária nacional"); Manual de 2006 |
| Madeira em tabuleiro laminado protendido (placa, T, caixão) | placa ~5-10 m; T e caixão maiores (julgamento) | Pontes rurais curtas com peças de pequena seção solidarizadas por protensão | Perda de protensão (reprotensão), proteção das barras e cordoalhas | LaMEM: pesquisa desde 1995; Okimoto (1997, viável técnica e economicamente para estradas vicinais; tese de 2001 sobre perda de protensão); Fonte (2004, primeira ponte protendida de madeira da América do Sul); Acosta (2015) |
| Madeira laminada colada (MLC) | ~15-40 m (julgamento) | Passarelas e pontes leves de vão médio, pré-fabricadas | Indústria de MLC, controle de colagem, proteção contra umidade | SET0617 inclui vigas de MLC; CV614 trata de MLC e CLT; NBR 7190-6 e 7190-7 |
| Mista madeira-concreto (peças roliças + tabuleiro de concreto) | ~6-15 m (julgamento) | Pontes vicinais em que o concreto protege a madeira e distribui a carga de roda | Conectores, fluência, interface | SET0617; pesquisa de Julio Soriano (FEAGRI-Unicamp) em mistas concreto-madeira |

### 5.1 Madeira protendida: o caso do LaMEM

- O tabuleiro laminado protendido nasceu no Canadá nos anos 1970 para reabilitar tabuleiros pregados (Fonte, 2004).
- No Brasil, a pesquisa com madeiras nacionais e de reflorestamento corre desde 1995 no LaMEM/EESC (Urrea Ceferino, 2013, citado por Acosta, 2015). Okimoto apresentou em 1997 o sistema como alternativa técnica e economicamente viável para estradas rurais e defendeu em 2001 a tese sobre perda de protensão, orientada por Calil Junior.
- Fonte (2004) projetou e construiu a primeira ponte protendida de madeira da América do Sul, em eucalipto citriodora, e avaliou com provas de carga o efeito de guarda-rodas e defensas na rigidez do tabuleiro. O mesmo caso aparece em artigo da revista *Engenharia Agrícola* (2007).
- Seguiram Alves (2002, vigas T) e Acosta (2015, cordoalhas engraxadas e equação de perda de protensão).
- Na graduação, o tema está em SET0617; nenhuma outra escola comparada tem disciplina de pontes de madeira.

### 5.2 Aço e mistas

- A vantagem do aço e da mista está no prazo e na logística: peças leves, montagem com guindaste ou lançamento, canteiro pequeno e pouca interrupção do tráfego. É o caso típico de viaduto urbano. O preço do aço e a fabricação especializada pesam contra.
- O ensino de projeto de tabuleiro misto existe na EESC (SET0622, Malite) e na UFSCar. Nicoletti, docente do SET, declara "pontes mistas de aço e concreto" como linha de pesquisa e é responsável por SET0633.
- A norma brasileira específica (NBR 16694:2020) e a AASHTO de 2024 ainda não chegaram às ementas lidas.

### 5.3 Síntese

1. Concreto domina o ensino e o estoque de obras; é a única tipologia com projeto obrigatório nas grades lidas (SET0412, CV817).
2. Aço e mista vencem quando prazo, peso e interferência no tráfego pesam mais que o custo do material.
3. Madeira vence em vãos curtos rurais e vicinais com material de reflorestamento; o LaMEM/EESC é a referência nacional e mantém a única disciplina do tema entre as escolas comparadas.
4. Inspeção e manutenção têm norma atualizada (NBR 9452:2023; DNIT 010/2024-PRO), mas nas ementas aparecem só como tópico de SET0622 e SET0617.

## 6. Pendências e limites

- Status de Péricles Brasiliense Fusco, João Cyro André e Dante Martinelli (além de aposentado): não confirmado.
- Formação, disciplinas e obras dos aposentados da lista de 2019 (Takeya, Giongo, Libânio, Hanai, Sáles, Gonçalves): só o status e a autoria citada nas ementas foram confirmados.
- Docentes de CV817 (Unicamp) e da disciplina de pontes da UFSCar: não confirmados.
- PEF3404: período ideal 8 confirmado na lista de requisitos; o caráter obrigatório não aparece explícito na grade de 2027, que só lista os obrigatórios até o 6º semestre.
- UFRJ/COPPE e UNESP Ilha Solteira: não verificadas.
- UFRGS: plano de Pontes 2020/1 conhecido só pela busca; o arquivo recusou conexão.
- Edição vigente dos Eurocódigos de pontes: não verificada.
- El Debs (2021): confirmado em duas ementas oficiais; a página da editora não foi consultada.
- O site do SET exige senha desde ao menos 01/12/2026; os dados do departamento vêm de cópias do Wayback de 2019 a 2026.

## 7. Fontes

SET/EESC (cópias do Wayback do site oficial):

- Docentes (21/10/2026): https://web.archive.org/web/20261021044059/https://set.eesc.usp.br/docentes/
- Histórico (14/04/2026): https://web.archive.org/web/20260414152031/https://set.eesc.usp.br/historico/
- Livros e e-books (16/10/2026): https://web.archive.org/web/20261016090545/https://set.eesc.usp.br/livros-e-ebooks/
- Aposentados (28/12/2019): https://web.archive.org/web/20191228003719/http://www.set.eesc.usp.br/portal/pt/docentes/52-aposentados
- Linhas de pesquisa: https://web.archive.org/web/20260315141325/https://set.eesc.usp.br/estruturas-de-concreto-e-alvenaria/ ; https://web.archive.org/web/20260512003634/https://set.eesc.usp.br/estruturas-metalicas/ ; https://web.archive.org/web/20261016063106/https://set.eesc.usp.br/estruturas-de-madeira/
- Catálogo da pós (09/03/2026): https://web.archive.org/web/20260309121906/https://ppgset.eesc.usp.br/catalogo-completo-de-disciplinas/

JupiterWeb (consulta 01/12/2026):

- Lista SET: https://uspdigital.usp.br/jupiterweb/jupDisciplinaLista?codcg=18&pfxdisval=SET&tipo=D
- Grade EESC 18023: https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=18&codcur=18023&codhab=0&tipo=N
- Fichas: https://uspdigital.usp.br/jupiterweb/obterDisciplina?sgldis=SET0412 (trocar o código para SET0622, SET0617, SET0633, SET0411, SET0608, SET0610, SET0406, SET0417, SET0418, PEF3404, PEF3523, PEF3402, PEF3403, PEF3303, PEF3525, PEF3503, PEF3530, PEF3508, PEF3512, PEF2404)
- Turmas: https://uspdigital.usp.br/jupiterweb/obterTurma?sgldis=SET0412 (idem SET0622, SET0617, SET0633, PEF3523, PEF3402, PEF3404, PEF3530)
- Requisitos: https://uspdigital.usp.br/jupiterweb/listarCursosRequisitos?coddis=PEF3404 (idem PEF3523, PEF3402)
- Lista PEF: https://uspdigital.usp.br/jupiterweb/jupDisciplinaLista?codcg=3&pfxdisval=PEF&tipo=D
- Grade Poli Civil: https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3023&codhab=3000&tipo=N
- Docentes do PEF: https://sites.usp.br/pef/docentes/

Unicamp:

- Currículo 12: https://www.dac.unicamp.br/sistemas/catalogos/grad/catalogo2026/cursos/12g/curriculo.html
- Proposta de currículo: https://www.dac.unicamp.br/sistemas/catalogos/grad/catalogo2026/cursos/12g/sugestao.html
- Ementas CV: https://www.dac.unicamp.br/sistemas/catalogos/grad/catalogo2026/disciplinas/cv.html
- DES/FECFAU: https://www.fecfau.unicamp.br/departamentos/des/ ; docentes: https://www.fecfau.unicamp.br/docentes/

Outras escolas:

- UFSCar PPC 2025: https://www.deciv.ufscar.br/wp-content/uploads/2026/07/PPC-2025-ECiv-Vers%C3%A3o-Final-Corrigida.pdf
- UNESP Bauru: https://wwwp.feb.unesp.br/pbastos/pag_pontes.htm ; programa: https://wwwp.feb.unesp.br/pbastos/pontes/Programa.pdf ; apostila El Debs & Takeya (2007): https://wwwp.feb.unesp.br/pbastos/pontes/Apost.%20Pontes%20-%20Mounir-Takeya.pdf
- UFRGS LEME: https://www.ufrgs.br/leme/ ; plano de Pontes 2020/1: https://www.ufrgs.br/comgradcivil/?mdocs-file=1292
- ETH 101-0138-00L: https://www.vvz.ethz.ch/Vorlesungsverzeichnis/lerneinheit.view?lerneinheitId=198243&semkez=2026S&ansicht=KATALOGDATEN&lang=en
- MIT Course 1: https://catalog.mit.edu/subjects/1/

Pessoas:

- Julio Soriano: https://www.escavador.com/sobre/1033923/julio-soriano ; https://bv.fapesp.br/pt/pesquisador/666294/
- André Luis Christoforo: https://bv.fapesp.br/pt/pesquisador/686907/ ; https://teses.usp.br/teses/disponiveis/18/18134/tde-10042008-092846/
- Wilson Venturini: https://agencia.fapesp.br/index.php/engenheiro-wilson-venturini-morre-aos-62-anos/12505
- Roberto Chust Carvalho: https://bv.fapesp.br/pt/pesquisador/3210/
- Péricles B. Fusco: https://bv.fapesp.br/pt/pesquisador/807/
- F. R. Stucchi (2001): https://repositorio.usp.br/item/002126161
- João Cyro André (PEF3401, 2023): https://edisciplinas.usp.br/mod/resource/view.php?id=4951914

Normas e referências:

- NBR 16694: https://www.normas.com.br/visualizar/abnt-nbr-nm/12786/abnt-nbr16694-projeto-de-pontes-rodoviarias-de-aco-e-mistas-de-aco-e-concreto ; limites de flecha: https://periodicos.ifpb.edu.br/index.php/principia/article/download/4860/1862
- NBR 7188:2024: https://normas.com.br/visualizar/abnt-nbr-nm/5216/abnt-nbr7188-acoes-devido-ao-trafego-de-veiculos-rodoviarios-e-de-pedestres-em-pontes-viadutos-e-passarelas ; https://shop.standards.ie/en-ie/standards/abnt-nbr-7188-2024-780232_saig_nbr_nbr_3364343/
- NBR 7187:2021: https://www.normas.com.br/visualizar/abnt-nbr-nm/5212/abnt-nbr7187-projeto-de-pontes-viadutos-e-passarelas-de-concreto
- NBR 9452:2023: https://normas.com.br/visualizar/abnt-nbr-nm/5975/abnt-nbr9452-inspecao-de-pontes-viadutos-e-passarelas-procedimento
- NBR 7190:2022: https://cbic.org.br/inovacao/2022/07/21/normas-de-madeira-e-destaque-no-boletim-de-normas-tecnicas-da-cbic/ ; https://www.target.com.br/produtos/normas-tecnicas/46004/nbr7190-1-projeto-de-estruturas-de-madeira-parte-1-criterios-de-dimensionamento
- NBR 8800:2024: https://cbic.org.br/inovacao/2024/11/19/cbic-divulga-boletim-de-normas-tecnicas-de-outubro-e-novembro/
- NBR 17245: https://www.normas.com.br/visualizar/abnt-nbr-nm/14214/abnt-nbr17245-acoes-devidas-ao-trafego-de-veiculos-ferroviarios-e-metroferroviarios-em-pontes-viadutos-e-outras-estruturas ; cancelamento da NBR 7189 (ANTF): https://www.antf.org.br/_uploads/2021/09/REAVALIA%C3%87%C3%83O-DO-TREM-TIPO-FERROVIARIO-BRASILEIRO.pdf
- DNIT 010/2024-PRO: https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/procedimento-pro/dnit_010_2024_pro.pdf
- AASHTO LRFD 10ª ed.: https://aashtojournal.transportation.org/?p=35206
- Ritter (1990): https://libcat.library.tamu.edu/Record/in00000925615 ; https://webarchive.library.unt.edu/eot2008/20090304231706/http://www.fpl.fs.fed.us/wit/documents/em7700_8/em7700_8.html
- Pinho & Bellei (2007), citado: https://repositorio.uniceub.br/jspui/bitstream/235/9549/1/21214411.pdf
- Teses LaMEM: https://producaocientifica.eesc.usp.br/producao/2002DO_FernandoSergioOkimoto.pdf ; https://producaocientifica.eesc.usp.br/producao/2004ME_ThalitaFernandesdaFonte.pdf ; https://producaocientifica.eesc.usp.br/producao/2002ME_NiveaMaraPereiraAlves.pdf ; https://producaocientifica.eesc.usp.br/producao/2015ME_CaioCesarVelosoAcosta.pdf ; Okimoto (1997): https://bdtd.ufcg.edu.br/bitstream/riufcg/39093/1/PONTES%20PROTENDIDAS%20DE%20MADEIRA%20-%20EVENTO%20CONBEA%20UFCG%201997.pdf ; Engenharia Agrícola (2007): https://doaj.org/article/7bef1309765f4970933d72f0c5ce3e84
