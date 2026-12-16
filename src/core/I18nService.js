/**
 * I18nService — Reactive PT-BR / EN-US internationalization service.
 * Emits 'i18n:changed' via EventBus whenever language switches.
 */
const DICTIONARIES = {
  'pt-BR': {
    // TopBar
    'topbar.hub': 'HUB',
    'topbar.title.hub': 'CORE:automaton',
    'topbar.title.turing': 'AUTOMATA:Turing',
    'topbar.title.automaquizz': 'AutomaQuizz',
    'topbar.levelBadge': 'NV {num}',
    'topbar.langBtn': 'PT',
    'topbar.bgmTitle': 'Alternar Música (BGM)',
    'topbar.sfxTitle': 'Alternar Efeitos (SFX)',

    // Hub
    'hub.eyebrow': 'LABORATÓRIO INTERATIVO DE COMPUTAÇÃO',
    'hub.badge': 'v1.1',
    'hub.desc': 'Explore modelos formais de computação operando máquinas industriais e desafios da Hierarquia de Chomsky.',
    'hub.modulesLabel': 'MÓDULOS DE AUTÔMATOS',
    'hub.status.soon': 'Em Breve',
    'hub.status.active': 'Ativo',
    'hub.quiz.name': 'AutomaQuizz',
    'hub.quiz.desc': 'Arena cyberpunk infinita de Linguagens Formais & Hierarquia de Chomsky (LR, LLC, LRec, LRE, LNRE) com o Prof. Álvaro e 50 adesivos colecionáveis.',
    'hub.quiz.play': 'INICIAR AUTOMAQUIZZ ▶',
    'hub.quiz.modes': '4 Protocolos · House 126 BPM',
    'hub.afd.name': 'Autômato Finito Determinístico',
    'hub.afd.desc': 'Reconhecimento de linguagens regulares sem memória auxiliar.',
    'hub.afn.name': 'Autômato Finito Não-Determinístico',
    'hub.afn.desc': 'Múltiplos caminhos simultâneos e transições vazias (ε).',
    'hub.apd.name': 'Autômato com Pilha Determinístico',
    'hub.apd.desc': 'Memória em pilha LIFO para linguagens livres de contexto.',
    'hub.mt.name': 'Máquina de Turing',
    'hub.mt.desc': 'Fita infinita, leitura/escrita e cabeçote bidirecional na usina nuclear de beneficiamento de minérios.',
    'hub.mt.play': 'INICIAR USINA TURING ▶',
    'hub.mt.continue': 'CONTINUAR USINA TURING ▶',
    'hub.mt.progress': '{done}/{total} Níveis',
    'hub.levelChip': 'NV {num}',
    'hub.levelCleared': '✓ OK',
    'hub.footer': 'CORE:automaton HUB · MVC + ES6 · ZERO DEPENDÊNCIAS',

    // Stage
    'stage.batch': 'LOTE {cur}/{total}',
    'stage.expectAccept': 'ACEITAR',
    'stage.expectReject': 'REJEITAR',
    'stage.steps': 'PASSOS {count}',
    'stage.reading': 'LENDO',
    'stage.tool.scanner': 'SCANNER',
    'stage.tool.laser': 'LASER',
    'stage.tool.fusion': 'FUSÃO X',
    'stage.tool.rewind': 'RETORNO',
    'stage.tool.verifier': 'VERIFICADOR',
    'stage.tool.accept': 'SELO OK',
    'stage.tool.reject': 'QUARENTENA',

    // Graph
    'graph.title': 'CIRCUITO DE ESTADOS (PCB)',
    'graph.legend': 'Notação [ler, escrever, dir]',

    // Controls
    'controls.write': '1. ESCREVER',
    'controls.dir': '2. DIR',
    'controls.nextState': '3. PRÓXIMO ESTADO',
    'controls.exec': 'EXEC ▶',
    'controls.hintTitle': 'Pedir dica ao BIT-9',
    'controls.dirL': '◀ L',
    'controls.dirR': '▶ R',
    'controls.stateAcc': 'ACC',
    'controls.stateRej': 'REJ',

    // Dialogue
    'dialogue.continue': 'Continuar ▶',
    'dialogue.page': '{cur}/{total}',
    'dialogue.ready': 'Leia o símbolo no cabeçote, consulte o circuito PCB [ler, escrever, dir] e acione os 3 controles + EXEC.',
    'dialogue.stepOk': 'Transição δ({from}, {read}) = ({to}, {write}, {dir}) executada! Cabeçote movido para {dirName}.',
    'dialogue.dirLeft': 'esquerda (L)',
    'dialogue.dirRight': 'direita (R)',
    'dialogue.dirStay': 'posição atual (S)',
    'dialogue.incomplete': 'Selecione ESCREVER, DIREÇÃO e PRÓXIMO ESTADO antes de apertar EXEC.',
    'dialogue.invalidPrefix': 'Transição inválida para δ({state}, {read})!',
    'dialogue.wrongWrite': 'Símbolo de escrita incorreto.',
    'dialogue.wrongDir': 'Direção do cabeçote incorreta.',
    'dialogue.wrongState': 'Próximo estado incorreto.',
    'dialogue.hintStep': 'DICA: Em {state} lendo {read}, siga a trilha destacada: escreva {write}, mova {dir} e vá para {nextState}.',
    'dialogue.batchSuccessAccept': 'Lote aceito corretamente em q_acc! Todos os minérios cumprem a linguagem L.',
    'dialogue.batchSuccessReject': 'Contaminação isolada corretamente em q_rej! Este lote não pertence à linguagem L.',
    'dialogue.batchMismatch': 'A máquina parou em {halted}, mas este lote deveria terminar em {expected}. Tente novamente!',
    'dialogue.levelClear': 'Nível {num} concluído com perfeição! Você dominou {formula}.',
    'dialogue.allClear': 'PARABÉNS, OPERADOR! Todos os 4 níveis de AUTOMATA:Turing foram concluídos. A usina está 100% estabilizada!',

    // Stage Overlay
    'overlay.batchWinTitle': 'LOTE PROCESSADO!',
    'overlay.batchWinAccept': 'Entrada ACEITA corretamente (q_acc).',
    'overlay.batchWinReject': 'Entrada REJEITADA corretamente (q_rej).',
    'overlay.batchFailTitle': 'VEREDITO INCORRETO',
    'overlay.levelWinTitle': 'NÍVEL {num} CONCLUÍDO!',
    'overlay.allWinTitle': 'USINA 100% ESTABILIZADA!',
    'overlay.nextBatch': 'PRÓXIMO LOTE ▶',
    'overlay.nextLevel': 'PRÓXIMO NÍVEL ▶',
    'overlay.retryBatch': 'REPETIR LOTE ↻',
    'overlay.backHub': 'VOLTAR AO HUB',

    // Levels metadata
    'level.1.title': 'Blindagem de Urânio',
    'level.1.subtitle': 'Varredura linear simples',
    'level.2.title': 'Paridade de Tório',
    'level.2.subtitle': 'Alternância com memória de estado',
    'level.3.title': 'Equilíbrio Nuclear',
    'level.3.subtitle': 'Pareamento bidirecional (L/R)',
    'level.4.title': 'Tripla Fusão',
    'level.4.subtitle': 'Linguagem sensível ao contexto',
  },

  'en-US': {
    // TopBar
    'topbar.hub': 'HUB',
    'topbar.title.hub': 'CORE:automaton',
    'topbar.title.turing': 'AUTOMATA:Turing',
    'topbar.title.automaquizz': 'AutomaQuizz',
    'topbar.levelBadge': 'LV {num}',
    'topbar.langBtn': 'EN',
    'topbar.bgmTitle': 'Toggle Music (BGM)',
    'topbar.sfxTitle': 'Toggle Sound Effects (SFX)',

    // Hub
    'hub.eyebrow': 'INTERACTIVE THEORY OF COMPUTATION LAB',
    'hub.badge': 'v1.1',
    'hub.desc': 'Master formal computation models by operating industrial machines and Chomsky Hierarchy challenges.',
    'hub.modulesLabel': 'AUTOMATA MODULES',
    'hub.status.soon': 'Coming Soon',
    'hub.status.active': 'Active',
    'hub.quiz.name': 'AutomaQuizz',
    'hub.quiz.desc': 'Infinite cyberpunk Formal Languages & Chomsky Hierarchy quiz arena (LR, LLC, LRec, LRE, LNRE) featuring Prof. Álvaro and 50 collectible stickers.',
    'hub.quiz.play': 'LAUNCH AUTOMAQUIZZ ▶',
    'hub.quiz.modes': '4 Protocols · House 126 BPM',
    'hub.afd.name': 'Deterministic Finite Automaton',
    'hub.afd.desc': 'Regular language recognition without auxiliary memory.',
    'hub.afn.name': 'Non-Deterministic Finite Automaton',
    'hub.afn.desc': 'Simultaneous execution branches and epsilon (ε) moves.',
    'hub.apd.name': 'Deterministic Pushdown Automaton',
    'hub.apd.desc': 'LIFO stack memory for context-free languages.',
    'hub.mt.name': 'Turing Machine',
    'hub.mt.desc': 'Infinite tape, read/write head, and bidirectional movement inside a nuclear ore-refining facility.',
    'hub.mt.play': 'LAUNCH TURING PLANT ▶',
    'hub.mt.continue': 'CONTINUE TURING PLANT ▶',
    'hub.mt.progress': '{done}/{total} Levels',
    'hub.levelChip': 'LV {num}',
    'hub.levelCleared': '✓ OK',
    'hub.footer': 'CORE:automaton HUB · MVC + ES6 · ZERO DEPENDENCIES',

    // Stage
    'stage.batch': 'BATCH {cur}/{total}',
    'stage.expectAccept': 'ACCEPT',
    'stage.expectReject': 'REJECT',
    'stage.steps': 'STEPS {count}',
    'stage.reading': 'READ',
    'stage.tool.scanner': 'SCANNER',
    'stage.tool.laser': 'LASER',
    'stage.tool.fusion': 'X-FUSION',
    'stage.tool.rewind': 'REWIND',
    'stage.tool.verifier': 'VERIFIER',
    'stage.tool.accept': 'SEAL OK',
    'stage.tool.reject': 'QUARANTINE',

    // Graph
    'graph.title': 'STATE CIRCUIT (PCB)',
    'graph.legend': 'Notation [read, write, dir]',

    // Controls
    'controls.write': '1. WRITE',
    'controls.dir': '2. DIR',
    'controls.nextState': '3. NEXT STATE',
    'controls.exec': 'EXEC ▶',
    'controls.hintTitle': 'Ask BIT-9 for a hint',
    'controls.dirL': '◀ L',
    'controls.dirR': '▶ R',
    'controls.stateAcc': 'ACC',
    'controls.stateRej': 'REJ',

    // Dialogue
    'dialogue.continue': 'Continue ▶',
    'dialogue.page': '{cur}/{total}',
    'dialogue.ready': 'Inspect the symbol under the head, check the PCB trace [read, write, dir], then pick all 3 controls + EXEC.',
    'dialogue.stepOk': 'Transition δ({from}, {read}) = ({to}, {write}, {dir}) executed! Head shifted {dirName}.',
    'dialogue.dirLeft': 'left (L)',
    'dialogue.dirRight': 'right (R)',
    'dialogue.dirStay': 'in place (S)',
    'dialogue.incomplete': 'Select WRITE, DIRECTION, and NEXT STATE before pressing EXEC.',
    'dialogue.invalidPrefix': 'Invalid transition for δ({state}, {read})!',
    'dialogue.wrongWrite': 'Wrong write symbol.',
    'dialogue.wrongDir': 'Wrong head direction.',
    'dialogue.wrongState': 'Wrong next state.',
    'dialogue.hintStep': 'HINT: From {state} reading {read}, follow the highlighted trace: write {write}, move {dir}, go to {nextState}.',
    'dialogue.batchSuccessAccept': 'Batch correctly accepted in q_acc! All ores satisfy formal language L.',
    'dialogue.batchSuccessReject': 'Contamination quarantined in q_rej! This batch does not belong to language L.',
    'dialogue.batchMismatch': 'Machine halted in {halted}, but this batch should end in {expected}. Try again!',
    'dialogue.levelClear': 'Level {num} cleared! You mastered {formula}.',
    'dialogue.allClear': 'CONGRATULATIONS, OPERATOR! All 4 AUTOMATA:Turing levels are complete. The reactor is 100% stabilized!',

    // Stage Overlay
    'overlay.batchWinTitle': 'BATCH PROCESSED!',
    'overlay.batchWinAccept': 'Input correctly ACCEPTED (q_acc).',
    'overlay.batchWinReject': 'Input correctly REJECTED (q_rej).',
    'overlay.batchFailTitle': 'WRONG VERDICT',
    'overlay.levelWinTitle': 'LEVEL {num} CLEARED!',
    'overlay.allWinTitle': 'PLANT 100% STABILIZED!',
    'overlay.nextBatch': 'NEXT BATCH ▶',
    'overlay.nextLevel': 'NEXT LEVEL ▶',
    'overlay.retryBatch': 'RETRY BATCH ↻',
    'overlay.backHub': 'BACK TO HUB',

    // Levels metadata
    'level.1.title': 'Uranium Shielding',
    'level.1.subtitle': 'Simple linear right scan',
    'level.2.title': 'Thorium Parity',
    'level.2.subtitle': 'Strict state alternation',
    'level.3.title': 'Nuclear Balance',
    'level.3.subtitle': 'Bidirectional pairing (L/R)',
    'level.4.title': 'Triple Fusion',
    'level.4.subtitle': 'Context-sensitive language',
  },
};

export class I18nService {
  /**
   * @param {import('./EventBus.js').EventBus} eventBus
   * @param {'pt-BR'|'en-US'} [defaultLang='pt-BR']
   */
  constructor(eventBus, defaultLang = 'pt-BR') {
    this._eventBus = eventBus;
    this._lang = DICTIONARIES[defaultLang] ? defaultLang : 'pt-BR';
  }

  get lang() {
    return this._lang;
  }

  /**
   * Switch active language and broadcast update.
   * @param {'pt-BR'|'en-US'} lang
   */
  setLang(lang) {
    if (!DICTIONARIES[lang] || lang === this._lang) return;
    this._lang = lang;
    document.documentElement.lang = lang;
    this._eventBus.emit('i18n:changed', { lang });
  }

  toggleLang() {
    this.setLang(this._lang === 'pt-BR' ? 'en-US' : 'pt-BR');
  }

  /**
   * Translate a key or a bilingual object { 'pt-BR': ..., 'en-US': ... }
   * with optional `{token}` interpolation.
   * @param {string|Record<string, string>} keyOrObj
   * @param {Record<string, string|number>} [params]
   * @returns {string}
   */
  t(keyOrObj, params = {}) {
    let template = '';
    if (keyOrObj && typeof keyOrObj === 'object') {
      template = keyOrObj[this._lang] ?? keyOrObj['pt-BR'] ?? keyOrObj['en-US'] ?? '';
    } else {
      const dict = DICTIONARIES[this._lang] || DICTIONARIES['pt-BR'];
      template = dict[keyOrObj] ?? DICTIONARIES['pt-BR'][keyOrObj] ?? String(keyOrObj);
    }

    return template.replace(/\{(\w+)\}/g, (_, token) =>
      Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : `{${token}}`
    );
  }
}
