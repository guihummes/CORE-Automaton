/**
 * turingLevels.js — Declarative data for all 4 AUTOMATA:Turing levels (OCP).
 *
 * Levels progress across the Chomsky hierarchy:
 *   1. L1 = { U^n | n ≥ 1 }          — Regular (Linear scan)
 *   2. L2 = { (U Th)^n | n ≥ 1 }     — Regular (State memory / alternation)
 *   3. L3 = { U^n Th^n | n ≥ 1 }     — Context-Free (Bidirectional L/R pairing)
 *   4. L4 = { U^n Th^n X^n | n ≥ 1 } — Context-Sensitive (True Turing Machine power)
 */

export const TURING_LEVELS = [
  /* ========================================================================
     LEVEL 1 — Blindagem de Urânio: L = { Uⁿ | n ≥ 1 }
     ======================================================================== */
  {
    id: 'tm-1',
    number: 1,
    titleKey: 'level.1.title',
    subtitleKey: 'level.1.subtitle',
    formula: 'L = { Uⁿ | n ≥ 1 }',
    shortFormula: 'Uⁿ (n≥1)',
    startState: 'q0',
    acceptState: 'q_acc',
    rejectState: 'q_rej',
    tapeAlphabet: ['U', 'U*', 'Th', 'Ø'],
    directions: ['L', 'R'],
    states: [
      { id: 'q0', label: 'q0', tool: 'scanner', colorVar: '--state-q0', x: 58, y: 82 },
      { id: 'q1', label: 'q1', tool: 'laser', colorVar: '--state-q1', x: 192, y: 82 },
      { id: 'q_acc', label: 'ACC', tool: 'accept', colorVar: '--state-q_acc', x: 342, y: 46 },
      { id: 'q_rej', label: 'REJ', tool: 'reject', colorVar: '--state-q_rej', x: 342, y: 132 },
    ],
    transitions: {
      q0: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q1: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        Ø: { nextState: 'q_acc', write: 'Ø', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
      },
    },
    graph: {
      viewBox: '0 0 400 172',
      edges: [
        {
          id: 'l1-q0-q1',
          from: 'q0',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[78, 82], [172, 82]],
          labelPos: [125, 68],
        },
        {
          id: 'l1-q1-q1',
          from: 'q1',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[182, 62], [182, 26], [202, 26], [202, 62]],
          labelPos: [192, 14],
        },
        {
          id: 'l1-q1-acc',
          from: 'q1',
          to: 'q_acc',
          reads: ['Ø'],
          label: '[Ø,Ø,R]',
          points: [[212, 74], [250, 74], [250, 46], [318, 46]],
          labelPos: [284, 34],
        },
        {
          id: 'l1-q1-rej',
          from: 'q1',
          to: 'q_rej',
          reads: ['Th'],
          isReject: true,
          label: '[Th,Th,R]',
          points: [[192, 102], [192, 124], [318, 124]],
          labelPos: [256, 112],
        },
        {
          id: 'l1-q0-rej',
          from: 'q0',
          to: 'q_rej',
          reads: ['Th', 'Ø'],
          isReject: true,
          label: '[Th/Ø,·,R]',
          points: [[58, 102], [58, 148], [318, 148]],
          labelPos: [165, 159],
        },
      ],
    },
    batches: [
      { id: 'b1', tape: ['U', 'U'], expected: 'ACCEPT' },
      { id: 'b2', tape: ['U', 'Th', 'U'], expected: 'REJECT' },
      { id: 'b3', tape: ['U', 'U', 'U'], expected: 'ACCEPT' },
    ],
    dialogues: {
      intro: [
        {
          mood: 'happy',
          text: {
            'pt-BR': 'Bem-vindo à Usina Turing! Sou o BIT-9. No Nível 1, aceite apenas lotes com 1 ou mais Urânios puros: L = { Uⁿ | n ≥ 1 }.',
            'en-US': 'Welcome to the Turing Plant! I am BIT-9. In Level 1, accept only batches with 1 or more pure Uranium ores: L = { Uⁿ | n ≥ 1 }.',
          },
        },
        {
          mood: 'talk',
          text: {
            'pt-BR': 'Olhe o Circuito PCB acima: cada trilha mostra [ler, escrever, direção]. Em q0 lendo U, escreva U*, mova R e vá para q1!',
            'en-US': 'Check the PCB Circuit above: each trace reads [read, write, dir]. In q0 reading U, write U*, move R, and go to q1!',
          },
        },
        {
          mood: 'think',
          text: {
            'pt-BR': 'Se encontrar Tório (Th) contaminante ou lote vazio (Ø em q0), isole imediatamente em REJ (q_rej). Mãos à obra!',
            'en-US': 'If you spot a Thorium (Th) contaminant or an empty batch (Ø in q0), quarantine it in REJ (q_rej). Let’s begin!',
          },
        },
      ],
      batch2: [
        {
          mood: 'alert',
          text: {
            'pt-BR': 'Alerta do sensor! Este lote contém Tório (Th) misturado. Processe até o contaminante e encaminhe para REJ!',
            'en-US': 'Sensor alert! This batch has Thorium (Th) mixed in. Scan until the contaminant and route it to REJ!',
          },
        },
      ],
      batch3: [
        {
          mood: 'talk',
          text: {
            'pt-BR': 'Último lote do Nível 1! Blinde todos os três Urânios e finalize em ACC ao alcançar o vazio Ø.',
            'en-US': 'Final batch of Level 1! Shield all three Uranium ores and finish in ACC when reaching blank Ø.',
          },
        },
      ],
    },
  },

  /* ========================================================================
     LEVEL 2 — Paridade de Tório: L = { (U Th)ⁿ | n ≥ 1 }
     ======================================================================== */
  {
    id: 'tm-2',
    number: 2,
    titleKey: 'level.2.title',
    subtitleKey: 'level.2.subtitle',
    formula: 'L = { (U Th)ⁿ | n ≥ 1 }',
    shortFormula: '(U Th)ⁿ',
    startState: 'q0',
    acceptState: 'q_acc',
    rejectState: 'q_rej',
    tapeAlphabet: ['U', 'U*', 'Th', 'Th*', 'Ø'],
    directions: ['L', 'R'],
    states: [
      { id: 'q0', label: 'q0', tool: 'scanner', colorVar: '--state-q0', x: 46, y: 78 },
      { id: 'q1', label: 'q1', tool: 'laser', colorVar: '--state-q1', x: 144, y: 78 },
      { id: 'q2', label: 'q2', tool: 'verifier', colorVar: '--state-q2', x: 244, y: 78 },
      { id: 'q_acc', label: 'ACC', tool: 'accept', colorVar: '--state-q_acc', x: 350, y: 46 },
      { id: 'q_rej', label: 'REJ', tool: 'reject', colorVar: '--state-q_rej', x: 350, y: 138 },
    ],
    transitions: {
      q0: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q1: {
        Th: { nextState: 'q2', write: 'Th*', dir: 'R' },
        U: { nextState: 'q_rej', write: 'U', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q2: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        Ø: { nextState: 'q_acc', write: 'Ø', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
      },
    },
    graph: {
      viewBox: '0 0 400 176',
      edges: [
        {
          id: 'l2-q0-q1',
          from: 'q0',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[66, 78], [124, 78]],
          labelPos: [95, 65],
        },
        {
          id: 'l2-q1-q2',
          from: 'q1',
          to: 'q2',
          reads: ['Th'],
          label: '[Th,Th*,R]',
          points: [[164, 78], [224, 78]],
          labelPos: [194, 65],
        },
        {
          id: 'l2-q2-q1',
          from: 'q2',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[244, 58], [244, 24], [144, 24], [144, 58]],
          labelPos: [194, 14],
        },
        {
          id: 'l2-q2-acc',
          from: 'q2',
          to: 'q_acc',
          reads: ['Ø'],
          label: '[Ø,Ø,R]',
          points: [[264, 70], [292, 70], [292, 46], [326, 46]],
          labelPos: [306, 33],
        },
        {
          id: 'l2-q2-rej',
          from: 'q2',
          to: 'q_rej',
          reads: ['Th'],
          isReject: true,
          label: '[Th,Th,R]',
          points: [[244, 98], [244, 122], [326, 122]],
          labelPos: [286, 111],
        },
        {
          id: 'l2-q1-rej',
          from: 'q1',
          to: 'q_rej',
          reads: ['U', 'Ø'],
          isReject: true,
          label: '[U/Ø,·,R]',
          points: [[144, 98], [144, 138], [326, 138]],
          labelPos: [204, 128],
        },
        {
          id: 'l2-q0-rej',
          from: 'q0',
          to: 'q_rej',
          reads: ['Th', 'Ø'],
          isReject: true,
          label: '[Th/Ø,·,R]',
          points: [[46, 98], [46, 154], [326, 154]],
          labelPos: [148, 165],
        },
      ],
    },
    batches: [
      { id: 'b1', tape: ['U', 'Th'], expected: 'ACCEPT' },
      { id: 'b2', tape: ['U', 'Th', 'U'], expected: 'REJECT' },
      { id: 'b3', tape: ['U', 'Th', 'U', 'Th'], expected: 'ACCEPT' },
    ],
    dialogues: {
      intro: [
        {
          mood: 'talk',
          text: {
            'pt-BR': 'Nível 2: Paridade de Tório! O reator exige pares perfeitos alternados de Urânio e Tório: L = { (U Th)ⁿ | n ≥ 1 }.',
            'en-US': 'Level 2: Thorium Parity! The reactor requires strict alternating Uranium-Thorium pairs: L = { (U Th)ⁿ | n ≥ 1 }.',
          },
        },
        {
          mood: 'think',
          text: {
            'pt-BR': 'Os estados guardam memória! q0 espera U, q1 espera Th e q2 decide: novo ciclo (U → q1) ou aceitação (Ø → ACC).',
            'en-US': 'States remember context! q0 expects U, q1 expects Th, and q2 decides: loop back (U → q1) or accept (Ø → ACC).',
          },
        },
      ],
      batch2: [
        {
          mood: 'alert',
          text: {
            'pt-BR': 'Cuidado! Um par incompleto no final da esteira quebra a alternância. Se q1 ler vazio Ø, rejeite!',
            'en-US': 'Watch out! An incomplete pair at the end breaks alternation. If q1 reads blank Ø, reject it!',
          },
        },
      ],
      batch3: [
        {
          mood: 'happy',
          text: {
            'pt-BR': 'Lote duplo detectado! Use o laço q2 → q1 para processar o segundo par (U, Th) e finalize em ACC.',
            'en-US': 'Double-pair batch! Use the q2 → q1 loop to process the second (U, Th) pair and seal it in ACC.',
          },
        },
      ],
    },
  },

  /* ========================================================================
     LEVEL 3 — Equilíbrio Nuclear: L = { Uⁿ Thⁿ | n ≥ 1 }
     ======================================================================== */
  {
    id: 'tm-3',
    number: 3,
    titleKey: 'level.3.title',
    subtitleKey: 'level.3.subtitle',
    formula: 'L = { Uⁿ Thⁿ | n ≥ 1 }',
    shortFormula: 'Uⁿ Thⁿ',
    startState: 'q0',
    acceptState: 'q_acc',
    rejectState: 'q_rej',
    tapeAlphabet: ['U', 'U*', 'Th', 'Th*', 'Ø'],
    directions: ['L', 'R'],
    states: [
      { id: 'q0', label: 'q0', tool: 'scanner', colorVar: '--state-q0', x: 52, y: 66 },
      { id: 'q1', label: 'q1', tool: 'laser', colorVar: '--state-q1', x: 176, y: 50 },
      { id: 'q2', label: 'q2', tool: 'rewind', colorVar: '--state-q2', x: 114, y: 126 },
      { id: 'q3', label: 'q3', tool: 'verifier', colorVar: '--state-q3', x: 274, y: 88 },
      { id: 'q_acc', label: 'ACC', tool: 'accept', colorVar: '--state-q_acc', x: 356, y: 44 },
      { id: 'q_rej', label: 'REJ', tool: 'reject', colorVar: '--state-q_rej', x: 356, y: 146 },
    ],
    transitions: {
      q0: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        'Th*': { nextState: 'q3', write: 'Th*', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q1: {
        U: { nextState: 'q1', write: 'U', dir: 'R' },
        'Th*': { nextState: 'q1', write: 'Th*', dir: 'R' },
        Th: { nextState: 'q2', write: 'Th*', dir: 'L' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q2: {
        'Th*': { nextState: 'q2', write: 'Th*', dir: 'L' },
        U: { nextState: 'q2', write: 'U', dir: 'L' },
        'U*': { nextState: 'q0', write: 'U*', dir: 'R' },
      },
      q3: {
        'Th*': { nextState: 'q3', write: 'Th*', dir: 'R' },
        Ø: { nextState: 'q_acc', write: 'Ø', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        U: { nextState: 'q_rej', write: 'U', dir: 'R' },
      },
    },
    graph: {
      viewBox: '0 0 400 184',
      edges: [
        {
          id: 'l3-q0-q1',
          from: 'q0',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[72, 60], [108, 60], [108, 50], [156, 50]],
          labelPos: [110, 39],
        },
        {
          id: 'l3-q1-q1',
          from: 'q1',
          to: 'q1',
          reads: ['U', 'Th*'],
          label: '[U/Th*,·,R]',
          points: [[166, 30], [166, 16], [186, 16], [186, 30]],
          labelPos: [176, 8],
        },
        {
          id: 'l3-q1-q2',
          from: 'q1',
          to: 'q2',
          reads: ['Th'],
          label: '[Th,Th*,L]',
          points: [[176, 70], [176, 126], [134, 126]],
          labelPos: [188, 102],
        },
        {
          id: 'l3-q2-q2',
          from: 'q2',
          to: 'q2',
          reads: ['Th*', 'U'],
          label: '[Th*/U,·,L]',
          points: [[104, 146], [104, 162], [124, 162], [124, 146]],
          labelPos: [114, 173],
        },
        {
          id: 'l3-q2-q0',
          from: 'q2',
          to: 'q0',
          reads: ['U*'],
          label: '[U*,U*,R]',
          points: [[94, 126], [52, 126], [52, 86]],
          labelPos: [47, 108],
        },
        {
          id: 'l3-q0-q3',
          from: 'q0',
          to: 'q3',
          reads: ['Th*'],
          label: '[Th*,Th*,R]',
          points: [[72, 74], [218, 74], [218, 88], [254, 88]],
          labelPos: [212, 78],
        },
        {
          id: 'l3-q3-q3',
          from: 'q3',
          to: 'q3',
          reads: ['Th*'],
          label: '[Th*,Th*,R]',
          points: [[264, 68], [264, 42], [284, 42], [284, 68]],
          labelPos: [274, 32],
        },
        {
          id: 'l3-q3-acc',
          from: 'q3',
          to: 'q_acc',
          reads: ['Ø'],
          label: '[Ø,Ø,R]',
          points: [[294, 82], [316, 82], [316, 44], [334, 44]],
          labelPos: [346, 18],
        },
        {
          id: 'l3-q1-rej',
          from: 'q1',
          to: 'q_rej',
          reads: ['Ø'],
          isReject: true,
          label: '[Ø,Ø,R]',
          points: [[196, 50], [228, 50], [228, 146], [334, 146]],
          labelPos: [262, 156],
        },
        {
          id: 'l3-q3-rej',
          from: 'q3',
          to: 'q_rej',
          reads: ['Th', 'U'],
          isReject: true,
          label: '[Th/U,·,R]',
          points: [[274, 108], [274, 134], [334, 134]],
          labelPos: [305, 122],
        },
        {
          id: 'l3-q0-rej',
          from: 'q0',
          to: 'q_rej',
          reads: ['Th', 'Ø'],
          isReject: true,
          label: '[Th/Ø,·,R]',
          points: [[32, 66], [14, 66], [14, 152], [334, 152]],
          labelPos: [48, 152],
        },
      ],
    },
    batches: [
      { id: 'b1', tape: ['U', 'Th'], expected: 'ACCEPT' },
      { id: 'b2', tape: ['U', 'U', 'Th'], expected: 'REJECT' },
      { id: 'b3', tape: ['U', 'U', 'Th', 'Th'], expected: 'ACCEPT' },
    ],
    dialogues: {
      intro: [
        {
          mood: 'happy',
          text: {
            'pt-BR': 'Nível 3: Equilíbrio Nuclear! Agora vamos usar o cabeçote BIDIRECIONAL (L e R) para reconhecer L = { Uⁿ Thⁿ | n ≥ 1 }.',
            'en-US': 'Level 3: Nuclear Balance! Time to use the BIDIRECTIONAL head (L & R) to recognize L = { Uⁿ Thⁿ | n ≥ 1 }.',
          },
        },
        {
          mood: 'talk',
          text: {
            'pt-BR': 'Estratégia clássica de Turing: q0 marca um U→U*; q1 busca um Th→Th* e aciona o Retorno (q2, movendo L) até tocar U*!',
            'en-US': 'Classic Turing strategy: q0 marks U→U*; q1 finds a matching Th→Th* and triggers Rewind (q2, moving L) back to U*!',
          },
        },
        {
          mood: 'think',
          text: {
            'pt-BR': 'Quando q0 encontrar Th*, todos os U foram pareados! Vá para o Verificador (q3) confirmar que não sobrou nada fora de ordem.',
            'en-US': 'When q0 sees Th*, every U has been paired! Enter Verifier (q3) to confirm only shielded Th* remain before Ø.',
          },
        },
      ],
      batch2: [
        {
          mood: 'alert',
          text: {
            'pt-BR': 'Lote desequilibrado! Há mais Urânios do que Tórios. Observe q1 alcançar Ø sem encontrar par → REJ!',
            'en-US': 'Unbalanced batch! More Uranium than Thorium. Watch q1 hit Ø without a match → REJ!',
          },
        },
      ],
      batch3: [
        {
          mood: 'talk',
          text: {
            'pt-BR': 'Lote completo U U Th Th! Execute dois ciclos de ida e volta (q0→q1→q2→q0) e verifique em q3.',
            'en-US': 'Full U U Th Th batch! Run two back-and-forth pairing passes (q0→q1→q2→q0) and verify in q3.',
          },
        },
      ],
    },
  },

  /* ========================================================================
     LEVEL 4 — Tripla Fusão: L = { Uⁿ Thⁿ Xⁿ | n ≥ 1 } (Context-Sensitive!)
     ======================================================================== */
  {
    id: 'tm-4',
    number: 4,
    titleKey: 'level.4.title',
    subtitleKey: 'level.4.subtitle',
    formula: 'L = { Uⁿ Thⁿ Xⁿ | n ≥ 1 }',
    shortFormula: 'Uⁿ Thⁿ Xⁿ',
    startState: 'q0',
    acceptState: 'q_acc',
    rejectState: 'q_rej',
    tapeAlphabet: ['U', 'U*', 'Th', 'Th*', 'X', 'X*', 'Ø'],
    directions: ['L', 'R'],
    states: [
      { id: 'q0', label: 'q0', tool: 'scanner', colorVar: '--state-q0', x: 44, y: 66 },
      { id: 'q1', label: 'q1', tool: 'laser', colorVar: '--state-q1', x: 146, y: 48 },
      { id: 'q2', label: 'q2', tool: 'fusion', colorVar: '--state-q2', x: 256, y: 48 },
      { id: 'q3', label: 'q3', tool: 'rewind', colorVar: '--state-q3', x: 146, y: 134 },
      { id: 'q4', label: 'q4', tool: 'verifier', colorVar: '--state-q4', x: 296, y: 108 },
      { id: 'q_acc', label: 'ACC', tool: 'accept', colorVar: '--state-q_acc', x: 380, y: 48 },
      { id: 'q_rej', label: 'REJ', tool: 'reject', colorVar: '--state-q_rej', x: 380, y: 152 },
    ],
    transitions: {
      q0: {
        U: { nextState: 'q1', write: 'U*', dir: 'R' },
        'Th*': { nextState: 'q4', write: 'Th*', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        X: { nextState: 'q_rej', write: 'X', dir: 'R' },
        'X*': { nextState: 'q_rej', write: 'X*', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q1: {
        U: { nextState: 'q1', write: 'U', dir: 'R' },
        'Th*': { nextState: 'q1', write: 'Th*', dir: 'R' },
        Th: { nextState: 'q2', write: 'Th*', dir: 'R' },
        X: { nextState: 'q_rej', write: 'X', dir: 'R' },
        'X*': { nextState: 'q_rej', write: 'X*', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q2: {
        Th: { nextState: 'q2', write: 'Th', dir: 'R' },
        'X*': { nextState: 'q2', write: 'X*', dir: 'R' },
        X: { nextState: 'q3', write: 'X*', dir: 'L' },
        U: { nextState: 'q_rej', write: 'U', dir: 'R' },
        Ø: { nextState: 'q_rej', write: 'Ø', dir: 'R' },
      },
      q3: {
        'X*': { nextState: 'q3', write: 'X*', dir: 'L' },
        Th: { nextState: 'q3', write: 'Th', dir: 'L' },
        'Th*': { nextState: 'q3', write: 'Th*', dir: 'L' },
        U: { nextState: 'q3', write: 'U', dir: 'L' },
        'U*': { nextState: 'q0', write: 'U*', dir: 'R' },
      },
      q4: {
        'Th*': { nextState: 'q4', write: 'Th*', dir: 'R' },
        'X*': { nextState: 'q4', write: 'X*', dir: 'R' },
        Ø: { nextState: 'q_acc', write: 'Ø', dir: 'R' },
        U: { nextState: 'q_rej', write: 'U', dir: 'R' },
        Th: { nextState: 'q_rej', write: 'Th', dir: 'R' },
        X: { nextState: 'q_rej', write: 'X', dir: 'R' },
      },
    },
    graph: {
      viewBox: '0 0 420 190',
      edges: [
        {
          id: 'l4-q0-q1',
          from: 'q0',
          to: 'q1',
          reads: ['U'],
          label: '[U,U*,R]',
          points: [[64, 58], [94, 58], [94, 48], [126, 48]],
          labelPos: [94, 37],
        },
        {
          id: 'l4-q1-q1',
          from: 'q1',
          to: 'q1',
          reads: ['U', 'Th*'],
          label: '[U/Th*,·,R]',
          points: [[136, 28], [136, 15], [156, 15], [156, 28]],
          labelPos: [146, 8],
        },
        {
          id: 'l4-q1-q2',
          from: 'q1',
          to: 'q2',
          reads: ['Th'],
          label: '[Th,Th*,R]',
          points: [[166, 48], [236, 48]],
          labelPos: [201, 36],
        },
        {
          id: 'l4-q2-q2',
          from: 'q2',
          to: 'q2',
          reads: ['Th', 'X*'],
          label: '[Th/X*,·,R]',
          points: [[246, 28], [246, 15], [266, 15], [266, 28]],
          labelPos: [256, 8],
        },
        {
          id: 'l4-q2-q3',
          from: 'q2',
          to: 'q3',
          reads: ['X'],
          label: '[X,X*,L]',
          points: [[242, 66], [242, 134], [166, 134]],
          labelPos: [212, 122],
        },
        {
          id: 'l4-q3-q3',
          from: 'q3',
          to: 'q3',
          reads: ['X*', 'Th', 'Th*', 'U'],
          label: '[U/Th/Th*/X*,·,L]',
          points: [[136, 154], [136, 168], [156, 168], [156, 154]],
          labelPos: [146, 179],
        },
        {
          id: 'l4-q3-q0',
          from: 'q3',
          to: 'q0',
          reads: ['U*'],
          label: '[U*,U*,R]',
          points: [[126, 134], [44, 134], [44, 86]],
          labelPos: [56, 114],
        },
        {
          id: 'l4-q0-q4',
          from: 'q0',
          to: 'q4',
          reads: ['Th*'],
          label: '[Th*,Th*,R]',
          points: [[64, 76], [202, 76], [202, 98], [276, 98]],
          labelPos: [188, 86],
        },
        {
          id: 'l4-q4-q4',
          from: 'q4',
          to: 'q4',
          reads: ['Th*', 'X*'],
          label: '[Th*/X*,·,R]',
          points: [[286, 88], [286, 70], [306, 70], [306, 88]],
          labelPos: [314, 62],
        },
        {
          id: 'l4-q4-acc',
          from: 'q4',
          to: 'q_acc',
          reads: ['Ø'],
          label: '[Ø,Ø,R]',
          points: [[316, 102], [344, 102], [344, 48], [358, 48]],
          labelPos: [350, 82],
        },
        {
          id: 'l4-q4-rej',
          from: 'q4',
          to: 'q_rej',
          reads: ['U', 'Th', 'X'],
          isReject: true,
          label: '[U/Th/X,·,R]',
          points: [[296, 128], [296, 152], [358, 152]],
          labelPos: [294, 174],
        },
        {
          id: 'l4-err-bus',
          from: 'q2',
          to: 'q_rej',
          reads: ['U', 'Ø'],
          isReject: true,
          label: '[err→REJ]',
          points: [[276, 48], [330, 48], [330, 140], [358, 140]],
          labelPos: [358, 120],
        },
      ],
    },
    batches: [
      { id: 'b1', tape: ['U', 'Th', 'X'], expected: 'ACCEPT' },
      { id: 'b2', tape: ['U', 'Th', 'Th', 'X'], expected: 'REJECT' },
      { id: 'b3', tape: ['U', 'U', 'Th', 'Th', 'X', 'X'], expected: 'ACCEPT' },
    ],
    dialogues: {
      intro: [
        {
          mood: 'happy',
          text: {
            'pt-BR': 'DESAFIO FINAL — Nível 4: Tripla Fusão! L = { Uⁿ Thⁿ Xⁿ | n ≥ 1 } é uma linguagem sensível ao contexto — impossível para AFD, AFN e APD!',
            'en-US': 'FINAL CHALLENGE — Level 4: Triple Fusion! L = { Uⁿ Thⁿ Xⁿ | n ≥ 1 } is context-sensitive — beyond DFA, NFA, and PDA!',
          },
        },
        {
          mood: 'talk',
          text: {
            'pt-BR': 'A cada rodada: q0 marca U→U*, q1 marca Th→Th*, q2 marca X→X* e aciona o Retorno em q3 (L) até U*!',
            'en-US': 'Each pass: q0 shields U→U*, q1 shields Th→Th*, q2 shields X→X* and triggers Rewind in q3 (L) back to U*!',
          },
        },
        {
          mood: 'think',
          text: {
            'pt-BR': 'Ao concluir todas as triplas, q0 vê Th* e envia para o Verificador q4 conferir se todos os minérios estão blindados até Ø.',
            'en-US': 'Once all triples are matched, q0 sees Th* and enters Verifier q4 to confirm every ore is shielded before Ø.',
          },
        },
      ],
      batch2: [
        {
          mood: 'alert',
          text: {
            'pt-BR': 'Atenção! Há um Tório extra neste lote (U Th Th X). O verificador q4 vai flagrar o Th não blindado → REJ!',
            'en-US': 'Warning! Extra Thorium in this batch (U Th Th X). Verifier q4 will catch the unshielded Th → REJ!',
          },
        },
      ],
      batch3: [
        {
          mood: 'happy',
          text: {
            'pt-BR': 'Lote mestre U U Th Th X X! Mostre o poder total da Máquina de Turing e estabilize o núcleo!',
            'en-US': 'Master batch U U Th Th X X! Unleash the full power of the Turing Machine and stabilize the core!',
          },
        },
      ],
    },
  },
];
