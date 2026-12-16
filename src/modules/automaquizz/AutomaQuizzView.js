import {
  DIFFICULTIES,
  CLASS_FULL_NAMES,
  PROFESSOR_ANSWERS,
  QUESTION_BANK,
  STICKER_COLLECTION,
} from './AutomaQuizzData.js';
import {
  renderAlvaroSVG,
  renderStickerSVG,
  renderChainLinkSVG,
} from './AutomaQuizzArt.js';
import { AutomaQuizzAudioEngine } from './AutomaQuizzAudio.js';

/**
 * AutomaQuizzView — Official CORE:automaton module for Formal Languages & Automata Quiz.
 * Encapsulates Briefing/Tutorial, Infinite Arena, ChainConduit, Holographic Modal,
 * Integrated Game Over, and 50-Sticker Album & Players Ranking with strict lifecycle cleanup.
 */
export class AutomaQuizzView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../../core/EventBus.js').EventBus} eventBus
   * @param {import('./AutomaQuizzStore.js').AutomaQuizzStore} store
   */
  constructor(rootEl, eventBus, store) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._store = store;
    this._audio = new AutomaQuizzAudioEngine((isBeat, enabled) =>
      this._animateEqualizer(isBeat, enabled)
    );

    this._mounted = false;
    this._active = false;
    this._typingInterval = null;
    this._alvaroMoodTimeout = null;
    this._shatterTimeout = null;
    this._flashTimeout = null;

    this._currentStickerFilter = 'all';
    this._previousScreenBeforeAlbum = 'screenTutorial';
    this._mobileBriefingTab = 'hierarchy';

    this._state = this._createInitialState();

    this._boundKeydown = (e) => this._handleKeydown(e);
    this._boundPointerUnlock = () => {
      if (this._active && this._audio.musicEnabled) {
        this._audio.playTrack(this._state.running ? 'quizz' : 'menu');
      }
    };
  }

  _createInitialState() {
    return {
      difficulty: 'veterano',
      score: 0,
      chain: 0,
      maxChain: 0,
      consecutiveErrors: 0,
      attemptsLeft: 2,
      totalAnswered: 0,
      totalCorrect: 0,
      sessionStickersEarned: 0,
      deck: [],
      currentQuestion: null,
      questionMaxTime: 15,
      questionTimeLeft: 15,
      lastFrameTime: 0,
      lastSecondBeep: -1,
      timerRaf: null,
      gameOverRaf: null,
      holoRaf: null,
      holoActive: false,
      holoPaused: false,
      holoTotalMs: 3000,
      holoRemainingMs: 3000,
      holoLastTime: 0,
      holoOnComplete: null,
      locked: false,
      running: false,
    };
  }

  _q(sel) {
    return this._root.querySelector(sel);
  }

  _qa(sel) {
    return this._root.querySelectorAll(sel);
  }

  /* ==================== LIFECYCLE: ACTIVATE / DEACTIVATE ==================== */

  activate() {
    if (!this._mounted) {
      this._renderTemplate();
      this._bindDOMEvents();
      this._mounted = true;
    }

    this._active = true;
    this._root.classList.remove('is-hidden');
    this._backToTutorial(false);
    this._selectDifficulty(this._state.difficulty, false);
    this._refreshPlayerUI();
    this._syncMusicButtonUI();

    document.addEventListener('keydown', this._boundKeydown);
    this._root.addEventListener('pointerdown', this._boundPointerUnlock, { passive: true });

    if (this._audio.musicEnabled) {
      this._audio.playTrack('menu');
    }
  }

  /**
   * Obligatory full resource cleanup when leaving AutomaQuizz:
   * cancels all rAF loops, clears intervals/timeouts, stops audio loop,
   * and removes global keyboard listeners.
   */
  deactivate() {
    this._active = false;
    this._state.running = false;
    this._state.locked = true;
    this._clearAllTimers();

    if (this._typingInterval !== null) {
      window.clearInterval(this._typingInterval);
      this._typingInterval = null;
    }
    if (this._alvaroMoodTimeout !== null) {
      window.clearTimeout(this._alvaroMoodTimeout);
      this._alvaroMoodTimeout = null;
    }
    if (this._shatterTimeout !== null) {
      window.clearTimeout(this._shatterTimeout);
      this._shatterTimeout = null;
    }
    if (this._flashTimeout !== null) {
      window.clearTimeout(this._flashTimeout);
      this._flashTimeout = null;
    }

    this._audio.stopLoop();
    document.removeEventListener('keydown', this._boundKeydown);
    this._root.removeEventListener('pointerdown', this._boundPointerUnlock);

    if (this._mounted) {
      this._q('#aq-holoExplanationModal')?.classList.add('aq-hidden');
      this._q('#aq-gameOverOverlay')?.classList.add('aq-hidden');
      this._q('#aq-stickerInspectModal')?.classList.add('aq-hidden');
    }

    this._root.classList.add('is-hidden');
  }

  _clearAllTimers() {
    if (this._state.timerRaf !== null) {
      cancelAnimationFrame(this._state.timerRaf);
      this._state.timerRaf = null;
    }
    if (this._state.gameOverRaf !== null) {
      cancelAnimationFrame(this._state.gameOverRaf);
      this._state.gameOverRaf = null;
    }
    if (this._state.holoRaf !== null) {
      cancelAnimationFrame(this._state.holoRaf);
      this._state.holoRaf = null;
    }
    this._state.holoActive = false;
    this._state.holoOnComplete = null;
  }

  /* ==================== TEMPLATE RENDERING ==================== */

  _renderTemplate() {
    this._root.innerHTML = `
      <div class="aq-cyber-grid" aria-hidden="true"></div>
      <div class="aq-scanlines" aria-hidden="true"></div>
      <div id="aq-screenFlash" class="aq-screen-flash" aria-hidden="true"></div>

      <!-- CABEÇALHO SUPERIOR DO AUTOMAQUIZZ -->
      <div class="aq-header">
        <div class="aq-header-left">
          <button type="button" id="aq-btnBackMenu" class="aq-hidden cyber-btn aq-btn-back-menu font-orbitron">
            <span>&#9668;</span>
            <span class="aq-label-desktop">TELA INICIAL</span>
            <span class="aq-label-mobile">MENU</span>
          </button>

          <button type="button" id="aq-btnOpenAlbum" class="cyber-btn aq-btn-album font-orbitron">
            <span>🎫</span>
            <span class="aq-label-desktop">ÁLBUM &amp; PLACAR</span>
            <span class="aq-label-mobile">ÁLBUM</span>
          </button>
        </div>

        <div class="aq-header-center">
          <span class="aq-pulse-dot aq-hide-mobile" aria-hidden="true"></span>
          <span class="font-orbitron aq-brand-name aq-hide-mobile">
            Automa<span class="aq-brand-accent">Quizz</span>
          </span>

          <div class="aq-player-badge font-mono-tech">
            <span style="color:#5eead4">👤</span>
            <span id="aq-headerPlayerName" class="aq-player-name">Visitante INF</span>
            <span class="aq-player-sep">|</span>
            <span id="aq-headerStickerCount" class="aq-player-stickers">🎫 0/50</span>
          </div>
        </div>

        <div class="aq-header-right">
          <span id="aq-headerDiffBadge" class="font-orbitron aq-diff-badge aq-hide-mobile">VETERANO INF</span>

          <button type="button" id="aq-btnToggleMusic" class="cyber-btn aq-btn-music font-orbitron"
            title="Ativar/Mutar Música & Efeitos">
            <span id="aq-musicIcon">🔊</span>
            <span class="aq-hide-mobile">MÚSICA</span>
            <span class="aq-eq" aria-hidden="true">
              <span class="eq-bar" id="aq-eq1"></span>
              <span class="eq-bar" id="aq-eq2"></span>
              <span class="eq-bar" id="aq-eq3"></span>
              <span class="eq-bar" id="aq-eq4"></span>
            </span>
          </button>
        </div>
      </div>

      <!-- CONTEÚDO PRINCIPAL -->
      <div class="aq-main">

        <!-- ==================== TELA 1: BRIEFING & TUTORIAL ==================== -->
        <section id="aq-screenTutorial" class="aq-section">
          <!-- Identificação do Aluno -->
          <div class="cyber-card aq-card-pad">
            <div class="aq-id-row">
              <div>
                <span class="font-mono-tech aq-eyebrow">
                  CORE:AUTOMATON // AUTOMAQUIZZ — BANCO LOCAL DE PERFIS
                </span>
                <h1 class="font-orbitron aq-main-title neon-title">
                  IDENTIFIQUE-SE PARA SALVAR ADESIVOS &amp; RECORDE
                </h1>
              </div>

              <div class="aq-id-form">
                <input id="aq-playerNameInput" type="text" maxlength="22"
                  placeholder="Digite seu nome ou apelido..." class="aq-input font-mono-tech" />
                <button type="button" id="aq-btnConfirmName" class="cyber-btn aq-btn-confirm font-orbitron">
                  ✔ ATIVAR PERFIL
                </button>
              </div>
            </div>

            <div class="aq-saved-bar">
              <span class="font-mono-tech aq-saved-label">PERFIS SALVOS:</span>
              <div id="aq-savedPlayersPills" class="aq-saved-pills"></div>
            </div>
          </div>

          <!-- Abas Mobile (ocultas no desktop >=960px, onde os 2 painéis ficam lado a lado) -->
          <div class="aq-mobile-brief-tabs">
            <button type="button" id="aq-briefTabHierarchy" data-brief-tab="hierarchy" class="aq-brief-tab font-orbitron is-active">
              📚 HIERARQUIA (5 CLASSES)
            </button>
            <button type="button" id="aq-briefTabAlvaro" data-brief-tab="alvaro" class="aq-brief-tab font-orbitron">
              👨‍🏫 PROF. ÁLVARO (DÚVIDAS)
            </button>
          </div>

          <!-- Grid: Hierarquia de Chomsky + NPC Prof. Álvaro -->
          <div class="aq-briefing-grid">
            <!-- Esquerda: 5 Classes -->
            <div id="aq-panelHierarchy" class="cyber-card aq-card-pad aq-brief-panel is-mobile-active">
              <div class="aq-panel-head">
                <h2 class="font-orbitron aq-panel-title">&gt; HIERARQUIA DAS LINGUAGENS FORMAIS</h2>
                <div class="font-mono-tech aq-inclusion-pill">
                  LR &sub; LLC &sub; LRec &sub; LRE <span style="color:#f472b6;margin-left:4px;">| LNRE (Fora)</span>
                </div>
              </div>

              <p class="aq-rule-hint">
                Assinale sempre a <span class="aq-rule-highlight">MENOR classe</span> à qual cada propriedade se aplica:
              </p>

              <div class="aq-chomsky-grid">
                <div class="aq-class-card aq-class-card--lr">
                  <div class="aq-class-card__head">
                    <span class="font-orbitron aq-class-card__code">LR</span>
                    <span class="font-mono-tech aq-class-card__meta">AFD / AFN / Exp. Reg.</span>
                  </div>
                  <p>
                    <strong>Linguagens Regulares:</strong> Autômato Finito (sem memória auxiliar) que sempre para. Inclui <span class="font-mono-tech" style="color:#5eead4">&empty;</span> e <span class="font-mono-tech" style="color:#5eead4">&Sigma;*</span>.
                  </p>
                </div>

                <div class="aq-class-card aq-class-card--llc">
                  <div class="aq-class-card__head">
                    <span class="font-orbitron aq-class-card__code">LLC</span>
                    <span class="font-mono-tech aq-class-card__meta">Autômato c/ Pilha / GLC</span>
                  </div>
                  <p>
                    <strong>Livres de Contexto:</strong> Autômato com Pilha (<span class="font-mono-tech" style="color:#6ee7b7">APND &gt; APD</span>) e GLC. Gera qualquer expressão regular.
                  </p>
                </div>

                <div class="aq-class-card aq-class-card--lrec">
                  <div class="aq-class-card__head">
                    <span class="font-orbitron aq-class-card__code">LRec</span>
                    <span class="font-mono-tech aq-class-card__meta">MT que Sempre Para</span>
                  </div>
                  <p>
                    <strong>Recursivas (Decidíveis):</strong> Máquina de Turing que sempre para. Fechada sob complemento. Inclui <span class="font-mono-tech" style="color:#fde047">{ww}</span>.
                  </p>
                </div>

                <div class="aq-class-card aq-class-card--lre">
                  <div class="aq-class-card__head">
                    <span class="font-orbitron aq-class-card__code">LRE</span>
                    <span class="font-mono-tech aq-class-card__meta">MT Geral / Gram. Irrestrita</span>
                  </div>
                  <p>
                    <strong>Recursivamente Enumeráveis:</strong> Máquina de Turing geral (pode entrar em loop). Simula qualquer autômato com pilha.
                  </p>
                </div>

                <div class="aq-class-card aq-class-card--lnre">
                  <div class="aq-class-card__head">
                    <span class="font-orbitron aq-class-card__code">LNRE</span>
                    <span class="font-mono-tech aq-class-card__meta">Nenhuma Máquina de Turing</span>
                  </div>
                  <p>
                    <strong>Não Recursivamente Enumeráveis:</strong> Não são geradas por gramática irrestrita e não podem ser listadas nem com tempo infinito.
                  </p>
                </div>
              </div>
            </div>

            <!-- Direita: NPC Prof. Álvaro -->
            <div id="aq-panelAlvaro" class="cyber-card cyber-card-pink aq-card-pad aq-brief-panel aq-panel-alvaro">
              <div>
                <div class="aq-panel-head aq-panel-head--pink">
                  <span class="font-orbitron aq-panel-title aq-panel-title--pink">&gt; PROF. ÁLVARO // AUTOMAQUIZZ</span>
                  <span class="font-mono-tech" style="font-size:11px;color:#fde047;">🎫 50 ADESIVOS FARMÁVEIS</span>
                </div>

                <div class="aq-npc-box">
                  <div id="aq-npcAvatarWrapper" class="aq-avatar-box npc-float">
                    ${renderAlvaroSVG()}
                  </div>
                  <div class="aq-dialogue-bubble">
                    <p id="aq-npcDialogueText">
                      Bem-vindo ao AutomaQuizz! Acertando em sequência você une elos de Chain — a partir de x2, quanto maior a corrente, maior a chance de ganhar meus 50 adesivos exclusivos!
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <span class="font-mono-tech aq-topics-label">Tópicos rápidos com o Prof. Álvaro:</span>
                <div class="aq-topics-grid">
                  <button type="button" data-topic="adesivos" class="cyber-btn aq-topic-btn aq-topic-btn--yellow">
                    🎫 Como farmar os 50 adesivos?
                  </button>
                  <button type="button" data-topic="dica_btn" class="cyber-btn aq-topic-btn aq-topic-btn--teal">
                    ❓ Como funciona o botão (?)
                  </button>
                  <button type="button" data-topic="lrec_lre" class="cyber-btn aq-topic-btn aq-topic-btn--purple">
                    💡 Diferença entre LRec e LRE?
                  </button>
                  <button type="button" data-topic="pilha_nd" class="cyber-btn aq-topic-btn aq-topic-btn--emerald">
                    💡 Por que APND &gt; APD?
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 4 Protocolos de Dificuldade & Iniciar -->
          <div class="cyber-card aq-card-pad">
            <div class="aq-diff-head">
              <span class="font-orbitron" style="font-size:13px;font-weight:700;color:#fde047;letter-spacing:0.06em;">
                &gt; SELECIONE O PROTOCOLO DE DIFICULDADE:
              </span>
              <span class="font-mono-tech" style="font-size:11px;color:#94a3b8;">
                Tentativas • Erros consecutivos • Coeficiente • Tempo
              </span>
            </div>

            <div class="aq-diff-grid">
              <button type="button" id="aq-diff-barata" data-diff="barata" class="cyber-btn aq-diff-btn aq-diff-btn--barata">
                <div class="aq-diff-btn__top">
                  <span class="font-orbitron aq-diff-btn__name" style="color:#6ee7b7">🪳 BARATA</span>
                  <span class="font-mono-tech aq-diff-btn__coef" style="color:#6ee7b7">20% (0.2x)</span>
                </div>
                <div class="font-mono-tech aq-diff-btn__specs">
                  <div>• <strong>4 tentativas</strong> / pergunta</div>
                  <div>• <strong>50 erros</strong> consecutivos</div>
                  <div>• Tempo: <strong style="color:#6ee7b7">∞ Sem limite</strong></div>
                  <div style="color:#5eead4;font-weight:700">+ Botão [?] de Dica Ativo</div>
                </div>
              </button>

              <button type="button" id="aq-diff-calouro" data-diff="calouro" class="cyber-btn aq-diff-btn aq-diff-btn--calouro">
                <div class="aq-diff-btn__top">
                  <span class="font-orbitron aq-diff-btn__name" style="color:#7dd3fc">CALOURO</span>
                  <span class="font-mono-tech aq-diff-btn__coef" style="color:#7dd3fc">80% (0.8x)</span>
                </div>
                <div class="font-mono-tech aq-diff-btn__specs">
                  <div>• <strong>3 tentativas</strong> / pergunta</div>
                  <div>• <strong>10 erros</strong> consecutivos</div>
                  <div>• Tempo: <strong style="color:#7dd3fc">22s / questão</strong></div>
                  <div style="color:#5eead4;font-weight:700">+ Botão [?] de Dica Ativo</div>
                </div>
              </button>

              <button type="button" id="aq-diff-veterano" data-diff="veterano" class="cyber-btn aq-diff-btn aq-diff-btn--veterano is-selected">
                <div class="aq-diff-btn__top">
                  <span class="font-orbitron aq-diff-btn__name" style="color:#5eead4">VETERANO INF</span>
                  <span class="font-mono-tech aq-diff-btn__coef" style="color:#99f6e4">100% (1.0x)</span>
                </div>
                <div class="font-mono-tech aq-diff-btn__specs">
                  <div>• <strong>2 tentativas</strong> / pergunta</div>
                  <div>• <strong>5 erros</strong> consecutivos</div>
                  <div>• Tempo: <strong style="color:#5eead4">15s / questão</strong></div>
                  <div style="color:#94a3b8">• Sem botão [?]</div>
                </div>
              </button>

              <button type="button" id="aq-diff-doentio" data-diff="doentio" class="cyber-btn aq-diff-btn aq-diff-btn--doentio">
                <div class="aq-diff-btn__top">
                  <span class="font-orbitron aq-diff-btn__name" style="color:#f472b6">DOENTIO</span>
                  <span class="font-mono-tech aq-diff-btn__coef" style="color:#f9a8d4">130% (1.3x)</span>
                </div>
                <div class="font-mono-tech aq-diff-btn__specs">
                  <div>• <strong>1 tentativa</strong> / pergunta</div>
                  <div>• <strong>2 erros</strong> consecutivos</div>
                  <div>• Tempo: <strong style="color:#f472b6">8s / questão</strong></div>
                  <div style="color:#94a3b8">• Sem botão [?]</div>
                </div>
              </button>
            </div>

            <button type="button" id="aq-btnStartGame" class="cyber-btn aq-start-btn font-orbitron">
              INICIAR SIMULAÇÃO &gt;&gt;
            </button>
          </div>
        </section>

        <!-- ==================== TELA 2: ARENA DE JOGO INFINITO ==================== -->
        <section id="aq-screenGame" class="aq-section aq-hidden">
          <div id="aq-floatingScoreContainer" class="aq-floating-container" aria-hidden="true"></div>

          <!-- HUD Superior da Arena -->
          <div class="aq-hud-grid">
            <div class="cyber-card aq-hud-card">
              <div>
                <span class="font-mono-tech aq-hud-label" style="color:#2dd4bf">SCORE ACUMULADO</span>
                <span id="aq-hudScore" class="font-orbitron aq-hud-value">0</span>
              </div>
              <span id="aq-hudCoefBadge" class="font-mono-tech aq-hud-pill" style="background:rgba(20,184,166,0.2);border:1px solid rgba(45,212,191,0.5);color:#99f6e4;">
                100%
              </span>
            </div>

            <div class="cyber-card cyber-card-yellow aq-hud-card">
              <div>
                <span class="font-mono-tech aq-hud-label" style="color:#fde047">CHAIN MULTIPLIER</span>
                <span id="aq-hudChain" class="font-orbitron aq-hud-value" style="color:#fde047">x0</span>
              </div>
              <span id="aq-hudChainRank" class="font-orbitron aq-hud-pill" style="background:rgba(250,204,21,0.15);border:1px solid rgba(250,204,21,0.45);color:#fef08a;">
                STANDBY
              </span>
            </div>

            <div class="cyber-card cyber-card-pink aq-hud-card">
              <div>
                <span class="font-mono-tech aq-hud-label" style="color:#f472b6">ERROS CONSECUTIVOS</span>
                <div id="aq-hudErrorNodes" class="aq-error-nodes"></div>
              </div>
              <span id="aq-hudErrorsText" class="font-orbitron" style="font-weight:900;font-size:17px;color:#f9a8d4;">0/5</span>
            </div>
          </div>

          <!-- Questão + Monitor Permanente do Prof. Álvaro -->
          <div class="aq-arena-grid">
            <div class="cyber-card aq-question-card">
              <div>
                <div class="aq-q-meta font-mono-tech">
                  <span id="aq-questionCounter" style="color:#5eead4">QUERY #01 // VETERANO INF</span>
                  <div class="aq-attempts-box">
                    <span style="color:#fde047;font-size:10.5px;">TENTATIVAS:</span>
                    <div id="aq-questionAttemptsOrbs" style="display:flex;align-items:center;gap:4px;"></div>
                  </div>
                  <span id="aq-timerText" style="color:#fde047;font-weight:700;">15.0s</span>
                </div>
                <div class="aq-timer-track">
                  <div id="aq-timerBar" class="aq-timer-fill"></div>
                </div>
              </div>

              <div class="aq-q-body">
                <span class="font-mono-tech aq-q-prompt">ASSINALE A MENOR CLASSE APLICÁVEL:</span>
                <h2 id="aq-questionText" class="aq-q-text">Carregando matriz...</h2>
              </div>

              <!-- Dica Sem Spoiler -->
              <div id="aq-questionHintDrawer" class="aq-hidden holo-box-enter aq-hint-drawer">
                <div style="flex:1;text-align:left;">
                  <span class="font-orbitron" style="font-weight:700;font-size:11px;color:#5eead4;display:block;">
                    💡 ORIENTAÇÃO CONCEITUAL DO SOR (SEM SPOILER):
                  </span>
                  <p id="aq-questionHintText" style="font-size:13px;color:#f0fdfa;line-height:1.4;margin-top:4px;font-weight:600;"></p>
                </div>
                <button type="button" id="aq-btnCloseHint" class="font-mono-tech"
                  style="font-size:12px;color:#94a3b8;background:rgba(30,41,59,0.85);border:none;border-radius:4px;padding:2px 6px;cursor:pointer;">✕</button>
              </div>

              <!-- Feedback Rápido de Tentativa Parcial -->
              <div id="aq-partialAttemptFeedback" class="aq-hidden holo-box-enter aq-partial-feedback font-mono-tech"></div>
            </div>

            <!-- Monitor Permanente do Prof. Álvaro + Botão de Dica -->
            <div id="aq-alvaroGameMonitor" class="cyber-card cyber-card-pink aq-alvaro-monitor">
              <div class="aq-monitor-head-desktop">
                <span class="font-orbitron" style="font-weight:700;font-size:12px;color:#f472b6;letter-spacing:0.06em;">PROF. ÁLVARO</span>
                <span id="aq-alvaroStatusPill" class="font-mono-tech aq-status-pill aq-status-pill--idle">OBSERVANDO</span>
              </div>

              <div id="aq-gameAlvaroAvatarBox" class="aq-monitor-avatar npc-float">
                ${renderAlvaroSVG()}
              </div>

              <div class="aq-monitor-info">
                <div class="aq-monitor-head-mobile">
                  <span class="font-orbitron" style="font-weight:700;font-size:12px;color:#f472b6;">PROF. ÁLVARO</span>
                  <span id="aq-alvaroStatusPillMobile" class="font-mono-tech aq-status-pill aq-status-pill--idle">OBSERVANDO</span>
                </div>

                <p id="aq-alvaroMonitorReactionText" class="aq-monitor-phrase">
                  "Analise a memória do reconhecedor antes de marcar!"
                </p>

                <button type="button" id="aq-btnQuestionHint" class="cyber-btn aq-hint-btn">
                  <span id="aq-btnHintIcon" class="font-orbitron" style="font-weight:900;font-size:13px;color:#fde047;">[?]</span>
                  <span id="aq-btnHintLabel" class="font-orbitron" style="font-weight:900;font-size:11.5px;color:#ffffff;">DICA DO SOR</span>
                </button>
              </div>
            </div>
          </div>

          <!-- CONDUTO DE CORRENTE (#chainConduit) -->
          <div id="chainConduit" class="aq-chain-conduit">
            <div class="aq-chain-rail" aria-hidden="true"></div>
            <div class="aq-chain-left">
              <div class="aq-chain-anchor" title="Terminal Base da Corrente">
                <span class="aq-pulse-dot" style="width:7px;height:7px;"></span>
              </div>
              <div id="aq-chainLinksTrack" class="aq-chain-track">
                <span class="font-mono-tech" style="font-size:11.5px;color:rgba(45,212,191,0.65);letter-spacing:0.06em;padding-left:4px;">
                  AGUARDANDO PRIMEIRO ELO...
                </span>
              </div>
            </div>
            <div class="aq-chain-right">
              <div id="aq-stickerDropChanceBadge" class="aq-drop-badge font-mono-tech">
                🎲 Adesivos a partir de x2
              </div>
              <div id="aq-chainConduitBadge" class="aq-chain-count-badge font-orbitron">
                0 ELOS
              </div>
            </div>
          </div>

          <!-- 5 Botões Principais de Resposta (.opt-btn) -->
          <div class="aq-options-grid">
            <button type="button" data-ans="LR" class="opt-btn cyber-btn">
              <div class="opt-btn__top font-mono-tech"><span>[1]</span><span>TIPO 3</span></div>
              <div>
                <span class="font-orbitron opt-btn__code">LR</span>
                <span class="opt-btn__name">Linguagens Regulares</span>
              </div>
              <div class="opt-btn__footer font-mono-tech">
                <div class="opt-btn__machine">Autômato Finito (AFD / AFN)</div>
                <div style="opacity:0.9">Gramática Regular / Exp. Regulares</div>
              </div>
            </button>

            <button type="button" data-ans="LLC" class="opt-btn cyber-btn">
              <div class="opt-btn__top font-mono-tech"><span>[2]</span><span>TIPO 2</span></div>
              <div>
                <span class="font-orbitron opt-btn__code">LLC</span>
                <span class="opt-btn__name">Linguagens Livres de Contexto</span>
              </div>
              <div class="opt-btn__footer font-mono-tech">
                <div class="opt-btn__machine">Autômato com Pilha (AP)</div>
                <div style="opacity:0.9">Gramática Livre de Contexto (GLC)</div>
              </div>
            </button>

            <button type="button" data-ans="LRec" class="opt-btn cyber-btn">
              <div class="opt-btn__top font-mono-tech"><span>[3]</span><span>DECIDÍVEL</span></div>
              <div>
                <span class="font-orbitron opt-btn__code">LRec</span>
                <span class="opt-btn__name">Linguagens Recursivas</span>
              </div>
              <div class="opt-btn__footer font-mono-tech">
                <div class="opt-btn__machine">Máquina de Turing (SEMPRE PARA)</div>
                <div style="opacity:0.9">Decidível · Fechada p/ Complemento</div>
              </div>
            </button>

            <button type="button" data-ans="LRE" class="opt-btn cyber-btn">
              <div class="opt-btn__top font-mono-tech"><span>[4]</span><span>TIPO 0</span></div>
              <div>
                <span class="font-orbitron opt-btn__code">LRE</span>
                <span class="opt-btn__name">Linguagens Recursivamente Enumeráveis</span>
              </div>
              <div class="opt-btn__footer font-mono-tech">
                <div class="opt-btn__machine">Máquina de Turing (pode entrar em loop)</div>
                <div style="opacity:0.9">Gramática Irrestrita</div>
              </div>
            </button>

            <button type="button" data-ans="LNRE" class="opt-btn cyber-btn">
              <div class="opt-btn__top font-mono-tech"><span>[5]</span><span>FORA MT</span></div>
              <div>
                <span class="font-orbitron opt-btn__code">LNRE</span>
                <span class="opt-btn__name">Linguagens Não Recursivamente Enumeráveis</span>
              </div>
              <div class="opt-btn__footer font-mono-tech">
                <div class="opt-btn__machine">Nenhuma Máquina de Turing reconhece</div>
                <div style="opacity:0.9">Não-computável / Incontável</div>
              </div>
            </button>
          </div>

          <!-- POP-UP HOLOGRÁFICO DIDÁTICO -->
          <div id="aq-holoExplanationModal" class="aq-hidden aq-modal-backdrop">
            <div id="aq-holoModalCard" class="holo-box-enter aq-holo-card">
              <div class="aq-holo-head">
                <div class="aq-holo-head-left">
                  <div id="aq-holoModalAlvaro" class="aq-holo-alvaro">${renderAlvaroSVG()}</div>
                  <div style="min-width:0;">
                    <span id="aq-holoModalStatusBadge" class="font-orbitron" style="font-weight:900;font-size:11.5px;padding:3px 8px;border-radius:5px;display:inline-block;"></span>
                    <div id="aq-holoModalClassTitle" class="font-orbitron" style="font-weight:700;font-size:13.5px;color:#fff;margin-top:4px;"></div>
                  </div>
                </div>
                <span id="aq-holoModalPointsTag" class="font-orbitron" style="font-weight:900;font-size:16px;color:#fde047;flex-shrink:0;"></span>
              </div>

              <div class="aq-holo-why">
                <p id="aq-holoModalWhyText"></p>
              </div>

              <div id="aq-holoStickerDropBox" class="aq-hidden aq-sticker-drop-box">
                <div id="aq-holoStickerArt" class="sticker-diecut sticker-drop-anim" style="width:76px;height:76px;flex-shrink:0;display:flex;align-items:center;justify-content:center;"></div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                    <span class="font-orbitron" style="font-weight:900;font-size:11px;color:#fde047;text-transform:uppercase;">
                      🎫 ADESIVO DO PROF. ÁLVARO FARMADO!
                    </span>
                    <span id="aq-holoStickerRarity" class="font-mono-tech" style="font-size:10px;padding:2px 6px;border-radius:4px;background:rgba(236,72,153,0.3);color:#fbcfe8;font-weight:700;"></span>
                  </div>
                  <div id="aq-holoStickerName" class="font-orbitron" style="font-weight:900;font-size:14px;color:#fff;margin-top:3px;"></div>
                  <p id="aq-holoStickerDesc" style="font-size:12px;color:#fef9c3;line-height:1.35;margin-top:2px;"></p>
                </div>
              </div>

              <div class="aq-holo-foot">
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;margin-bottom:4px;" class="font-mono-tech">
                    <span id="aq-holoTimerHint">Avançando automaticamente (passe o mouse para pausar)</span>
                    <span id="aq-holoTimerSec">3.0s</span>
                  </div>
                  <div class="aq-timer-track" style="height:8px;margin-top:0;">
                    <div id="aq-holoProgressBar" class="aq-timer-fill" style="background:linear-gradient(90deg,#2dd4bf,#ec4899);"></div>
                  </div>
                </div>
                <button type="button" id="aq-btnDismissHolo" class="cyber-btn aq-continue-btn font-orbitron">
                  CONTINUAR &#9658;
                </button>
              </div>
            </div>
          </div>

          <!-- OVERLAY DE GAME OVER INTEGRADO -->
          <div id="aq-gameOverOverlay" class="aq-hidden aq-modal-backdrop">
            <div class="cyber-card cyber-card-pink aq-gameover-card">
              <div>
                <span class="font-mono-tech" style="font-size:11px;padding:4px 10px;border-radius:5px;background:rgba(239,68,68,0.25);border:1px solid rgba(239,68,68,0.6);color:#fca5a5;">
                  FALHA CRÍTICA // LIMITE DE ERROS CONSECUTIVOS ATINGIDO
                </span>
                <h2 class="font-orbitron aq-gameover-title glitch-text" style="margin-top:8px;">GAME OVER</h2>
                <p id="aq-newRecordBadge" class="aq-hidden font-orbitron" style="font-weight:700;font-size:13px;color:#fde047;margin-top:4px;">
                  ★ NOVO RECORDE PESSOAL DE <span id="aq-recordPlayerName"></span>! ★
                </p>
              </div>

              <div class="aq-gameover-stats">
                <div class="aq-stat-box">
                  <span class="font-mono-tech" style="font-size:10px;color:#2dd4bf;display:block;">SCORE FINAL</span>
                  <span id="aq-finalScore" class="font-orbitron" style="font-weight:900;font-size:21px;color:#fff;">0</span>
                </div>
                <div class="aq-stat-box" style="border-color:rgba(250,204,21,0.4);">
                  <span class="font-mono-tech" style="font-size:10px;color:#fde047;display:block;">MAX CHAIN</span>
                  <span id="aq-finalMaxChain" class="font-orbitron" style="font-weight:900;font-size:21px;color:#fde047;">x0</span>
                </div>
                <div class="aq-stat-box" style="border-color:rgba(52,211,153,0.4);">
                  <span class="font-mono-tech" style="font-size:10px;color:#6ee7b7;display:block;">ADESIVOS FARMADOS</span>
                  <span id="aq-finalStickersEarned" class="font-orbitron" style="font-weight:900;font-size:21px;color:#6ee7b7;">+0</span>
                </div>
                <div class="aq-stat-box" style="border-color:rgba(192,132,252,0.4);">
                  <span class="font-mono-tech" style="font-size:10px;color:#d8b4fe;display:block;">RECORDE</span>
                  <span id="aq-finalHighScore" class="font-orbitron" style="font-weight:900;font-size:21px;color:#d8b4fe;">0</span>
                </div>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#5eead4;margin-bottom:5px;" class="font-mono-tech">
                  <span>RETORNANDO AO MENU INICIAL DO AUTOMAQUIZZ...</span>
                  <span id="aq-gameOverCountdownText">4.0s</span>
                </div>
                <div class="aq-timer-track" style="margin-top:0;border-color:rgba(239,68,68,0.4);">
                  <div id="aq-gameOverProgressBar" class="aq-timer-fill" style="background:linear-gradient(90deg,#ef4444,#fde047,#2dd4bf);"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TELA 3: ÁLBUM DE 50 ADESIVOS & PLACAR ==================== -->
        <section id="aq-screenAlbum" class="aq-section aq-hidden">
          <div class="cyber-card aq-card-pad" style="display:flex;flex-direction:column;gap:14px;">
            <div class="aq-panel-head" style="margin-bottom:0;">
              <div>
                <span class="font-mono-tech aq-eyebrow">AUTOMAQUIZZ // COLEÇÃO &amp; HALL DA FAMA</span>
                <h2 class="font-orbitron" style="font-weight:900;font-size:18px;color:#fff;margin-top:2px;">
                  ÁLBUM DE ADESIVOS DO PROF. ÁLVARO &amp; BANCO DE JOGADORES
                </h2>
              </div>
              <button type="button" id="aq-btnCloseAlbum" class="cyber-btn aq-btn-back-menu font-orbitron">
                &#9668; VOLTAR
              </button>
            </div>

            <div class="aq-album-toolbar">
              <div class="aq-tabs">
                <button type="button" id="aq-tabBtnStickers" class="cyber-btn aq-tab-btn is-active-yellow font-orbitron">
                  🎫 ÁLBUM DE ADESIVOS (<span id="aq-albumTabProgress">0/50</span>)
                </button>
                <button type="button" id="aq-tabBtnRanking" class="cyber-btn aq-tab-btn font-orbitron">
                  🏆 BANCO DE JOGADORES
                </button>
              </div>

              <div id="aq-stickerFiltersBar" class="aq-filters font-mono-tech">
                <button type="button" data-filter="all" class="aq-filter-btn is-active">Todos (50)</button>
                <button type="button" data-filter="unlocked" class="aq-filter-btn">Coletados</button>
                <button type="button" data-filter="locked" class="aq-filter-btn">Faltando</button>
                <button type="button" data-filter="Lendário" class="aq-filter-btn" style="color:#fde047;border-color:rgba(250,204,21,0.4);">★ Lendários</button>
              </div>
            </div>

            <div id="aq-albumStickersPanel">
              <div id="aq-stickersGrid" class="aq-stickers-grid"></div>
            </div>

            <div id="aq-albumRankingPanel" class="aq-hidden">
              <div class="aq-ranking-wrap">
                <table class="aq-ranking-table font-mono-tech">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Jogador / Aluno</th>
                      <th>Recorde</th>
                      <th>Max Chain</th>
                      <th>Adesivos</th>
                      <th>Partidas</th>
                      <th style="text-align:right">Perfil</th>
                    </tr>
                  </thead>
                  <tbody id="aq-rankingTableBody"></tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Modal de Inspeção Ampliada -->
          <div id="aq-stickerInspectModal" class="aq-hidden aq-modal-backdrop">
            <div class="cyber-card cyber-card-pink aq-inspect-card">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span id="aq-inspectRarityBadge" class="font-mono-tech" style="font-size:11px;padding:3px 8px;border-radius:5px;background:rgba(250,204,21,0.2);border:1px solid #facc15;color:#fde047;font-weight:700;"></span>
                <button type="button" id="aq-btnCloseInspectX" class="font-mono-tech" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
              </div>
              <div id="aq-inspectStickerArt" class="sticker-diecut sticker-drop-anim" style="width:156px;height:156px;margin:0 auto;display:flex;align-items:center;justify-content:center;"></div>
              <div>
                <div id="aq-inspectStickerId" class="font-mono-tech" style="font-size:11px;color:#5eead4;"></div>
                <h3 id="aq-inspectStickerTitle" class="font-orbitron" style="font-weight:900;font-size:19px;color:#fff;margin-top:3px;"></h3>
                <p id="aq-inspectStickerDesc" style="font-size:13.5px;color:#e2e8f0;line-height:1.45;margin-top:6px;"></p>
              </div>
              <button type="button" id="aq-btnCloseInspect" class="cyber-btn aq-continue-btn font-orbitron" style="width:100%;">
                FECHAR INSPEÇÃO
              </button>
            </div>
          </div>
        </section>
      </div>

      <footer class="aq-footer font-mono-tech">
        CORE:automaton // AutomaQuizz • LINGUAGENS FORMAIS &amp; AUTÔMATOS • ATALHOS: TECLAS [1] A [5]
      </footer>
    `;
  }

  /* ==================== EVENT BINDINGS ==================== */

  _bindDOMEvents() {
    this._q('#aq-btnBackMenu').addEventListener('click', () => this._backToTutorial(true));
    this._q('#aq-btnOpenAlbum').addEventListener('click', () => this._openAlbumScreen());
    this._q('#aq-btnCloseAlbum').addEventListener('click', () => this._closeAlbumScreen());

    this._q('#aq-btnToggleMusic').addEventListener('click', () => {
      this._audio.toggleMusic();
      this._syncMusicButtonUI();
    });

    this._q('#aq-btnConfirmName').addEventListener('click', () => this._confirmPlayerName());
    this._q('#aq-playerNameInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this._confirmPlayerName();
      }
    });

    this._qa('[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => this._askProfessor(btn.dataset.topic));
    });

    this._qa('[data-brief-tab]').forEach((btn) => {
      btn.addEventListener('click', () => this._switchMobileBriefingTab(btn.dataset.briefTab));
    });

    this._qa('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => this._selectDifficulty(btn.dataset.diff, true));
    });

    this._q('#aq-btnStartGame').addEventListener('click', () => this._startGame());

    this._qa('.opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._submitAnswer(btn.dataset.ans));
    });

    this._q('#aq-btnQuestionHint').addEventListener('click', () => this._toggleQuestionHint());
    this._q('#aq-btnCloseHint').addEventListener('click', () => this._toggleQuestionHint(false));

    const holoCard = this._q('#aq-holoModalCard');
    holoCard.addEventListener('mouseenter', () => this._pauseHoloTimer(true));
    holoCard.addEventListener('mouseleave', () => this._pauseHoloTimer(false));
    this._q('#aq-btnDismissHolo').addEventListener('click', () => this._dismissHoloModal());

    this._q('#aq-tabBtnStickers').addEventListener('click', () => this._switchAlbumTab('stickers'));
    this._q('#aq-tabBtnRanking').addEventListener('click', () => this._switchAlbumTab('ranking'));

    this._qa('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => this._setStickerFilter(btn.dataset.filter));
    });

    const inspectModal = this._q('#aq-stickerInspectModal');
    inspectModal.addEventListener('click', (e) => {
      if (e.target === inspectModal) this._closeStickerInspect();
    });
    this._q('#aq-btnCloseInspectX').addEventListener('click', () => this._closeStickerInspect());
    this._q('#aq-btnCloseInspect').addEventListener('click', () => this._closeStickerInspect());
  }

  _handleKeydown(e) {
    if (!this._active) return;

    // Never hijack typing inside text input
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (this._state.holoActive && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this._dismissHoloModal();
      return;
    }

    if (!this._state.running || this._state.locked) return;
    const keyMap = { '1': 'LR', '2': 'LLC', '3': 'LRec', '4': 'LRE', '5': 'LNRE' };
    if (keyMap[e.key]) {
      this._submitAnswer(keyMap[e.key]);
    }
  }

  /* ==================== AUDIO UI ==================== */

  _syncMusicButtonUI() {
    const icon = this._q('#aq-musicIcon');
    if (icon) {
      icon.textContent = this._audio.musicEnabled ? '🔊' : '🔇';
    }
    if (!this._audio.musicEnabled) {
      this._animateEqualizer(false, false);
    }
  }

  _animateEqualizer(isBeat, enabled) {
    ['#aq-eq1', '#aq-eq2', '#aq-eq3', '#aq-eq4'].forEach((sel) => {
      const el = this._q(sel);
      if (!el) return;
      if (!enabled) {
        el.style.height = '2px';
        return;
      }
      el.style.height = `${isBeat ? 9 + Math.random() * 5 : 3 + Math.random() * 6}px`;
    });
  }

  /* ==================== PLAYER PROFILES ==================== */

  _confirmPlayerName() {
    this._audio.playClick();
    const input = this._q('#aq-playerNameInput');
    const name = input.value.trim();
    if (!name) return;
    this._store.getOrCreatePlayer(name);
    this._refreshPlayerUI();
  }

  _switchPlayerProfile(name) {
    this._audio.playClick();
    this._store.getOrCreatePlayer(name);
    const input = this._q('#aq-playerNameInput');
    if (input) input.value = name;
    this._refreshPlayerUI();
    if (!this._q('#aq-screenAlbum').classList.contains('aq-hidden')) {
      this._renderAlbumGrid();
      this._renderRankingTable();
    }
  }

  _refreshPlayerUI() {
    const player = this._store.getActivePlayer();
    const db = this._store.loadDB();

    const headerName = this._q('#aq-headerPlayerName');
    const headerCount = this._q('#aq-headerStickerCount');
    const tabProg = this._q('#aq-albumTabProgress');
    if (headerName) headerName.textContent = player.name;
    if (headerCount) headerCount.textContent = `🎫 ${player.stickers.length}/50`;
    if (tabProg) tabProg.textContent = `${player.stickers.length}/50`;

    const input = this._q('#aq-playerNameInput');
    if (input && document.activeElement !== input) {
      input.value = player.name;
    }

    const pillsContainer = this._q('#aq-savedPlayersPills');
    if (pillsContainer) {
      pillsContainer.innerHTML = '';
      Object.values(db).forEach((p) => {
        const isActive = p.name.toLowerCase() === player.name.toLowerCase();
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `aq-profile-pill font-mono-tech ${isActive ? 'is-active' : ''}`;
        pill.textContent = `${p.name} (${p.stickers.length}/50)`;
        pill.addEventListener('click', () => this._switchPlayerProfile(p.name));
        pillsContainer.appendChild(pill);
      });
    }

    this._eventBus.emit('automaquizz:profileUpdated', { player });
  }

  /* ==================== PROF. ÁLVARO DIALOGUES & EXPRESSIONS ==================== */

  _switchMobileBriefingTab(tab) {
    this._audio.playClick();
    this._mobileBriefingTab = tab;
    this._q('#aq-briefTabHierarchy')?.classList.toggle('is-active', tab === 'hierarchy');
    this._q('#aq-briefTabAlvaro')?.classList.toggle('is-active', tab === 'alvaro');
    this._q('#aq-panelHierarchy')?.classList.toggle('is-mobile-active', tab === 'hierarchy');
    this._q('#aq-panelAlvaro')?.classList.toggle('is-mobile-active', tab === 'alvaro');
  }

  _askProfessor(topic) {
    this._audio.playClick();
    const text = PROFESSOR_ANSWERS[topic] || '';
    const el = this._q('#aq-npcDialogueText');
    const wrapper = this._q('#aq-npcAvatarWrapper');
    window.clearInterval(this._typingInterval);
    wrapper.classList.add('npc-talking');
    el.textContent = '';
    let idx = 0;
    this._typingInterval = window.setInterval(() => {
      el.textContent += text.charAt(idx);
      idx++;
      if (idx >= text.length) {
        window.clearInterval(this._typingInterval);
        this._typingInterval = null;
        wrapper.classList.remove('npc-talking');
      }
    }, 14);
  }

  _setAlvaroMood(mood = 'idle', customPhrase = null, autoResetMs = 0) {
    window.clearTimeout(this._alvaroMoodTimeout);

    const phrases = {
      idle: '"Analise a memória do reconhecedor antes de marcar!"',
      happy: '"Excelente raciocínio! Mais um elo soldado na corrente!"',
      sad: '"Quase! Fique atento à hierarquia e ao comportamento de parada."',
    };

    const phraseEl = this._q('#aq-alvaroMonitorReactionText');
    if (phraseEl) {
      phraseEl.textContent = customPhrase || phrases[mood] || phrases.idle;
    }

    ['#aq-alvaroStatusPill', '#aq-alvaroStatusPillMobile'].forEach((sel) => {
      const pill = this._q(sel);
      if (!pill) return;
      pill.classList.remove('aq-status-pill--idle', 'aq-status-pill--happy', 'aq-status-pill--sad');
      if (mood === 'happy') {
        pill.textContent = '★ FELIZ!';
        pill.classList.add('aq-status-pill--happy');
      } else if (mood === 'sad') {
        pill.textContent = '✘ DECEPCIONADO';
        pill.classList.add('aq-status-pill--sad');
      } else {
        pill.textContent = 'OBSERVANDO';
        pill.classList.add('aq-status-pill--idle');
      }
    });

    ['#aq-npcAvatarWrapper', '#aq-gameAlvaroAvatarBox', '#aq-holoModalAlvaro'].forEach((sel) => {
      const box = this._q(sel);
      if (!box) return;
      box.classList.remove('alvaro-happy', 'alvaro-sad');
      if (mood === 'happy') box.classList.add('alvaro-happy');
      if (mood === 'sad') box.classList.add('alvaro-sad');

      const svg = box.querySelector('svg');
      if (!svg) return;

      const toggleGroup = (cls, show) => {
        const g = svg.querySelector(cls);
        if (g) g.style.display = show ? 'inline' : 'none';
      };

      toggleGroup('.expr-brows-idle', mood === 'idle');
      toggleGroup('.expr-eyes-idle', mood === 'idle');
      toggleGroup('.expr-mouth-idle', mood === 'idle');

      toggleGroup('.expr-brows-happy', mood === 'happy');
      toggleGroup('.expr-eyes-happy', mood === 'happy');
      toggleGroup('.expr-mouth-happy', mood === 'happy');
      toggleGroup('.expr-sparkles-happy', mood === 'happy');

      toggleGroup('.expr-brows-sad', mood === 'sad');
      toggleGroup('.expr-eyes-sad', mood === 'sad');
      toggleGroup('.expr-mouth-sad', mood === 'sad');
    });

    if (autoResetMs > 0 && mood !== 'idle') {
      this._alvaroMoodTimeout = window.setTimeout(() => {
        this._setAlvaroMood('idle');
      }, autoResetMs);
    }
  }

  /* ==================== CHAIN CONDUIT ==================== */

  _getChainColor(chain) {
    if (chain >= 10) return '#c084fc';
    if (chain >= 7) return '#ff2a85';
    if (chain >= 4) return '#fcee09';
    if (chain >= 2) return '#00ff88';
    return '#00f5d4';
  }

  _getDropChancePercent(nextChain) {
    if (nextChain <= 1) return 0;
    if (nextChain === 2) return 24;
    if (nextChain === 3) return 38;
    if (nextChain === 4) return 52;
    if (nextChain === 5) return 68;
    if (nextChain === 6) return 82;
    return 95;
  }

  _renderChainConduit(chainCount, animateNewest = false) {
    const track = this._q('#aq-chainLinksTrack');
    const badge = this._q('#aq-chainConduitBadge');
    const conduit = this._q('#chainConduit');
    const chanceBadge = this._q('#aq-stickerDropChanceBadge');
    if (!track || !badge || !conduit) return;

    track.classList.remove('chain-shatter');
    const nextDropPct = this._getDropChancePercent(chainCount + 1);
    if (chanceBadge) {
      if (chainCount === 0) {
        chanceBadge.textContent = '🎲 Adesivos a partir de x2';
        chanceBadge.classList.remove('is-hot');
      } else {
        chanceBadge.textContent = `🎲 Próx. Drop (x${chainCount + 1}): ${nextDropPct}%`;
        chanceBadge.classList.add('is-hot');
      }
    }

    if (chainCount <= 0) {
      track.innerHTML = `
        <span class="font-mono-tech" style="font-size:11.5px;color:rgba(45,212,191,0.65);letter-spacing:0.06em;padding-left:4px;">
          AGUARDANDO PRIMEIRO ELO...
        </span>
      `;
      badge.textContent = '0 ELOS';
      badge.style.color = 'rgba(0, 245, 212, 0.75)';
      badge.style.borderColor = 'rgba(0, 245, 212, 0.35)';
      badge.style.boxShadow = 'none';
      conduit.style.borderColor = 'rgba(0, 245, 212, 0.4)';
      return;
    }

    const color = this._getChainColor(chainCount);
    const isMobile = window.innerWidth < 640;
    const maxVisibleLinks = isMobile ? 5 : 10;
    const startIdx = Math.max(1, chainCount - maxVisibleLinks + 1);
    track.innerHTML = '';

    if (startIdx > 1) {
      const overflowTag = document.createElement('span');
      overflowTag.className = 'font-mono-tech';
      overflowTag.style.cssText =
        'font-size:11px;font-weight:700;padding:2px 6px;margin-right:6px;border-radius:4px;background:#0f172a;border:1px solid #475569;color:#cbd5e1;flex-shrink:0;';
      overflowTag.textContent = `+${startIdx - 1}`;
      track.appendChild(overflowTag);
    }

    for (let i = startIdx; i <= chainCount; i++) {
      const linkColor = this._getChainColor(i);
      const isNewest = animateNewest && i === chainCount;
      const wrapper = document.createElement('div');
      wrapper.className = `aq-chain-link-wrap ${i > 1 ? 'aq-chain-link-wrap--overlap' : ''}`;
      if (isNewest) {
        wrapper.classList.add('chain-link-new');
        wrapper.style.setProperty('--link-glow', linkColor);
      }
      wrapper.innerHTML = renderChainLinkSVG(i, linkColor);

      if (isNewest) {
        const spark = document.createElement('div');
        spark.className = 'aq-weld-spark weld-spark-ring';
        spark.style.border = `2px solid ${linkColor}`;
        spark.style.boxShadow = `0 0 14px ${linkColor}, inset 0 0 8px #ffffff`;
        wrapper.appendChild(spark);
      }
      track.appendChild(wrapper);
    }

    badge.textContent = `${chainCount} ${chainCount === 1 ? 'ELO' : 'ELOS'}`;
    badge.style.color = color;
    badge.style.borderColor = color;
    badge.style.boxShadow = `0 0 14px ${color}55`;
    conduit.style.borderColor = `${color}88`;
  }

  _shatterChainConduit() {
    const track = this._q('#aq-chainLinksTrack');
    window.clearTimeout(this._shatterTimeout);
    if (track) {
      track.classList.add('chain-shatter');
      this._shatterTimeout = window.setTimeout(() => {
        if (this._active) this._renderChainConduit(0, false);
      }, 380);
    } else {
      this._renderChainConduit(0, false);
    }
  }

  /* ==================== DIFFICULTY & GAME FLOW ==================== */

  _selectDifficulty(diff, playSound = true) {
    if (!DIFFICULTIES[diff]) return;
    if (playSound) this._audio.playClick();
    this._state.difficulty = diff;

    Object.keys(DIFFICULTIES).forEach((d) => {
      this._q(`#aq-diff-${d}`)?.classList.toggle('is-selected', d === diff);
    });

    const badge = this._q('#aq-headerDiffBadge');
    if (badge) badge.textContent = DIFFICULTIES[diff].label;
  }

  _shuffleDeck() {
    const copy = [...QUESTION_BANK];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (this._state.currentQuestion && copy[0].q === this._state.currentQuestion.q) {
      copy.push(copy.shift());
    }
    this._state.deck = copy;
  }

  _resetAnswerButtons() {
    this._qa('.opt-btn').forEach((btn) => {
      btn.disabled = false;
      btn.removeAttribute('disabled');
      btn.classList.remove('wrong', 'correct', 'dimmed');
      btn.blur();
    });
  }

  _toggleQuestionHint(forceState) {
    const cfg = DIFFICULTIES[this._state.difficulty];
    if (!cfg || !cfg.allowHintBtn) return;
    const drawer = this._q('#aq-questionHintDrawer');
    if (!drawer || !this._state.currentQuestion) return;
    const shouldShow =
      typeof forceState === 'boolean' ? forceState : drawer.classList.contains('aq-hidden');
    if (shouldShow) {
      this._audio.playClick();
      this._q('#aq-questionHintText').textContent = this._state.currentQuestion.hintNoSpoiler;
      drawer.classList.remove('aq-hidden');
      this._setAlvaroMood('idle', '"Leia a dica com atenção: foque na memória do reconhecedor!"');
    } else {
      drawer.classList.add('aq-hidden');
    }
  }

  _startGame() {
    this._audio.playClick();
    this._audio.playTrack('quizz');
    this._clearAllTimers();

    const inputVal = this._q('#aq-playerNameInput').value.trim();
    if (inputVal) this._store.getOrCreatePlayer(inputVal);
    this._store.updateActivePlayer((p) => {
      p.gamesPlayed = (p.gamesPlayed || 0) + 1;
    });
    this._refreshPlayerUI();

    const cfg = DIFFICULTIES[this._state.difficulty];
    this._state = {
      ...this._state,
      score: 0,
      chain: 0,
      maxChain: 0,
      consecutiveErrors: 0,
      attemptsLeft: cfg.maxAttempts,
      totalAnswered: 0,
      totalCorrect: 0,
      sessionStickersEarned: 0,
      questionMaxTime: cfg.timeSec,
      questionTimeLeft: cfg.timeSec || 0,
      locked: false,
      running: true,
    };

    this._shuffleDeck();
    this._resetAnswerButtons();
    this._renderChainConduit(0, false);

    this._q('#aq-screenTutorial').classList.add('aq-hidden');
    this._q('#aq-screenAlbum').classList.add('aq-hidden');
    this._q('#aq-gameOverOverlay').classList.add('aq-hidden');
    this._q('#aq-holoExplanationModal').classList.add('aq-hidden');
    this._q('#aq-screenGame').classList.remove('aq-hidden');
    this._q('#aq-btnBackMenu').classList.remove('aq-hidden');

    const diffBadge = this._q('#aq-headerDiffBadge');
    if (diffBadge) diffBadge.textContent = cfg.label;

    const hintBtn = this._q('#aq-btnQuestionHint');
    const hintIcon = this._q('#aq-btnHintIcon');
    const hintLabel = this._q('#aq-btnHintLabel');
    if (cfg.allowHintBtn) {
      hintBtn.disabled = false;
      hintBtn.classList.remove('is-locked');
      hintIcon.textContent = '[?]';
      hintIcon.style.color = '#fde047';
      hintLabel.textContent = 'DICA DO SOR';
      hintLabel.style.color = '#ffffff';
    } else {
      hintBtn.disabled = true;
      hintBtn.classList.add('is-locked');
      hintIcon.textContent = '🔒';
      hintIcon.style.color = '#64748b';
      hintLabel.textContent = 'SEM DICAS NESTE MODO';
      hintLabel.style.color = '#64748b';
    }

    this._setAlvaroMood('idle');
    this._q('#aq-hudCoefBadge').textContent = cfg.coefLabel;
    this._updateHUD();
    this._nextQuestion();
  }

  _backToTutorial(playSound = true) {
    if (playSound) this._audio.playClick();
    this._state.running = false;
    this._state.locked = true;
    this._clearAllTimers();
    this._resetAnswerButtons();

    this._q('#aq-holoExplanationModal')?.classList.add('aq-hidden');
    this._q('#aq-gameOverOverlay')?.classList.add('aq-hidden');
    this._q('#aq-screenGame')?.classList.add('aq-hidden');
    this._q('#aq-screenAlbum')?.classList.add('aq-hidden');
    this._q('#aq-screenTutorial')?.classList.remove('aq-hidden');
    this._q('#aq-btnBackMenu')?.classList.add('aq-hidden');

    this._setAlvaroMood('idle');
    this._refreshPlayerUI();
    if (this._active && this._audio.musicEnabled) {
      this._audio.playTrack('menu');
    }
  }

  _updateHUD() {
    const cfg = DIFFICULTIES[this._state.difficulty];
    this._q('#aq-hudScore').textContent = this._state.score.toLocaleString('pt-BR');
    const chainEl = this._q('#aq-hudChain');
    chainEl.textContent = `x${this._state.chain}`;
    chainEl.style.color =
      this._state.chain > 0 ? this._getChainColor(this._state.chain) : '#fcee09';

    const rankEl = this._q('#aq-hudChainRank');
    if (this._state.chain >= 10) rankEl.textContent = 'OVERDRIVE';
    else if (this._state.chain >= 7) rankEl.textContent = 'SURGE';
    else if (this._state.chain >= 4) rankEl.textContent = 'HIGH VOLTAGE';
    else if (this._state.chain >= 1) rankEl.textContent = 'LINKED';
    else rankEl.textContent = 'STANDBY';

    this._q('#aq-hudErrorsText').textContent =
      `${this._state.consecutiveErrors}/${cfg.maxErrors}`;
    const nodesContainer = this._q('#aq-hudErrorNodes');
    nodesContainer.innerHTML = '';

    if (cfg.maxErrors <= 15) {
      for (let i = 0; i < cfg.maxErrors; i++) {
        const node = document.createElement('span');
        node.className = `aq-err-node ${i < this._state.consecutiveErrors ? 'is-damaged' : ''}`;
        nodesContainer.appendChild(node);
      }
    } else {
      const remainingPct = Math.max(
        0,
        ((cfg.maxErrors - this._state.consecutiveErrors) / cfg.maxErrors) * 100
      );
      const wrap = document.createElement('div');
      wrap.className = 'aq-err-bar';
      const fill = document.createElement('div');
      fill.className = 'aq-err-bar__fill';
      fill.style.width = `${remainingPct}%`;
      wrap.appendChild(fill);
      nodesContainer.appendChild(wrap);
    }

    const attemptsContainer = this._q('#aq-questionAttemptsOrbs');
    attemptsContainer.innerHTML = '';
    for (let i = 0; i < cfg.maxAttempts; i++) {
      const orb = document.createElement('span');
      orb.className = `aq-attempt-orb ${i < this._state.attemptsLeft ? 'is-active' : ''}`;
      attemptsContainer.appendChild(orb);
    }
  }

  _nextQuestion() {
    if (!this._state.running || !this._active) return;
    if (this._state.deck.length === 0) this._shuffleDeck();

    const cfg = DIFFICULTIES[this._state.difficulty];
    this._state.currentQuestion = this._state.deck.pop();
    this._state.locked = false;
    this._state.attemptsLeft = cfg.maxAttempts;
    this._state.questionMaxTime = cfg.timeSec;
    this._state.questionTimeLeft = cfg.timeSec || 0;
    this._state.lastFrameTime = performance.now();
    this._state.lastSecondBeep = -1;

    this._resetAnswerButtons();
    this._q('#aq-questionHintDrawer').classList.add('aq-hidden');
    this._q('#aq-partialAttemptFeedback').classList.add('aq-hidden');

    this._q('#aq-questionCounter').textContent =
      `QUERY #${String(this._state.totalAnswered + 1).padStart(2, '0')} // ${cfg.label} (${cfg.coefLabel})`;
    this._q('#aq-questionText').textContent = this._state.currentQuestion.q;
    this._setAlvaroMood('idle');
    this._updateHUD();

    cancelAnimationFrame(this._state.timerRaf);
    const bar = this._q('#aq-timerBar');
    const txt = this._q('#aq-timerText');

    if (cfg.timeSec === null) {
      bar.style.width = '100%';
      txt.textContent = '∞ SEM LIMITE';
      txt.style.color = '#6ee7b7';
    } else {
      bar.style.width = '100%';
      txt.textContent = `${cfg.timeSec.toFixed(1)}s`;
      txt.style.color = '#fde047';
      this._state.timerRaf = requestAnimationFrame((now) => this._updateTimer(now));
    }
  }

  _updateTimer(now) {
    if (!this._active || !this._state.running || this._state.locked || this._state.questionMaxTime === null) {
      return;
    }

    const dt = (now - this._state.lastFrameTime) / 1000;
    this._state.lastFrameTime = now;
    this._state.questionTimeLeft = Math.max(0, this._state.questionTimeLeft - dt);

    const pct = (this._state.questionTimeLeft / this._state.questionMaxTime) * 100;
    this._q('#aq-timerBar').style.width = `${pct}%`;
    const txt = this._q('#aq-timerText');
    txt.textContent = `${this._state.questionTimeLeft.toFixed(1)}s`;

    if (this._state.questionTimeLeft <= 3.0 && this._state.questionTimeLeft > 0) {
      txt.style.color = '#f87171';
      const secCeil = Math.ceil(this._state.questionTimeLeft);
      if (secCeil !== this._state.lastSecondBeep) {
        this._state.lastSecondBeep = secCeil;
        this._audio.playTickAlert();
      }
    } else {
      txt.style.color = '#fde047';
    }

    if (this._state.questionTimeLeft <= 0) {
      this._handleTimeout();
      return;
    }

    this._state.timerRaf = requestAnimationFrame((t) => this._updateTimer(t));
  }

  _triggerFlash(colorRgba) {
    const flash = this._q('#aq-screenFlash');
    if (!flash) return;
    window.clearTimeout(this._flashTimeout);
    flash.style.backgroundColor = colorRgba;
    flash.style.opacity = '1';
    this._flashTimeout = window.setTimeout(() => {
      flash.style.opacity = '0';
    }, 160);
  }

  _shakeGameScreen() {
    const gameSec = this._q('#aq-screenGame');
    if (!gameSec) return;
    gameSec.classList.remove('shake-effect');
    void gameSec.offsetWidth;
    gameSec.classList.add('shake-effect');
  }

  _spawnFloatingPoints(text, color) {
    const container = this._q('#aq-floatingScoreContainer');
    if (!container) return;
    const badge = document.createElement('div');
    badge.className = 'floating-pts font-orbitron';
    badge.style.color = color;
    badge.style.textShadow = `0 0 18px ${color}, 0 0 4px #000`;
    badge.textContent = text;
    container.appendChild(badge);
    window.setTimeout(() => badge.remove(), 1100);
  }

  /* ==================== STICKER DROP RULE (CHAIN >= 2) ==================== */

  _rollStickerDrop(chainLevel) {
    if (chainLevel < 2) return null;

    const player = this._store.getActivePlayer();
    const unowned = STICKER_COLLECTION.filter((s) => !player.stickers.includes(s.id));
    if (unowned.length === 0) return null;

    const chancePct = this._getDropChancePercent(chainLevel);
    if (Math.random() * 100 > chancePct) return null;

    const weightedPool = [];
    unowned.forEach((s) => {
      let weight = 10;
      if (s.rarity === 'Comum') weight = chainLevel <= 3 ? 16 : 8;
      if (s.rarity === 'Raro') weight = chainLevel >= 2 ? 12 : 4;
      if (s.rarity === 'Épico') weight = chainLevel >= 4 ? 10 : 2;
      if (s.rarity === 'Lendário') weight = chainLevel >= 6 ? 9 : 1;
      for (let i = 0; i < weight; i++) weightedPool.push(s);
    });

    const chosen = weightedPool[Math.floor(Math.random() * weightedPool.length)];
    this._store.updateActivePlayer((p) => {
      if (!p.stickers.includes(chosen.id)) {
        p.stickers.push(chosen.id);
      }
    });
    this._refreshPlayerUI();
    this._state.sessionStickersEarned++;
    return chosen;
  }

  /* ==================== HOLOGRAPHIC DIDACTIC MODAL ==================== */

  _showHoloExplanationModal({ isCorrect, pointsText, whyText, ansCode, droppedSticker, durationMs, onComplete }) {
    cancelAnimationFrame(this._state.holoRaf);

    const modal = this._q('#aq-holoExplanationModal');
    const card = this._q('#aq-holoModalCard');
    const badge = this._q('#aq-holoModalStatusBadge');
    const classTitle = this._q('#aq-holoModalClassTitle');
    const ptsTag = this._q('#aq-holoModalPointsTag');
    const whyEl = this._q('#aq-holoModalWhyText');
    const dropBox = this._q('#aq-holoStickerDropBox');

    if (isCorrect) {
      card.classList.remove('is-wrong');
      badge.style.cssText =
        'font-weight:900;font-size:11.5px;padding:3px 8px;border-radius:5px;display:inline-block;background:rgba(16,185,129,0.25);color:#6ee7b7;border:1px solid rgba(52,211,153,0.6);';
      badge.textContent = '✔ RESPOSTA CORRETA // CONCEITO VALIDADO';
      ptsTag.style.color = '#fde047';
      ptsTag.textContent = pointsText;
    } else {
      card.classList.add('is-wrong');
      badge.style.cssText =
        'font-weight:900;font-size:11.5px;padding:3px 8px;border-radius:5px;display:inline-block;background:rgba(239,68,68,0.25);color:#fca5a5;border:1px solid rgba(239,68,68,0.6);';
      badge.textContent = '✘ REVISÃO DO PROF. ÁLVARO // POR QUE ESTA É A CLASSE?';
      ptsTag.style.color = '#f87171';
      ptsTag.textContent = 'CHAIN ZERADA';
    }

    classTitle.textContent = `Menor Classe Aplicável: ${CLASS_FULL_NAMES[ansCode] || ansCode}`;
    whyEl.textContent = whyText;

    if (droppedSticker) {
      this._q('#aq-holoStickerArt').innerHTML = renderStickerSVG(droppedSticker, 74);
      this._q('#aq-holoStickerRarity').textContent = droppedSticker.rarity.toUpperCase();
      this._q('#aq-holoStickerName').textContent = `#${String(droppedSticker.id).padStart(2, '0')} — ${droppedSticker.name}`;
      this._q('#aq-holoStickerDesc').textContent = droppedSticker.desc;
      dropBox.classList.remove('aq-hidden');
      this._audio.playStickerFanfare();
    } else {
      dropBox.classList.add('aq-hidden');
    }

    this._state.holoActive = true;
    this._state.holoPaused = false;
    this._state.holoTotalMs = durationMs;
    this._state.holoRemainingMs = durationMs;
    this._state.holoLastTime = performance.now();
    this._state.holoOnComplete = onComplete;

    this._q('#aq-holoProgressBar').style.width = '100%';
    this._q('#aq-holoTimerSec').textContent = `${(durationMs / 1000).toFixed(1)}s`;
    this._q('#aq-holoTimerHint').textContent = 'Avançando automaticamente (passe o mouse para pausar)';
    modal.classList.remove('aq-hidden');

    const tickHolo = (now) => {
      if (!this._active || !this._state.holoActive) return;
      const dt = now - this._state.holoLastTime;
      this._state.holoLastTime = now;

      if (!this._state.holoPaused) {
        this._state.holoRemainingMs = Math.max(0, this._state.holoRemainingMs - dt);
        const pct = (this._state.holoRemainingMs / this._state.holoTotalMs) * 100;
        this._q('#aq-holoProgressBar').style.width = `${pct}%`;
        this._q('#aq-holoTimerSec').textContent = `${(this._state.holoRemainingMs / 1000).toFixed(1)}s`;
      }

      if (this._state.holoRemainingMs <= 0) {
        this._dismissHoloModal();
        return;
      }
      this._state.holoRaf = requestAnimationFrame(tickHolo);
    };

    this._state.holoRaf = requestAnimationFrame(tickHolo);
  }

  _pauseHoloTimer(paused) {
    this._state.holoPaused = paused;
    const hint = this._q('#aq-holoTimerHint');
    if (hint) {
      hint.textContent = paused
        ? '⏸ Pausado para leitura (clique em CONTINUAR quando quiser)'
        : 'Avançando automaticamente (passe o mouse para pausar)';
    }
  }

  _dismissHoloModal() {
    if (!this._state.holoActive) return;
    this._state.holoActive = false;
    cancelAnimationFrame(this._state.holoRaf);
    this._state.holoRaf = null;
    this._q('#aq-holoExplanationModal').classList.add('aq-hidden');
    const cb = this._state.holoOnComplete;
    this._state.holoOnComplete = null;
    if (typeof cb === 'function') cb();
  }

  /* ==================== ANSWER SUBMISSION & GAME OVER ==================== */

  _submitAnswer(chosenAns) {
    if (!this._active || !this._state.running || this._state.locked) return;
    const btn = this._q(`.opt-btn[data-ans="${chosenAns}"]`);
    if (!btn || btn.disabled) return;

    btn.blur();
    const correctAns = this._state.currentQuestion.ans;

    if (chosenAns === correctAns) {
      this._state.locked = true;
      cancelAnimationFrame(this._state.timerRaf);
      this._state.totalAnswered++;

      this._qa('.opt-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.ans === correctAns) b.classList.add('correct');
        else b.classList.add('dimmed');
      });

      this._handleCorrectAnswer();
    } else {
      this._handleWrongAttempt(chosenAns, btn);
    }
  }

  _handleCorrectAnswer() {
    const cfg = DIFFICULTIES[this._state.difficulty];
    this._state.totalCorrect++;
    this._state.consecutiveErrors = 0;
    this._state.chain++;
    if (this._state.chain > this._state.maxChain) this._state.maxChain = this._state.chain;

    const speedRatio = cfg.timeSec ? this._state.questionTimeLeft / cfg.timeSec : 0.25;
    const speedBonus = Math.round(speedRatio * 60);
    const rawPoints = (100 + speedBonus) * this._state.chain;
    const earnedPoints = Math.max(10, Math.round(rawPoints * cfg.coef));
    this._state.score += earnedPoints;

    this._store.updateActivePlayer((p) => {
      p.totalScore = (p.totalScore || 0) + earnedPoints;
      if (this._state.score > (p.bestScore || 0)) p.bestScore = this._state.score;
      if (this._state.chain > (p.bestChain || 0)) p.bestChain = this._state.chain;
    });
    this._refreshPlayerUI();

    this._audio.playChainConnectSound(this._state.chain);
    this._renderChainConduit(this._state.chain, true);
    this._triggerFlash('rgba(0, 245, 212, 0.16)');

    const chainColor = this._getChainColor(this._state.chain);
    const chainHint = this._state.chain === 1 ? ' (x1 — atinja x2 p/ adesivos!)' : '';
    this._spawnFloatingPoints(`+${earnedPoints} PTS (CHAIN x${this._state.chain}!)${chainHint}`, chainColor);

    const droppedSticker = this._rollStickerDrop(this._state.chain);
    const happyQuote = droppedSticker
      ? `"Incrível! Toma esse adesivo exclusivo: ${droppedSticker.name}!"`
      : this._state.chain === 1
      ? '"Boa! Acerte a próxima para abrir Chain x2 e farmar adesivos!"'
      : `"Show! Chain x${this._state.chain} conectada com sucesso!"`;

    this._updateHUD();
    this._showHoloExplanationModal({
      isCorrect: true,
      pointsText: `+${earnedPoints} PTS`,
      whyText: this._state.currentQuestion.whyCorrect,
      ansCode: this._state.currentQuestion.ans,
      droppedSticker,
      durationMs: droppedSticker ? 3800 : 2700,
      onComplete: () => {
        if (this._state.running && this._active) this._nextQuestion();
      },
    });
    this._setAlvaroMood('happy', happyQuote);
  }

  _handleWrongAttempt(chosenAns, btnEl) {
    const cfg = DIFFICULTIES[this._state.difficulty];
    const hadChain = this._state.chain > 0;
    this._state.chain = 0;
    this._state.consecutiveErrors++;
    this._state.attemptsLeft = Math.max(0, this._state.attemptsLeft - 1);

    btnEl.disabled = true;
    btnEl.classList.add('wrong');

    this._audio.playChainBreak();
    if (hadChain) this._shatterChainConduit();
    else this._renderChainConduit(0, false);

    this._setAlvaroMood('sad', '"Poxa, não era essa classe... Revise o modelo reconhecedor!"', 3000);
    this._triggerFlash('rgba(255, 51, 85, 0.24)');
    this._shakeGameScreen();
    this._updateHUD();

    const reachedGameOver = this._state.consecutiveErrors >= cfg.maxErrors;
    const exhaustedAttempts = this._state.attemptsLeft <= 0;

    if (reachedGameOver || exhaustedAttempts) {
      this._state.locked = true;
      cancelAnimationFrame(this._state.timerRaf);
      if (!reachedGameOver) this._state.totalAnswered++;
      this._revealCorrectOnFail();

      this._showHoloExplanationModal({
        isCorrect: false,
        pointsText: 'ERRO',
        whyText: this._state.currentQuestion.whyCorrect,
        ansCode: this._state.currentQuestion.ans,
        droppedSticker: null,
        durationMs: 3000,
        onComplete: () => {
          if (!this._state.running || !this._active) return;
          if (reachedGameOver) this._triggerGameOver();
          else this._nextQuestion();
        },
      });
      this._setAlvaroMood('sad', '"Poxa, não era essa classe... Revise o modelo reconhecedor!"');
    } else {
      const partialBox = this._q('#aq-partialAttemptFeedback');
      partialBox.classList.remove('aq-hidden');
      partialBox.innerHTML = `
        <span style="font-weight:700;color:#fca5a5;">✘ Não é [${chosenAns}]!</span>
        <span>Restam <strong>${this._state.attemptsLeft}</strong> tentativa(s). Dica: ${this._state.currentQuestion.hintNoSpoiler}</span>
      `;
    }
  }

  _handleTimeout() {
    const cfg = DIFFICULTIES[this._state.difficulty];
    const hadChain = this._state.chain > 0;
    this._state.locked = true;
    this._state.totalAnswered++;
    this._state.chain = 0;
    this._state.consecutiveErrors++;
    this._state.attemptsLeft = 0;

    this._revealCorrectOnFail();
    this._audio.playChainBreak();
    if (hadChain) this._shatterChainConduit();
    else this._renderChainConduit(0, false);

    this._triggerFlash('rgba(255, 51, 85, 0.25)');
    this._shakeGameScreen();
    this._updateHUD();

    const reachedGameOver = this._state.consecutiveErrors >= cfg.maxErrors;
    this._showHoloExplanationModal({
      isCorrect: false,
      pointsText: 'TEMPO ESGOTADO',
      whyText: this._state.currentQuestion.whyCorrect,
      ansCode: this._state.currentQuestion.ans,
      droppedSticker: null,
      durationMs: 3000,
      onComplete: () => {
        if (!this._state.running || !this._active) return;
        if (reachedGameOver) this._triggerGameOver();
        else this._nextQuestion();
      },
    });
    this._setAlvaroMood('sad', '"O tempo acabou! Precisamos decidir mais rápido na prova!"');
  }

  _revealCorrectOnFail() {
    this._qa('.opt-btn').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.ans === this._state.currentQuestion.ans) {
        btn.classList.remove('wrong', 'dimmed');
        btn.classList.add('correct');
      } else if (!btn.classList.contains('wrong')) {
        btn.classList.add('dimmed');
      }
    });
  }

  _triggerGameOver() {
    this._state.running = false;
    this._clearAllTimers();
    this._audio.playGameOverSound();

    const player = this._store.getActivePlayer();
    const isNewRecord = this._state.score > 0 && this._state.score >= (player.bestScore || 0);

    this._q('#aq-finalScore').textContent = this._state.score.toLocaleString('pt-BR');
    this._q('#aq-finalMaxChain').textContent = `x${this._state.maxChain}`;
    this._q('#aq-finalStickersEarned').textContent = `+${this._state.sessionStickersEarned}`;
    this._q('#aq-finalHighScore').textContent = (player.bestScore || 0).toLocaleString('pt-BR');

    const badge = this._q('#aq-newRecordBadge');
    if (isNewRecord) {
      this._q('#aq-recordPlayerName').textContent = player.name.toUpperCase();
      badge.classList.remove('aq-hidden');
    } else {
      badge.classList.add('aq-hidden');
    }

    this._q('#aq-gameOverOverlay').classList.remove('aq-hidden');

    const DURATION_MS = 4000;
    const startTime = performance.now();
    const progressBar = this._q('#aq-gameOverProgressBar');
    const countdownTxt = this._q('#aq-gameOverCountdownText');

    const animateReturn = (now) => {
      if (!this._active) return;
      const elapsed = now - startTime;
      const remaining = Math.max(0, DURATION_MS - elapsed);
      progressBar.style.width = `${(remaining / DURATION_MS) * 100}%`;
      countdownTxt.textContent = `${(remaining / 1000).toFixed(1)}s`;

      if (remaining > 0) {
        this._state.gameOverRaf = requestAnimationFrame(animateReturn);
      } else {
        this._backToTutorial(false);
      }
    };

    this._state.gameOverRaf = requestAnimationFrame(animateReturn);
  }

  /* ==================== ALBUM & RANKING SCREEN ==================== */

  _openAlbumScreen() {
    this._audio.playClick();
    if (!this._q('#aq-screenGame').classList.contains('aq-hidden')) {
      this._previousScreenBeforeAlbum = 'screenGame';
    } else {
      this._previousScreenBeforeAlbum = 'screenTutorial';
    }

    this._pauseHoloTimer(true);
    this._q('#aq-screenTutorial').classList.add('aq-hidden');
    this._q('#aq-screenGame').classList.add('aq-hidden');
    this._q('#aq-screenAlbum').classList.remove('aq-hidden');

    this._refreshPlayerUI();
    this._renderAlbumGrid();
    this._renderRankingTable();
  }

  _closeAlbumScreen() {
    this._audio.playClick();
    this._q('#aq-screenAlbum').classList.add('aq-hidden');
    this._q(`#aq-${this._previousScreenBeforeAlbum}`).classList.remove('aq-hidden');
    this._pauseHoloTimer(false);
  }

  _switchAlbumTab(tab) {
    this._audio.playClick();
    const btnStickers = this._q('#aq-tabBtnStickers');
    const btnRanking = this._q('#aq-tabBtnRanking');
    const panelStickers = this._q('#aq-albumStickersPanel');
    const panelRanking = this._q('#aq-albumRankingPanel');
    const filtersBar = this._q('#aq-stickerFiltersBar');

    if (tab === 'stickers') {
      btnStickers.classList.add('is-active-yellow');
      btnRanking.classList.remove('is-active-teal');
      panelStickers.classList.remove('aq-hidden');
      filtersBar.classList.remove('aq-hidden');
      panelRanking.classList.add('aq-hidden');
      this._renderAlbumGrid();
    } else {
      btnRanking.classList.add('is-active-teal');
      btnStickers.classList.remove('is-active-yellow');
      panelRanking.classList.remove('aq-hidden');
      panelStickers.classList.add('aq-hidden');
      filtersBar.classList.add('aq-hidden');
      this._renderRankingTable();
    }
  }

  _setStickerFilter(flt) {
    this._audio.playClick();
    this._currentStickerFilter = flt;
    this._qa('[data-filter]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === flt);
    });
    this._renderAlbumGrid();
  }

  _renderAlbumGrid() {
    const player = this._store.getActivePlayer();
    const grid = this._q('#aq-stickersGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = STICKER_COLLECTION.filter((s) => {
      const owned = player.stickers.includes(s.id);
      if (this._currentStickerFilter === 'unlocked') return owned;
      if (this._currentStickerFilter === 'locked') return !owned;
      if (this._currentStickerFilter === 'Lendário') return s.rarity === 'Lendário';
      return true;
    });

    filtered.forEach((s) => {
      const owned = player.stickers.includes(s.id);
      const card = document.createElement('div');
      const rarityClass =
        s.rarity === 'Lendário'
          ? 'sticker-card--legend'
          : s.rarity === 'Épico'
          ? 'sticker-card--epic'
          : s.rarity === 'Raro'
          ? 'sticker-card--rare'
          : 'sticker-card--common';

      card.className = owned
        ? `sticker-card unlocked ${rarityClass}`
        : 'sticker-card sticker-locked';

      if (owned) {
        card.addEventListener('click', () => this._openStickerInspect(s));
        card.innerHTML = `
          <div style="width:100%;display:flex;justify-content:space-between;font-size:9.5px;" class="font-mono-tech">
            <span style="color:#94a3b8">#${String(s.id).padStart(2, '0')}</span>
            <span style="padding:1px 5px;border-radius:4px;background:rgba(255,255,255,0.1);color:#fef08a;font-weight:700;">${s.rarity}</span>
          </div>
          <div class="sticker-diecut" style="margin:4px 0;">${renderStickerSVG(s, 66)}</div>
          <div class="font-orbitron" style="font-weight:700;font-size:11px;color:#fff;line-height:1.2;">${s.name}</div>
        `;
      } else {
        card.innerHTML = `
          <div style="width:100%;display:flex;justify-content:space-between;font-size:9.5px;color:#475569;" class="font-mono-tech">
            <span>#${String(s.id).padStart(2, '0')}</span>
            <span>${s.rarity}</span>
          </div>
          <div style="margin:4px 0;opacity:0.4;">${renderStickerSVG(s, 66)}</div>
          <div class="font-mono-tech" style="font-size:10px;color:#64748b;">??? BLOQUEADO</div>
        `;
      }
      grid.appendChild(card);
    });
  }

  _openStickerInspect(sticker) {
    this._audio.playClick();
    this._q('#aq-inspectRarityBadge').textContent = `${sticker.rarity.toUpperCase()} // PROF. ÁLVARO`;
    this._q('#aq-inspectStickerArt').innerHTML = renderStickerSVG(sticker, 148);
    this._q('#aq-inspectStickerId').textContent = `ADESIVO #${String(sticker.id).padStart(2, '0')} DE 50`;
    this._q('#aq-inspectStickerTitle').textContent = sticker.name;
    this._q('#aq-inspectStickerDesc').textContent = sticker.desc;
    this._q('#aq-stickerInspectModal').classList.remove('aq-hidden');
  }

  _closeStickerInspect() {
    this._audio.playClick();
    this._q('#aq-stickerInspectModal').classList.add('aq-hidden');
  }

  _renderRankingTable() {
    const tbody = this._q('#aq-rankingTableBody');
    if (!tbody) return;
    const db = this._store.loadDB();
    const activePlayer = this._store.getActivePlayer();
    const sorted = Object.values(db).sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0));

    tbody.innerHTML = '';
    sorted.forEach((p, idx) => {
      const isCurrent = p.name.toLowerCase() === activePlayer.name.toLowerCase();
      const tr = document.createElement('tr');
      if (isCurrent) tr.className = 'aq-ranking-row--active';

      const safeName = p.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      tr.innerHTML = `
        <td class="font-orbitron" style="font-weight:700;color:#fde047;">#${idx + 1}</td>
        <td style="font-weight:700;">${safeName} ${isCurrent ? '<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:#2dd4bf;color:#020617;margin-left:4px;">ATIVO</span>' : ''}</td>
        <td class="font-orbitron" style="font-weight:700;color:#5eead4;">${(p.bestScore || 0).toLocaleString('pt-BR')}</td>
        <td style="color:#fde047;">x${p.bestChain || 0}</td>
        <td style="color:#f9a8d4;font-weight:700;">🎫 ${(p.stickers || []).length}/50</td>
        <td style="color:#94a3b8;">${p.gamesPlayed || 0}</td>
        <td style="text-align:right;">
          ${isCurrent ? '<span style="font-size:10px;color:#2dd4bf;">SELECIONADO</span>' : '<button type="button" data-use-profile class="aq-filter-btn" style="border-color:#2dd4bf;color:#99f6e4;">USAR</button>'}
        </td>
      `;

      const useBtn = tr.querySelector('[data-use-profile]');
      if (useBtn) {
        useBtn.addEventListener('click', () => this._switchPlayerProfile(p.name));
      }
      tbody.appendChild(tr);
    });
  }
}
