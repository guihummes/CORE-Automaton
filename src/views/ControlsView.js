/**
 * ControlsView — 2-row tactile industrial keypad with selection LEDs.
 *   Row 1: [1. ESCREVER (tape alphabet symbols)] + [2. DIR (◀ L | ▶ R)]
 *   Row 2: [3. PRÓXIMO ESTADO (level states)]    + [EXEC ▶] + [?]
 */
export class ControlsView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   */
  constructor(rootEl, eventBus, i18n) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;

    this._level = null;
    this._disabled = false;
    this._selection = { write: null, dir: null, nextState: null };
    this._errorFields = { write: false, dir: false, nextState: false };

    this._bindEvents();
  }

  _bindEvents() {
    this._eventBus.on('tm:loaded', (snapshot) => {
      this._level = snapshot.level;
      this._disabled = snapshot.halted;
      this._clearSelection();
      this.render();
    });

    this._eventBus.on('tm:step', ({ snapshot }) => {
      this._disabled = snapshot.halted;
      this._clearSelection();
      this.render();
    });

    this._eventBus.on('tm:halt', () => {
      this._disabled = true;
      this.render();
    });

    this._eventBus.on('controls:flashErrors', (errors) => {
      this._errorFields = { ...errors };
      this.render();
      window.setTimeout(() => {
        this._errorFields = { write: false, dir: false, nextState: false };
        this.render();
      }, 520);
    });

    this._eventBus.on('controls:setDisabled', ({ disabled }) => {
      this._disabled = disabled;
      this.render();
    });

    this._eventBus.on('i18n:changed', () => {
      if (this._level) this.render();
    });

    // Optional keyboard shortcuts when in game screen
    window.addEventListener('keydown', (e) => {
      if (!this._level || this._disabled) return;
      const gameScreen = document.getElementById('game-root');
      if (!gameScreen || gameScreen.classList.contains('is-hidden')) return;

      if (e.key === 'ArrowLeft') {
        this._select('dir', 'L');
      } else if (e.key === 'ArrowRight') {
        this._select('dir', 'R');
      } else if (e.key === 'Enter') {
        this._submit();
      }
    });
  }

  _clearSelection() {
    this._selection = { write: null, dir: null, nextState: null };
    this._errorFields = { write: false, dir: false, nextState: false };
  }

  _select(field, value) {
    if (this._disabled) return;
    this._selection[field] = value;
    this._errorFields[field] = false;
    this._eventBus.emit('audio:sfx', { id: 'click' });
    this._eventBus.emit('controls:selectionChanged', { ...this._selection });
    this.render();
  }

  _submit() {
    if (this._disabled) return;
    this._eventBus.emit('controls:execute', { ...this._selection });
  }

  _getSymbolAccent(sym) {
    if (sym === 'U' || sym === 'U*') return 'var(--ore-u)';
    if (sym === 'Th' || sym === 'Th*') return 'var(--ore-th)';
    if (sym === 'X' || sym === 'X*') return 'var(--ore-x)';
    return '#94a3b8';
  }

  render() {
    if (!this._level) return;
    const t = (k) => this._i18n.t(k);
    const isReady = Boolean(
      this._selection.write && this._selection.dir && this._selection.nextState
    );

    const writeKeys = this._level.tapeAlphabet
      .map((sym) => {
        const selected = this._selection.write === sym;
        const err = selected && this._errorFields.write;
        return `
          <button
            type="button"
            class="tactile-key ${selected ? 'is-selected' : ''} ${err ? 'is-error-flash' : ''}"
            style="--key-accent: ${this._getSymbolAccent(sym)}"
            data-field="write"
            data-value="${sym}"
            ${this._disabled ? 'disabled' : ''}
          >
            <span class="tactile-key__led" aria-hidden="true"></span>
            <span class="tactile-key__text">${sym}</span>
          </button>
        `;
      })
      .join('');

    const dirKeys = this._level.directions
      .map((dir) => {
        const selected = this._selection.dir === dir;
        const err = selected && this._errorFields.dir;
        const label = dir === 'L' ? t('controls.dirL') : t('controls.dirR');
        return `
          <button
            type="button"
            class="tactile-key tactile-key--dir ${selected ? 'is-selected' : ''} ${err ? 'is-error-flash' : ''}"
            style="--key-accent: var(--color-warning)"
            data-field="dir"
            data-value="${dir}"
            ${this._disabled ? 'disabled' : ''}
          >
            <span class="tactile-key__led" aria-hidden="true"></span>
            <span class="tactile-key__text">${label}</span>
          </button>
        `;
      })
      .join('');

    const stateKeys = this._level.states
      .map((st) => {
        const selected = this._selection.nextState === st.id;
        const err = selected && this._errorFields.nextState;
        return `
          <button
            type="button"
            class="tactile-key ${selected ? 'is-selected' : ''} ${err ? 'is-error-flash' : ''}"
            style="--key-accent: var(${st.colorVar})"
            data-field="nextState"
            data-value="${st.id}"
            ${this._disabled ? 'disabled' : ''}
          >
            <span class="tactile-key__led" aria-hidden="true"></span>
            <span class="tactile-key__text">${st.label}</span>
          </button>
        `;
      })
      .join('');

    this._root.innerHTML = `
      <div class="controls" aria-label="Turing Controls">
        <!-- ROW 1: Write Symbol + Direction -->
        <div class="controls__row">
          <div class="control-group control-group--grow">
            <div class="control-group__label">${t('controls.write')}</div>
            <div class="control-group__keys">${writeKeys}</div>
          </div>

          <div class="control-group control-group--shrink">
            <div class="control-group__label">${t('controls.dir')}</div>
            <div class="control-group__keys">${dirKeys}</div>
          </div>
        </div>

        <!-- ROW 2: Next State + EXEC + HINT -->
        <div class="controls__row">
          <div class="control-group control-group--grow">
            <div class="control-group__label">${t('controls.nextState')}</div>
            <div class="control-group__keys">${stateKeys}</div>
          </div>

          <div class="action-keys">
            <button
              type="button"
              class="exec-btn ${isReady ? 'is-ready' : ''}"
              data-action="exec"
              ${this._disabled ? 'disabled' : ''}
            >
              ${t('controls.exec')}
            </button>
            <button
              type="button"
              class="hint-btn"
              data-action="hint"
              title="${t('controls.hintTitle')}"
              ${this._disabled ? 'disabled' : ''}
            >
              ?
            </button>
          </div>
        </div>
      </div>
    `;

    this._root.querySelectorAll('.tactile-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._select(btn.dataset.field, btn.dataset.value);
      });
    });

    this._root.querySelector('[data-action="exec"]')?.addEventListener('click', () => {
      this._submit();
    });

    this._root.querySelector('[data-action="hint"]')?.addEventListener('click', () => {
      this._eventBus.emit('controls:requestHint');
    });
  }
}
