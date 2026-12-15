/**
 * TopBarView — Compact header bar with HUB button, active title/level badge,
 * PT-BR/EN-US language switcher, BGM toggle, and SFX toggle.
 */
export class TopBarView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   */
  constructor(rootEl, eventBus, i18n) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;

    this._mode = 'hub';
    this._levelNumber = null;
    this._bgmEnabled = true;
    this._sfxEnabled = true;

    this._bindEvents();
    this.render();
  }

  _bindEvents() {
    this._eventBus.on('i18n:changed', () => this.render());
    this._eventBus.on('audio:stateChanged', ({ bgmEnabled, sfxEnabled }) => {
      this._bgmEnabled = bgmEnabled;
      this._sfxEnabled = sfxEnabled;
      this.render();
    });
    this._eventBus.on('nav:changed', ({ mode, levelNumber = null }) => {
      this._mode = mode;
      this._levelNumber = levelNumber;
      this.render();
    });
  }

  render() {
    const t = (k, p) => this._i18n.t(k, p);
    const inGame = this._mode === 'turing';

    this._root.innerHTML = `
      <div class="topbar">
        <div class="topbar__left">
          <button
            type="button"
            class="top-btn top-btn--hub ${inGame ? '' : 'is-hidden'}"
            data-action="go-hub"
            aria-label="${t('topbar.hub')}"
          >
            ◀ ${t('topbar.hub')}
          </button>

          <div class="topbar__brand">
            <span class="topbar__title">
              ${
                inGame
                  ? `AUTOMATA:<span class="topbar__title-accent">Turing</span>`
                  : `AUTOMATA`
              }
            </span>
            ${
              inGame && this._levelNumber
                ? `<span class="topbar__level-pill">${t('topbar.levelBadge', { num: this._levelNumber })}</span>`
                : ''
            }
          </div>
        </div>

        <div class="topbar__actions">
          <button
            type="button"
            class="top-btn"
            data-action="toggle-lang"
            title="PT-BR / EN-US"
          >
            ${t('topbar.langBtn')}
          </button>

          <button
            type="button"
            class="top-btn top-btn--icon ${this._bgmEnabled ? '' : 'is-off'}"
            data-action="toggle-bgm"
            title="${t('topbar.bgmTitle')}"
            aria-pressed="${this._bgmEnabled}"
          >
            ♪
          </button>

          <button
            type="button"
            class="top-btn top-btn--icon ${this._sfxEnabled ? '' : 'is-off'}"
            data-action="toggle-sfx"
            title="${t('topbar.sfxTitle')}"
            aria-pressed="${this._sfxEnabled}"
          >
            ${this._sfxEnabled ? '🔊' : '🔇'}
          </button>
        </div>
      </div>
    `;

    const hubBtn = this._root.querySelector('[data-action="go-hub"]');
    const langBtn = this._root.querySelector('[data-action="toggle-lang"]');
    const bgmBtn = this._root.querySelector('[data-action="toggle-bgm"]');
    const sfxBtn = this._root.querySelector('[data-action="toggle-sfx"]');

    hubBtn?.addEventListener('click', () => {
      this._eventBus.emit('audio:sfx', { id: 'click' });
      this._eventBus.emit('nav:goHub');
    });

    langBtn?.addEventListener('click', () => {
      this._eventBus.emit('audio:sfx', { id: 'click' });
      this._i18n.toggleLang();
    });

    bgmBtn?.addEventListener('click', () => {
      this._eventBus.emit('ui:toggleBgm');
    });

    sfxBtn?.addEventListener('click', () => {
      this._eventBus.emit('ui:toggleSfx');
    });
  }
}
