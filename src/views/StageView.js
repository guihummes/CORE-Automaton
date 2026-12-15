/**
 * StageView — Reactor Bay stage displaying:
 * - Formal language formula L = { ... } and batch goal badge
 * - Polymorphic Robotic Arm rendered via ToolBehavior strategy per state
 * - Particle bursts on tool activation
 * - 7-cell conveyor belt with animated rollers and ore sprites from AssetProvider
 * - Outcome overlay for batch/level completion or retry
 */
export class StageView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   * @param {import('../core/AssetProvider.js').AssetProvider} assetProvider
   * @param {import('../strategies/ToolBehavior.js').ToolBehaviorRegistry} toolRegistry
   */
  constructor(rootEl, eventBus, i18n, assetProvider, toolRegistry) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;
    this._assets = assetProvider;
    this._tools = toolRegistry;

    this._snapshot = null;
    this._overlay = null;
    this._isFiring = false;
    this._shiftDir = null;

    this._bindEvents();
  }

  _bindEvents() {
    this._eventBus.on('tm:loaded', (snapshot) => {
      this._snapshot = snapshot;
      this._overlay = null;
      this._shiftDir = null;
      this.render();
    });

    this._eventBus.on('tm:step', ({ transition, snapshot }) => {
      this._snapshot = snapshot;
      this._isFiring = true;
      this._shiftDir = transition.dir;
      this.render();
      this._spawnParticles(this._getCurrentTool().particleColor);

      window.setTimeout(() => {
        this._isFiring = false;
        this._shiftDir = null;
        const arm = this._root.querySelector('.arm-rig');
        arm?.classList.remove('is-firing');
      }, 280);
    });

    this._eventBus.on('tm:invalidStep', () => {
      const stage = this._root.querySelector('.stage');
      if (!stage) return;
      stage.classList.remove('is-error-shake');
      void stage.offsetWidth;
      stage.classList.add('is-error-shake');
      window.setTimeout(() => stage.classList.remove('is-error-shake'), 380);
    });

    this._eventBus.on('stage:showOverlay', (overlayConfig) => {
      this._overlay = overlayConfig;
      this.render();
    });

    this._eventBus.on('stage:hideOverlay', () => {
      this._overlay = null;
      this.render();
    });

    this._eventBus.on('i18n:changed', () => {
      if (this._snapshot) this.render();
    });
  }

  _getCurrentStateDef() {
    if (!this._snapshot) return null;
    return this._snapshot.level.states.find((s) => s.id === this._snapshot.state) || null;
  }

  _getCurrentTool() {
    const stateDef = this._getCurrentStateDef();
    return this._tools.get(stateDef?.tool || 'scanner');
  }

  _spawnParticles(color) {
    const layer = this._root.querySelector('.stage__particles');
    if (!layer) return;
    layer.innerHTML = '';

    const count = 10;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 16 + Math.random() * 24;
      const px = Math.round(Math.cos(angle) * dist);
      const py = Math.round(Math.sin(angle) * dist);
      const dot = document.createElement('span');
      dot.className = 'stage-particle';
      dot.style.background = color;
      dot.style.boxShadow = `0 0 8px ${color}`;
      dot.style.setProperty('--px', `${px}px`);
      dot.style.setProperty('--py', `${py}px`);
      layer.appendChild(dot);
    }
  }

  render() {
    if (!this._snapshot) return;
    const t = (k, p) => this._i18n.t(k, p);
    const snap = this._snapshot;
    const stateDef = this._getCurrentStateDef();
    const tool = this._getCurrentTool();
    const isAcceptBatch = snap.batch.expected === 'ACCEPT';

    const shiftClass =
      this._shiftDir === 'R' ? 'shift-right' : this._shiftDir === 'L' ? 'shift-left' : '';
    const rollClass =
      this._shiftDir === 'R'
        ? 'is-rolling-right'
        : this._shiftDir === 'L'
        ? 'is-rolling-left'
        : '';

    const stateColor = stateDef?.colorVar ? `var(${stateDef.colorVar})` : tool.color;

    this._root.innerHTML = `
      <div class="stage">
        <div class="stage__hud">
          <div class="stage__formula" title="${snap.level.formula}">${snap.level.formula}</div>
          <div class="stage__badges">
            <span class="stage__batch-badge ${isAcceptBatch ? 'stage__batch-badge--accept' : 'stage__batch-badge--reject'}">
              ${t('stage.batch', { cur: snap.batchIndex + 1, total: snap.batchCount })} · ${
                isAcceptBatch ? t('stage.expectAccept') : t('stage.expectReject')
              }
            </span>
            <span class="stage__step-badge">${t('stage.steps', { count: snap.stepCount })}</span>
          </div>
        </div>

        <div class="stage__arm-bay">
          <div class="stage__state-tag" style="border-color: ${stateColor}">
            <span class="stage__state-code" style="color: ${stateColor}">${stateDef?.label || snap.state}</span>
            <span class="stage__tool-name">${t(tool.labelKey)}</span>
          </div>

          <div class="arm-rig ${tool.animationClass} ${this._isFiring ? 'is-firing' : ''}">
            ${tool.renderToolSVG(this._isFiring)}
          </div>

          <div class="stage__read-tag">
            <span class="stage__read-label">${t('stage.reading')}</span>
            <span class="stage__read-sym">${snap.readSymbol}</span>
          </div>
        </div>

        <div class="stage__particles" aria-hidden="true"></div>

        <div class="conveyor ${rollClass}">
          <div class="conveyor__cells ${shiftClass}">
            ${snap.tapeWindow
              .map(
                (cell) => `
                  <div class="tape-cell ${cell.isHead ? 'tape-cell--head' : ''}" data-index="${cell.index}">
                    <span class="tape-cell__idx">${cell.index}</span>
                    <div class="tape-cell__sprite">${this._assets.renderOre(cell.symbol)}</div>
                    <span class="tape-cell__label">${cell.symbol}</span>
                  </div>
                `
              )
              .join('')}
          </div>
          <div class="conveyor__rollers" aria-hidden="true">
            ${Array.from({ length: 11 }, () => '<span class="conveyor__roller"></span>').join('')}
          </div>
        </div>

        ${this._renderOverlay()}
      </div>
    `;

    this._bindOverlayActions();
  }

  _renderOverlay() {
    if (!this._overlay) {
      return '<div class="stage__overlay is-hidden"></div>';
    }
    const { variant, title, desc, primaryLabel, primaryEvent, secondaryLabel, secondaryEvent } = this._overlay;
    const titleClass =
      variant === 'fail' ? 'stage__overlay-title--fail' : 'stage__overlay-title--success';

    return `
      <div class="stage__overlay">
        <div class="stage__overlay-title ${titleClass}">${title}</div>
        <div class="stage__overlay-desc">${desc}</div>
        <div class="stage__overlay-actions">
          ${
            primaryLabel
              ? `<button type="button" class="stage__overlay-btn" data-overlay-event="${primaryEvent}">${primaryLabel}</button>`
              : ''
          }
          ${
            secondaryLabel
              ? `<button type="button" class="stage__overlay-btn stage__overlay-btn--secondary" data-overlay-event="${secondaryEvent}">${secondaryLabel}</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  _bindOverlayActions() {
    this._root.querySelectorAll('[data-overlay-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const evt = btn.dataset.overlayEvent;
        this._eventBus.emit('audio:sfx', { id: 'click' });
        if (evt) this._eventBus.emit(evt);
      });
    });
  }
}
