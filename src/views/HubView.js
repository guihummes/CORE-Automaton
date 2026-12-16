/**
 * HubView — Initial AUTOMATA Hub screen displaying formal computation modules:
 * AFD, AFN, APD ([Em Breve]) and MT / AUTOMATA:Turing ([Ativo]) with level launcher.
 */
export class HubView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   * @param {Array<object>} turingLevels
   * @param {import('../modules/automaquizz/AutomaQuizzStore.js').AutomaQuizzStore} [quizStore]
   */
  constructor(rootEl, eventBus, i18n, turingLevels, quizStore = null) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;
    this._levels = turingLevels;
    this._quizStore = quizStore;
    /** @type {Set<string>} */
    this._completedLevels = new Set();

    this._eventBus.on('i18n:changed', () => this.render());
    this._eventBus.on('progress:updated', ({ completedLevels }) => {
      this._completedLevels = new Set(completedLevels);
      this.render();
    });
    this._eventBus.on('automaquizz:profileUpdated', () => {
      if (!this._root.classList.contains('is-hidden')) {
        this.render();
      }
    });
  }

  show() {
    this._root.classList.remove('is-hidden');
    this.render();
  }

  hide() {
    this._root.classList.add('is-hidden');
  }

  render() {
    const t = (k, p) => this._i18n.t(k, p);
    const doneCount = this._completedLevels.size;
    const totalCount = this._levels.length;
    const nextLevelIdx = Math.min(
      this._levels.findIndex((lvl) => !this._completedLevels.has(lvl.id)),
      totalCount - 1
    );
    const launchIndex = nextLevelIdx === -1 ? 0 : nextLevelIdx;

    const lockedModules = [
      { code: 'AFD', nameKey: 'hub.afd.name', descKey: 'hub.afd.desc' },
      { code: 'AFN', nameKey: 'hub.afn.name', descKey: 'hub.afn.desc' },
      { code: 'APD', nameKey: 'hub.apd.name', descKey: 'hub.apd.desc' },
    ];

    const quizPlayer = this._quizStore ? this._quizStore.getActivePlayer() : null;
    const quizPlayerName = (quizPlayer?.name || 'Visitante INF')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const quizStickerCount = quizPlayer?.stickers?.length || 0;

    this._root.innerHTML = `
      <div class="hub-hero">
        <div class="hub-hero__eyebrow">${t('hub.eyebrow')}</div>
        <h1 class="hub-hero__title">
          CORE:automaton
          <span class="hub-hero__badge">${t('hub.badge')}</span>
        </h1>
        <p class="hub-hero__desc">${t('hub.desc')}</p>
      </div>

      <div class="hub-section-label">${t('hub.modulesLabel')}</div>

      <div class="hub-grid">
        <!-- ACTIVE MODULE: AUTOMAQUIZZ -->
        <article class="module-card module-card--quiz" data-module="automaquizz">
          <div class="module-card__header">
            <div class="module-card__code">
              <span class="module-card__tag">QUIZ</span>
              <span class="module-card__name">${t('hub.quiz.name')}</span>
            </div>
            <span class="module-card__status module-card__status--live">
              ● ${t('hub.status.active')} · 🎫 ${quizStickerCount}/50
            </span>
          </div>
          <p class="module-card__desc">${t('hub.quiz.desc')}</p>
          <div class="quiz-card__meta">
            <span class="quiz-card__pill">👤 ${quizPlayerName}</span>
            <span class="quiz-card__pill quiz-card__pill--gold">${t('hub.quiz.modes')}</span>
          </div>
          <button
            type="button"
            class="hub-play-btn hub-play-btn--quiz"
            data-action="launch-automaquizz"
          >
            ${t('hub.quiz.play')}
          </button>
        </article>

        <!-- ACTIVE MODULE: TURING MACHINE -->
        <article class="module-card module-card--active" data-module="mt">
          <div class="module-card__header">
            <div class="module-card__code">
              <span class="module-card__tag">MT</span>
              <span class="module-card__name">AUTOMATA:Turing</span>
            </div>
            <span class="module-card__status module-card__status--live">
              ● ${t('hub.status.active')} · ${t('hub.mt.progress', { done: doneCount, total: totalCount })}
            </span>
          </div>
          <p class="module-card__desc">${t('hub.mt.desc')}</p>

          <div class="module-card__levels">
            ${this._levels
              .map((lvl, idx) => {
                const cleared = this._completedLevels.has(lvl.id);
                return `
                  <button
                    type="button"
                    class="level-chip ${cleared ? 'is-cleared' : ''}"
                    data-action="launch-level"
                    data-level-index="${idx}"
                  >
                    <span class="level-chip__top">
                      <span>${t('hub.levelChip', { num: lvl.number })}</span>
                      <span>${cleared ? t('hub.levelCleared') : '▶'}</span>
                    </span>
                    <span class="level-chip__formula">${lvl.shortFormula}</span>
                    <span class="level-chip__name">${t(lvl.titleKey)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <button
            type="button"
            class="hub-play-btn"
            data-action="launch-level"
            data-level-index="${launchIndex}"
          >
            ${doneCount > 0 ? t('hub.mt.continue') : t('hub.mt.play')}
          </button>
        </article>

        <!-- COMING SOON MODULES -->
        ${lockedModules
          .map(
            (mod) => `
            <article class="module-card module-card--locked" aria-disabled="true">
              <div class="module-card__header">
                <div class="module-card__code">
                  <span class="module-card__tag">${mod.code}</span>
                  <span class="module-card__name">${t(mod.nameKey)}</span>
                </div>
                <span class="module-card__status module-card__status--soon">${t('hub.status.soon')}</span>
              </div>
              <p class="module-card__desc">${t(mod.descKey)}</p>
            </article>
          `
          )
          .join('')}
      </div>

      <footer class="hub-footer">${t('hub.footer')}</footer>
    `;

    this._root.querySelector('[data-action="launch-automaquizz"]')?.addEventListener('click', () => {
      this._eventBus.emit('audio:sfx', { id: 'click' });
      this._eventBus.emit('hub:launchAutomaQuizz');
    });

    this._root.querySelectorAll('[data-action="launch-level"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const levelIndex = Number(btn.dataset.levelIndex || 0);
        this._eventBus.emit('audio:sfx', { id: 'click' });
        this._eventBus.emit('hub:launchTuring', { levelIndex });
      });
    });
  }
}
