/**
 * AutomaQuizzData.js — Complete declarative dataset for AutomaQuizz:
 * - 4 Difficulty Protocols (Barata, Calouro, Veterano INF, Doentio)
 * - Chomsky Hierarchy class names & Prof. Álvaro tutorial Q&A
 * - All 35 Formal Languages & Automata questions (hintNoSpoiler + whyCorrect)
 * - Complete collection of 50 collectible stickers (Comum, Raro, Épico, Lendário)
 */

export const DIFFICULTIES = {
  barata: {
    label: 'BARATA',
    coef: 0.2,
    coefLabel: '20%',
    maxAttempts: 4,
    maxErrors: 50,
    timeSec: null,
    allowHintBtn: true,
  },
  calouro: {
    label: 'CALOURO',
    coef: 0.8,
    coefLabel: '80%',
    maxAttempts: 3,
    maxErrors: 10,
    timeSec: 22,
    allowHintBtn: true,
  },
  veterano: {
    label: 'VETERANO INF',
    coef: 1.0,
    coefLabel: '100%',
    maxAttempts: 2,
    maxErrors: 5,
    timeSec: 15,
    allowHintBtn: false,
  },
  doentio: {
    label: 'DOENTIO',
    coef: 1.3,
    coefLabel: '130%',
    maxAttempts: 1,
    maxErrors: 2,
    timeSec: 8,
    allowHintBtn: false,
  },
};

export const CLASS_FULL_NAMES = {
  LR: 'LR — Linguagens Regulares (Autômato Finito)',
  LLC: 'LLC — Linguagens Livres de Contexto (Autômato com Pilha)',
  LRec: 'LRec — Linguagens Recursivas (MT que Sempre Para)',
  LRE: 'LRE — Linguagens Recursivamente Enumeráveis (MT Geral)',
  LNRE: 'LNRE — Não Recursivamente Enumeráveis (Fora de qualquer MT)',
};

export const PROFESSOR_ANSWERS = {
  adesivos:
    "Os adesivos começam a dropar a partir da Chain x2 (0% em x1, 24% em x2, escalando até 95% em x7+!). Correntes maiores também aumentam o peso dos Épicos e Lendários. Clique em 'ÁLBUM & PLACAR' no topo para ver sua coleção!",
  dica_btn:
    'Nos modos Barata e Calouro, o botão [?] DICA DO SOR fica ativo logo abaixo do meu monitor! Se bater dúvida, clique nele para abrir uma orientação conceitual sem spoiler da resposta.',
  lrec_lre:
    'Na LRec (Recursiva), existe uma Máquina de Turing que SEMPRE PARA (aceita ou rejeita). Na LRE, a MT aceita palavras da linguagem, mas pode entrar em loop infinito para palavras fora dela!',
  pilha_nd:
    "Um Autômato com Pilha Determinístico (APD) não sabe em qual ponto do meio de um palíndromo parar de empilhar. O não-determinismo (APND) permite 'adivinhar' o centro, tornando LLC mais poderosa!",
};

export const QUESTION_BANK = [
  // --- 10 QUESTÕES EXATAS DO QUESTIONÁRIO ORIGINAL ---
  {
    q: 'Inclui a menor e a maior linguagens possíveis sobre qualquer alfabeto.',
    ans: 'LR',
    hintNoSpoiler:
      'Pense nos dois extremos sobre um alfabeto Σ: a linguagem vazia (∅, nenhuma palavra) e a linguagem universal (Σ*, todas as palavras). Qual é o reconhecedor mais simples que resolve ambos?',
    whyCorrect:
      'A menor linguagem (∅) e a maior (Σ*) sobre qualquer alfabeto Σ são reconhecidas por Autômatos Finitos triviais (com 1 estado), pertencendo portanto à menor classe: LR (Linguagens Regulares).',
  },
  {
    q: 'Não podem ser geradas por uma gramática irrestrita.',
    ans: 'LNRE',
    hintNoSpoiler:
      'Na Hierarquia de Chomsky, a Gramática Irrestrita (Tipo 0) equivale exatamente às Máquinas de Turing. Onde ficam as linguagens que escapam até mesmo dela?',
    whyCorrect:
      'Gramáticas irrestritas geram exatamente a classe LRE (equivalente às Máquinas de Turing). Linguagens que não podem ser geradas por nenhuma gramática irrestrita estão fora do alcance de qualquer MT, pertencendo a LNRE.',
  },
  {
    q: 'Seu reconhecedor é capaz de simular um autômato com pilha qualquer.',
    ans: 'LRE',
    hintNoSpoiler:
      'Para simular um autômato com pilha arbitrário, o reconhecedor precisa de memória auxiliar ilimitada capaz de reproduzir empilhamentos e desempilhamentos gerais.',
    whyCorrect:
      'Na classificação clássica da lista, a Máquina de Turing geral (reconhecedor de LRE) possui fita ilimitada capaz de simular o funcionamento de qualquer autômato com pilha.',
  },
  {
    q: 'Maior classe de linguagens fechada sob complemento, dentre as opções.',
    ans: 'LRec',
    hintNoSpoiler:
      "Para fechar sob complemento, precisamos garantir que o reconhecedor pare e rejeite palavras fora da linguagem (sem loop), permitindo inverter os estados 'aceita' e 'rejeita'.",
    whyCorrect:
      'LRec é a maior classe fechada sob complemento pois suas Máquinas de Turing sempre param (basta inverter aceita/rejeita). Já LRE não é fechada sob complemento porque suas MTs podem entrar em loop infinito.',
  },
  {
    q: 'Seu reconhecedor sempre para.',
    ans: 'LR',
    hintNoSpoiler:
      'Entre todas as classes, qual é a MENOR cujo modelo reconhecedor lê cada símbolo da entrada uma única vez e obrigatoriamente para ao terminar a palavra?',
    whyCorrect:
      'Autômatos Finitos (reconhecedores de LR) consomem um símbolo da entrada por transição sem retroceder e sempre param ao final da leitura. (LRec também sempre para, mas LR é a menor classe!).',
  },
  {
    q: 'A possibilidade de não-determinismo muda o poder computacional de seu reconhecedor.',
    ans: 'LLC',
    hintNoSpoiler:
      'Nos Autômatos Finitos (AFD = AFN) e nas Máquinas de Turing (MTD = MTN), o não-determinismo não adiciona poder. Em qual classe intermediária o não-determinismo é estritamente mais forte?',
    whyCorrect:
      'Em LLC, o Autômato com Pilha Não-Determinístico (APND) reconhece linguagens como {wwᴿ}, enquanto o Determinístico (APD) não consegue. Assim, APND > APD.',
  },
  {
    q: 'Não é possível listar todas as linguagens desta classe, mesmo dado tempo infinito.',
    ans: 'LNRE',
    hintNoSpoiler:
      'Todo autômato ou máquina possui uma descrição finita e pode ser enumerado (1º, 2º, 3º...). Qual classe reúne as linguagens incontáveis (não-enumeráveis)?',
    whyCorrect:
      'O conjunto de todas as linguagens sobre Σ é não-enumerável (argumento diagonal de Cantor), enquanto as Máquinas de Turing são enumeráveis. Logo, as linguagens em LNRE não podem ser listadas nem com tempo infinito.',
  },
  {
    q: 'Dado o alfabeto adequado, uma gramática desta classe consegue gerar qualquer expressão regular.',
    ans: 'LLC',
    hintNoSpoiler:
      'Expressões regulares geram linguagens da classe LR. Lembre-se da inclusão estrita LR ⊂ LLC ⊂ LRec ⊂ LRE: qual classe logo acima de LR já contém todas as gramáticas regulares?',
    whyCorrect:
      'Como LR ⊂ LLC, toda Gramática Regular é um caso particular de Gramática Livre de Contexto (GLC), gerando qualquer expressão regular.',
  },
  {
    q: 'Há linguagens nesta classe para as quais não existe máquina de Turing que sempre pare.',
    ans: 'LRE',
    hintNoSpoiler:
      'Pense no Problema da Parada (Linguagem Universal Lᵤ): existe uma Máquina de Turing que aceita quando o programa para, mas pode rodar para sempre quando não para.',
    whyCorrect:
      'Linguagens semidecidíveis como Lᵤ pertencem a LRE: são aceitas por uma Máquina de Turing, mas não existe nenhuma MT que sempre pare para decidi-las (caso contrário estariam em LRec).',
  },
  {
    q: 'Inclui a linguagem {ww | w ∈ {a,b}*}.',
    ans: 'LRec',
    hintNoSpoiler:
      'Diferente do palíndromo {wwᴿ}, comparar uma palavra repetida na mesma ordem {ww} exige conferir a 1ª metade contra a 2ª metade sem inverter a ordem.',
    whyCorrect:
      'A linguagem de cópia {ww} não é livre de contexto (excede uma única pilha), mas é facilmente decidida por uma Máquina de Turing que sempre para, pertencendo a LRec.',
  },

  // --- 25 QUESTÕES COMPLEMENTARES ---
  {
    q: 'Inclui a linguagem clássica {aⁿbⁿ | n ≥ 0}.',
    ans: 'LLC',
    hintNoSpoiler:
      "Um Autômato Finito não tem memória para contar 'n' arbitrário, mas uma estrutura LIFO (empilha 'a', desempilha no 'b') resolve perfeitamente.",
    whyCorrect:
      '{aⁿbⁿ} é o exemplo canônico de Linguagem Livre de Contexto (LLC): não é regular, mas é reconhecida por um Autômato com Pilha e gerada pela GLC S → aSb | ε.',
  },
  {
    q: 'Inclui a linguagem {aⁿbⁿcⁿ | n ≥ 0}.',
    ans: 'LRec',
    hintNoSpoiler:
      'Uma pilha só compara dois blocos por vez. Para igualar três contagens simultâneas (a, b e c), precisamos de uma fita de leitura e escrita que sempre termina.',
    whyCorrect:
      '{aⁿbⁿcⁿ} não é livre de contexto (falha no Lema do Bombeamento de LLC), mas é decidida em tempo polinomial por uma Máquina de Turing que sempre para (LRec).',
  },
  {
    q: 'Equivale exatamente às linguagens denotadas por Expressões Regulares.',
    ans: 'LR',
    hintNoSpoiler:
      'Pelo Teorema de Kleene, operações de união, concatenação e fecho de Kleene (*) correspondem exatamente ao modelo de estados finitos.',
    whyCorrect:
      'Pelo Teorema de Kleene, Expressões Regulares e Autômatos Finitos definem exatamente a mesma classe: LR (Linguagens Regulares).',
  },
  {
    q: 'Inclui a linguagem de aceitação da Máquina de Turing Universal (Lᵤ).',
    ans: 'LRE',
    hintNoSpoiler:
      'A Máquina Universal simula M sobre w: se M aceitar w, ela para e aceita; se M entrar em loop, ela também fica em loop.',
    whyCorrect:
      'Lᵤ = {⟨M, w⟩ | M aceita w} é semidecidível (reconhecível por MT geral, mas indecidível), sendo o exemplo clássico de LRE \\ LRec.',
  },
  {
    q: 'Inclui a linguagem diagonal L_d e seu complemento L̄_d.',
    ans: 'LNRE',
    hintNoSpoiler:
      'L̄_d reúne as máquinas Mᵢ que NÃO aceitam sua própria codificação wᵢ. Nenhuma Máquina de Turing consegue listar esses casos.',
    whyCorrect:
      'Pela diagonalização de Cantor, L̄_d não possui nenhuma Máquina de Turing que a reconheça, pertencendo a LNRE.',
  },
  {
    q: 'É fechada sob união, interseção, complemento, concatenação e fecho de Kleene.',
    ans: 'LR',
    hintNoSpoiler:
      'Busque a MENOR classe da hierarquia que suporta produto cartesiano de estados, inversão de estados finais e ε-transições sem sair da própria classe.',
    whyCorrect:
      'LR é a menor classe fechada sob todas as operações booleanas (união, interseção, complemento) e regulares (concatenação e estrela).',
  },
  {
    q: 'Não é fechada sob interseção nem sob complemento, mas é fechada sob união e concatenação.',
    ans: 'LLC',
    hintNoSpoiler:
      'Intersectar {aⁿbⁿcᵐ} e {aᵐbⁿcⁿ} gera {aⁿbⁿcⁿ}, que sai dessa classe porque exigiria duas pilhas independentes.',
    whyCorrect:
      'LLC é fechada sob união, concatenação e fecho de Kleene, mas NÃO é fechada sob interseção nem complemento.',
  },
  {
    q: 'Suas linguagens são geradas por Gramáticas Lineares à Direita.',
    ans: 'LR',
    hintNoSpoiler:
      'Produções no formato A → aB ou A → a (com no máximo um não-terminal sempre na extremidade direita) correspondem diretamente às transições de estados.',
    whyCorrect:
      'Gramáticas Lineares à Direita (ou à Esquerda) geram exatamente as Linguagens Regulares (LR).',
  },
  {
    q: 'Inclui o conjunto de todas as palavras palíndromas sobre {a, b}*.',
    ans: 'LLC',
    hintNoSpoiler:
      'Um palíndromo lê igual de trás para frente: a pilha guarda a primeira metade e desempilha comparando com a segunda metade.',
    whyCorrect:
      'Palíndromos são gerados pela GLC S → aSa | bSb | a | b | ε e reconhecidos por Autômato com Pilha, pertencendo a LLC.',
  },
  {
    q: 'Inclui o conjunto de parênteses bem balanceados.',
    ans: 'LLC',
    hintNoSpoiler:
      "Cada '(' abre um nível na pilha e cada ')' fecha esse nível — a base da análise sintática de linguagens de programação.",
    whyCorrect:
      'Parênteses bem balanceados exigem memória de pilha ilimitada (GLC: S → (S)S | ε), pertencendo a LLC.',
  },
  {
    q: 'Qualquer linguagem finita pertence a esta classe.',
    ans: 'LR',
    hintNoSpoiler:
      'Se há um número finito de palavras, podemos construir uma árvore de prefixos finita sem ciclos onde cada nó é um estado.',
    whyCorrect:
      'Toda linguagem finita é reconhecida por um AFD acíclico finito, pertencendo sempre à menor classe: LR.',
  },
  {
    q: 'O problema da vacuidade (L(G) = ∅) ainda é decidível para gramáticas desta classe, mas a equivalência (L(G₁) = L(G₂)) é indecidível.',
    ans: 'LLC',
    hintNoSpoiler:
      'Em LR tudo isso é decidível; em LRE nem a vacuidade é decidível. Qual é a classe intermediária onde testar se gera algo é decidível, mas testar igualdade não?',
    whyCorrect:
      'Para Gramáticas Livres de Contexto (LLC), sabemos decidir se L(G) = ∅ (eliminando símbolos inúteis), mas decidir se L(G₁) = L(G₂) é indecidível.',
  },
  {
    q: 'Uma linguagem L e seu complemento L̄ pertencem ambos a LRE se, e somente se, L pertence a esta classe.',
    ans: 'LRec',
    hintNoSpoiler:
      'Rodando em paralelo a MT que aceita L e a MT que aceita L̄, uma das duas obrigatoriamente aceita qualquer entrada em tempo finito!',
    whyCorrect:
      'Teorema clássico: se L ∈ LRE e L̄ ∈ LRE, podemos intercalar ambas as MTs para construir um decisor que sempre para, logo L ∈ LRec.',
  },
  {
    q: 'Inclui o complemento da Linguagem Universal (L̄ᵤ).',
    ans: 'LNRE',
    hintNoSpoiler:
      'Sabemos que Lᵤ ∈ LRE \\ LRec. Se L̄ᵤ também estivesse em LRE, Lᵤ seria decidível (LRec) — o que é impossível!',
    whyCorrect:
      'Como Lᵤ é semidecidível mas não decidível, seu complemento L̄ᵤ não pode ser reconhecido por nenhuma Máquina de Turing, estando em LNRE.',
  },
  {
    q: 'Seu reconhecedor possui memória auxiliar finita (apenas estados internos).',
    ans: 'LR',
    hintNoSpoiler:
      'Sem fita de rascunho e sem pilha: toda a informação sobre o prefixo já lido fica codificada apenas no estado atual.',
    whyCorrect:
      'Autômatos Finitos (LR) possuem exclusivamente um conjunto finito Q de estados internos, sem qualquer memória auxiliar externa.',
  },
  {
    q: 'Inclui a linguagem {aᵖ | p é um número primo}.',
    ans: 'LRec',
    hintNoSpoiler:
      'Testar primalidade quebra os lemas de bombeamento de LR e LLC, mas um algoritmo de divisão sempre termina com SIM ou NÃO.',
    whyCorrect:
      '{aᵖ | p primo} não é regular nem livre de contexto, mas é decidida por uma Máquina de Turing que sempre para (LRec).',
  },
  {
    q: 'Gera as linguagens através de produções no formato A → α, com A ∈ V e α ∈ (V ∪ Σ)*.',
    ans: 'LLC',
    hintNoSpoiler:
      "Observe o lado esquerdo da regra: há apenas um único não-terminal 'A' isolado, sem depender dos símbolos vizinhos (sem contexto).",
    whyCorrect:
      'Produções com um único não-terminal à esquerda definem exatamente as Gramáticas Livres de Contexto (LLC).',
  },
  {
    q: 'Gera as linguagens através de produções α → β onde α contém pelo menos um não-terminal, sem restrição de tamanho.',
    ans: 'LRE',
    hintNoSpoiler:
      'Quando o lado esquerdo α pode ter vários símbolos e o lado direito β pode ser menor que α, temos a gramática Tipo 0 de Chomsky.',
    whyCorrect:
      'Essas são as Gramáticas Irrestritas (Tipo 0), que têm exatamente o mesmo poder computacional das Máquinas de Turing (LRE).',
  },
  {
    q: 'Inclui todas as linguagens livres de contexto determinísticas (LLCD).',
    ans: 'LLC',
    hintNoSpoiler:
      'Todo Autômato com Pilha Determinístico (APD) é um caso particular de Autômato com Pilha Não-Determinístico (APND).',
    whyCorrect:
      'As linguagens livres de contexto determinísticas (LLCD) formam um subconjunto próprio dentro de LLC.',
  },
  {
    q: 'É fechada sob união e interseção, mas NÃO é fechada sob complemento.',
    ans: 'LRE',
    hintNoSpoiler:
      'Podemos simular duas MTs em paralelo (união) ou em sequência (interseção), mas não podemos transformar loop infinito em aceitação.',
    whyCorrect:
      'LRE é fechada sob união e interseção, mas falha no complemento justamente porque suas Máquinas de Turing podem não parar.',
  },
  {
    q: 'Inclui o problema de verificar se uma Máquina de Turing M aceita a palavra vazia ε.',
    ans: 'LRE',
    hintNoSpoiler:
      'Podemos simular M rodando sobre ε: se M aceitar, o simulador para e aceita; se M entrar em loop, fica em loop.',
    whyCorrect:
      'Aceitar ε é uma propriedade semidecidível (reconhecível por MT geral, mas indecidível pelo Teorema de Rice), pertencendo a LRE.',
  },
  {
    q: 'Inclui o problema de verificar se uma Máquina de Turing M NÃO aceita nenhuma palavra (L(M) = ∅).',
    ans: 'LNRE',
    hintNoSpoiler:
      'Não existe testemunha finita de que uma Máquina de Turing nunca aceita nenhuma das infinitas entradas possíveis.',
    whyCorrect:
      'O problema da vacuidade de Máquinas de Turing (E_TM) não é sequer semidecidível, pertencendo a LNRE.',
  },
  {
    q: 'Possui o Lema do Bombeamento onde a palavra z = uvwxy tem duas partes bombeáveis (v e x).',
    ans: 'LLC',
    hintNoSpoiler:
      'Em uma árvore de derivação alta, repetir um não-terminal gera dois trechos laterais (v e x) ao redor do miolo w.',
    whyCorrect:
      'O Lema do Bombeamento com duas seções bombeáveis (u vⁱ w xⁱ y) é o lema característico das Linguagens Livres de Contexto (LLC).',
  },
  {
    q: 'Possui o Lema do Bombeamento onde a palavra w = xyz tem apenas uma parte central bombeável (y).',
    ans: 'LR',
    hintNoSpoiler:
      "Pelo Princípio da Casa dos Pombos, visitar o mesmo estado duas vezes cria um único ciclo 'y' repetível no grafo.",
    whyCorrect:
      'O Lema do Bombeamento com uma única seção central bombeável (x yⁱ z) caracteriza as Linguagens Regulares (LR).',
  },
  {
    q: 'Inclui a linguagem {aⁱbʲcᵏ | i = j ou j = k}.',
    ans: 'LLC',
    hintNoSpoiler:
      "Atenção ao 'OU' (união)! Cada condição isolada precisa de apenas uma pilha, e essa classe é fechada sob união.",
    whyCorrect:
      "{aⁱbⁱcᵏ} ∈ LLC e {aⁱbʲcʲ} ∈ LLC. Como LLC é fechada sob união, a linguagem com 'i = j ou j = k' permanece em LLC!",
  },
];

export const STICKER_COLLECTION = [
  // --- 20 COMUNS ---
  { id: 1, name: 'Barata Einstein', rarity: 'Comum', art: 'barata_einstein', c1: '#00ff88', c2: '#064e3b', desc: 'Baratinha gênio de cabelo arrepiado provando que até no modo Barata dá pra gabaritar!' },
  { id: 2, name: 'Cérebro da Turma', rarity: 'Comum', art: 'cerebro_turma', c1: '#ff6ba8', c2: '#500724', desc: 'Cérebro kawaii de óculos flexionando o bíceps após decorar toda a Hierarquia de Chomsky.' },
  { id: 3, name: 'CDF Oficial', rarity: 'Comum', art: 'cdf_hamster', c1: '#38bdf8', c2: '#0c4a6e', desc: 'Hamster estudioso atrás de uma muralha de livros de Linguagens Formais.' },
  { id: 4, name: "Favorito do 'Sor'", rarity: 'Comum', art: 'favorito_dog', c1: '#facc15', c2: '#422006', desc: 'Golden retriever fofo trazendo uma maçã brilhante e uma prova gabaritada!' },
  { id: 5, name: 'Papa-Adesivos', rarity: 'Comum', art: 'papa_guaxinim', c1: '#c084fc', c2: '#2e1065', desc: 'Guaxinim travesso com a mochila transbordando de adesivos holográficos do Prof. Álvaro.' },
  { id: 6, name: 'Quietinho Sabe-Tudo', rarity: 'Comum', art: 'quietinho_gato', c1: '#2dd4bf', c2: '#134e4a', desc: 'Gatinho preto de moletom no canto da sala que acerta tudo sem falar uma palavra.' },
  { id: 7, name: 'Turma do Fundão', rarity: 'Comum', art: 'fundao_capivara', c1: '#fb923c', c2: '#431407', desc: 'Capivara descolada de óculos escuros mandando bem direto da última fileira.' },
  { id: 8, name: 'Cachorro Caramelo INF', rarity: 'Comum', art: 'caramelo_inf', c1: '#f59e0b', c2: '#451a03', desc: 'Patrimônio oficial do campus do Vale guiando os calouros até a sala de aula.' },
  { id: 9, name: 'Pato de Borracha Debug', rarity: 'Comum', art: 'pato_debug', c1: '#fde047', c2: '#713f12', desc: 'Ouvinte paciente de todas as suas dúvidas sobre transições épsilon (ε).' },
  { id: 10, name: 'Café do Bar do INF', rarity: 'Comum', art: 'cafe_inf', c1: '#fb7185', c2: '#4c0519', desc: 'Xícara fumegante com coração de espuma que salva aulas das 8h30.' },
  { id: 11, name: 'Pombo do Bombeamento', rarity: 'Comum', art: 'pombo_lema', c1: '#94a3b8', c2: '#1e293b', desc: 'Especialista em Princípio da Casa dos Pombos encontrando ciclos em AFDs.' },
  { id: 12, name: 'Coruja da Madrugada', rarity: 'Comum', art: 'coruja_noite', c1: '#818cf8', c2: '#1e1b4b', desc: 'Olhos bem abertos às 3h da manhã revisando Gramáticas Livres de Contexto.' },
  { id: 13, name: 'Sapo da Pilha LIFO', rarity: 'Comum', art: 'sapo_pilha', c1: '#4ade80', c2: '#14532d', desc: 'Empilha vitórias-régias e desempilha o topo com um salto certeiro!' },
  { id: 14, name: 'Polvo Não-Determinístico', rarity: 'Comum', art: 'polvo_afn', c1: '#f472b6', c2: '#500724', desc: 'Oito tentáculos testando oito caminhos paralelos do AFN ao mesmo tempo.' },
  { id: 15, name: 'Tartaruga Sempre Para', rarity: 'Comum', art: 'tartaruga_lrec', c1: '#34d399', c2: '#064e3b', desc: 'Devagar e sempre: garante que toda Máquina de Turing de LRec vai parar!' },
  { id: 16, name: 'Hamster na Fita', rarity: 'Comum', art: 'hamster_fita', c1: '#22d3ee', c2: '#164e63', desc: 'Correndo para esquerda e para direita movendo o cabeçote da Máquina de Turing.' },
  { id: 17, name: 'Canetão Rosa do Quadro', rarity: 'Comum', art: 'canetao_rosa', c1: '#ff2a85', c2: '#4a044e', desc: 'Arma lendária do Prof. Álvaro para destacar estados de aceitação no quadro.' },
  { id: 18, name: 'Chibi Estado q₀', rarity: 'Comum', art: 'bolinha_q0', c1: '#00f5d4', c2: '#083344', desc: 'Esfera fofa de bochechas rosadas orgulhosa de iniciar todo o autômato.' },
  { id: 19, name: 'Gêmeos Duplo Círculo', rarity: 'Comum', art: 'gemeos_final', c1: '#a3e635', c2: '#365314', desc: 'Dois anéis concêntricos sorridentes celebrando que sua palavra foi aceita!' },
  { id: 20, name: 'Fantasma Épsilon (ε)', rarity: 'Comum', art: 'fantasma_eps', c1: '#60a5fa', c2: '#172554', desc: 'Atravessa estados invisivelmente sem consumir nenhum símbolo da entrada.' },

  // --- 15 RAROS ---
  { id: 21, name: 'Pingüim do Linux UFRGS', rarity: 'Raro', art: 'pinguim_inf', c1: '#38bdf8', c2: '#0f172a', desc: 'Compilando analisadores léxicos e sintáticos diretamente no terminal.' },
  { id: 22, name: 'Raposa da Expressão Reg.', rarity: 'Raro', art: 'raposa_regex', c1: '#fb923c', c2: '#431407', desc: 'Esperta o bastante para resumir linguagens inteiras em (a|b)*abb.' },
  { id: 23, name: 'Urso Polar {aⁿbⁿ}', rarity: 'Raro', art: 'urso_anbn', c1: '#22d3ee', c2: '#083344', desc: "Equilibrando perfeitamente blocos de 'a' e 'b' em cima de um iceberg LIFO." },
  { id: 24, name: 'Camaleão Palíndromo', rarity: 'Raro', art: 'camaleao_wwr', c1: '#10b981', c2: '#022c22', desc: 'Lê exatamente igual da cabeça à cauda e da cauda à cabeça: {wwᴿ}!' },
  { id: 25, name: 'Árvore Bonsai Sintática', rarity: 'Raro', art: 'bonsai_glc', c1: '#4ade80', c2: '#052e16', desc: 'Cultivada com carinho: raiz S e folhinhas terminais perfeitamente podadas.' },
  { id: 26, name: 'Bomba de Bicicleta Lema', rarity: 'Raro', art: 'bomba_lema', c1: '#00f5d4', c2: '#134e4a', desc: "Bombeando 'yⁱ' até a palavra estourar fora da linguagem regular!" },
  { id: 27, name: 'Robô Chomsky Tipo 2', rarity: 'Raro', art: 'robo_chomsky', c1: '#2dd4bf', c2: '#115e59', desc: 'Processador sintático que só aceita regras na Forma Normal de Chomsky.' },
  { id: 28, name: 'Coelho Mágico CYK', rarity: 'Raro', art: 'coelho_cyk', c1: '#f472b6', c2: '#500724', desc: 'Tira tabelas triangulares O(n³) de dentro da cartola em segundos.' },
  { id: 29, name: 'Esquilo Guardião de Z₀', rarity: 'Raro', art: 'esquilo_z0', c1: '#f59e0b', c2: '#451a03', desc: 'Protege o símbolo inicial da pilha como se fosse sua noz mais preciosa.' },
  { id: 30, name: 'Guardião do Complemento', rarity: 'Raro', art: 'escudo_comp', c1: '#facc15', c2: '#3f2e05', desc: 'Inverte estados finais com um giro de escudo — exclusivo de classes decidíveis!' },
  { id: 31, name: 'Abelha Operária DFA', rarity: 'Raro', art: 'abelha_dfa', c1: '#fde047', c2: '#422006', desc: 'Cada estado tem exatamente uma transição para cada símbolo do alfabeto.' },
  { id: 32, name: 'Lontra de Mãos Dadas', rarity: 'Raro', art: 'lontra_uniao', c1: '#60a5fa', c2: '#1e3a8a', desc: 'Simboliza o fechamento sob união (L₁ ∪ L₂) flutuando tranquila no rio.' },
  { id: 33, name: 'Gato Espelho {ww}', rarity: 'Raro', art: 'gato_espelho', c1: '#eab308', c2: '#422006', desc: 'Encarando seu reflexo idêntico: exige Máquina de Turing para validar!' },
  { id: 34, name: 'Mini Máq. de Turing', rarity: 'Raro', art: 'mini_turing', c1: '#c084fc', c2: '#2e1065', desc: 'Caixinha retrô fofa com fita infinita de papel perfurado.' },
  { id: 35, name: 'Estrela do Quadro', rarity: 'Raro', art: 'estrela_quadro', c1: '#ff2a85', c2: '#4c0519', desc: 'Brilho instantâneo para quem não treme quando o Sor chama para resolver.' },

  // --- 10 ÉPICOS ---
  { id: 36, name: 'Gato de Schrödinger', rarity: 'Épico', art: 'gato_schrodinger', c1: '#c084fc', c2: '#1e1b4b', desc: 'A máquina parou e entrou em loop ao mesmo tempo até você abrir a caixa!' },
  { id: 37, name: 'Dragão de Chomsky', rarity: 'Épico', art: 'dragao_chomsky', c1: '#f43f5e', c2: '#4c0519', desc: 'Guardião supremo dos 4 níveis da Hierarquia das Gramáticas Formais.' },
  { id: 38, name: 'Hidra Multifitas', rarity: 'Épico', art: 'hidra_fitas', c1: '#a855f7', c2: '#2e1065', desc: 'Três cabeças lendo três fitas simultâneas com o mesmo poder da MT padrão!' },
  { id: 39, name: 'Fênix do Loop Infinito', rarity: 'Épico', art: 'fenix_loop', c1: '#fb923c', c2: '#431407', desc: 'Renasce eternamente no mesmo estado q_loop da Linguagem Universal Lᵤ.' },
  { id: 40, name: 'Placa Pare! (Halting)', rarity: 'Épico', art: 'placa_halt', c1: '#ef4444', c2: '#450a0a', desc: 'Sinalização proibida para qualquer algoritmo universal do Problema da Parada.' },
  { id: 41, name: 'Unicórnio Diagonal L_d', rarity: 'Épico', art: 'unicornio_ld', c1: '#e879f9', c2: '#4a044e', desc: 'Criatura mítica forjada na diagonal de Cantor fora de qualquer enumeração.' },
  { id: 42, name: 'Mago do Teorema de Rice', rarity: 'Épico', art: 'mago_rice', c1: '#818cf8', c2: '#1e1b4b', desc: 'Transforma qualquer propriedade semântica não-trivial em indecidível!' },
  { id: 43, name: 'Portal Incontável ℵ₁', rarity: 'Épico', art: 'portal_lnre', c1: '#ff2a85', c2: '#3b0764', desc: 'Fenda dimensional onde moram as infinitas linguagens de LNRE.' },
  { id: 44, name: 'Orbe Universal U_MT', rarity: 'Épico', art: 'orbe_universal', c1: '#00f5d4', c2: '#1e1b4b', desc: 'Esfera cristalina que lê o código de qualquer máquina e a simula.' },
  { id: 45, name: 'Troféu Semidecidível', rarity: 'Épico', art: 'trofeu_lre', c1: '#d946ef', c2: '#4a044e', desc: 'Se a resposta for SIM, ele brilha; se for NÃO, pode ficar girando pra sempre.' },

  // --- 5 LENDÁRIOS PROF. ÁLVARO ---
  { id: 46, name: 'Chibi Prof. Álvaro', rarity: 'Lendário', art: 'chibi_alvaro', c1: '#ff2a85', c2: '#00f5d4', desc: 'Versão chibi oficial com franja rosa neon e óculos pretos aplaudindo você!' },
  { id: 47, name: 'Óculos Pretos da Verdade', rarity: 'Lendário', art: 'oculos_alvaro', c1: '#fcee09', c2: '#ff2a85', desc: 'Relíquia capaz de enxergar a menor classe de qualquer linguagem instantaneamente.' },
  { id: 48, name: 'Selo Ouro: Nota 10!', rarity: 'Lendário', art: 'selo_nota10', c1: '#00ff88', c2: '#fcee09', desc: 'Carimbo lendário entregue apenas a quem domina autômatos como um mestre.' },
  { id: 49, name: 'Brasão Supremo INF-UFRGS', rarity: 'Lendário', art: 'brasao_inf', c1: '#c084fc', c2: '#00f5d4', desc: 'Insígnia cibernética de honra máxima do Instituto de Informática.' },
  { id: 50, name: 'Coroa Oráculo de Turing', rarity: 'Lendário', art: 'coroa_turing', c1: '#fcee09', c2: '#c084fc', desc: 'O item mais raro do jogo: simboliza o domínio absoluto da Computabilidade!' },
];
