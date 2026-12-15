/**
 * AutomatonGraphView — Always-visible Printed Circuit Board (PCB) SVG state graph.
 * Renders orthogonal 90° copper traces, solder vias, IC-chip state nodes,
 * active pulsing state halo, highlighted outgoing/last/hinted traces, and [r,w,d] labels.
 */
export class AutomatonGraphView {
  /**
   * @param {HTMLElement} rootEl
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('../core/I18nService.js').I18nService} i18n
   */
  constructor(rootEl, eventBus, i18n) {
    this._root = rootEl;
    this._eventBus = eventBus;
    this._i18n = i18n;

    this._snapshot = null;
    this._hintEdgeId = null;

    this._bindEvents();
  }

  _bindEvents() {
    this._eventBus.on('tm:loaded', (snapshot) => {
      this._snapshot = snapshot;
      this._hintEdgeId = null;
      this.render();
    });

    this._eventBus.on('tm:step', ({ snapshot }) => {
      this._snapshot = snapshot;
      this._hintEdgeId = null;
      this.render();
    });

    this._eventBus.on('tm:halt', ({ snapshot }) => {
      this._snapshot = snapshot;
      this._hintEdgeId = null;
      this.render();
    });

    this._eventBus.on('graph:highlightHint', ({ from, read, to }) => {
      if (!this._snapshot) return;
      const edge = this._snapshot.level.graph.edges.find(
        (e) => e.from === from && e.to === to && e.reads.includes(read)
      );
      this._hintEdgeId = edge ? edge.id : null;
      this.render();
    });

    this._eventBus.on('i18n:changed', () => {
      if (this._snapshot) this.render();
    });
  }

  _pointsToPath(points) {
    return points
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`)
      .join(' ');
  }

  render() {
    if (!this._snapshot) return;
    const t = (k) => this._i18n.t(k);
    const { level, state: activeState, lastTransition } = this._snapshot;
    const { viewBox, edges } = level.graph;

    const edgesMarkup = edges
      .map((edge) => {
        const isLastFired =
          lastTransition &&
          edge.from === lastTransition.from &&
          edge.to === lastTransition.to &&
          edge.reads.includes(lastTransition.read);
        const isHint = this._hintEdgeId === edge.id;
        const isOutgoing = !isLastFired && !isHint && edge.from === activeState;

        const classes = ['pcb-trace'];
        if (edge.isReject) classes.push('pcb-trace--reject');
        if (isOutgoing) classes.push('pcb-trace--outgoing');
        if (isLastFired) classes.push('pcb-trace--active');
        if (isHint) classes.push('pcb-trace--hint');

        const marker = isHint
          ? 'url(#pcb-arrow-hint)'
          : isLastFired
          ? edge.isReject
            ? 'url(#pcb-arrow-rej)'
            : 'url(#pcb-arrow-active)'
          : edge.isReject
          ? 'url(#pcb-arrow-rej-dim)'
          : isOutgoing
          ? 'url(#pcb-arrow-out)'
          : 'url(#pcb-arrow-dim)';

        const d = this._pointsToPath(edge.points);

        // Solder vias at intermediate 90° bends
        const vias = edge.points
          .slice(1, -1)
          .map(([vx, vy]) => `<circle class="pcb-via" cx="${vx}" cy="${vy}" r="2.2" />`)
          .join('');

        // Label badge dimensions based on text length
        const [lx, ly] = edge.labelPos;
        const pillW = Math.max(38, edge.label.length * 5.2 + 8);
        const pillH = 13;

        const labelBgClass = isHint
          ? 'pcb-label-bg pcb-label-bg--hint'
          : isLastFired
          ? 'pcb-label-bg pcb-label-bg--active'
          : 'pcb-label-bg';
        const labelTxtClass = isHint
          ? 'pcb-label-text pcb-label-text--hint'
          : isLastFired
          ? 'pcb-label-text pcb-label-text--active'
          : 'pcb-label-text';

        return `
          <g class="pcb-edge" data-edge-id="${edge.id}">
            <path class="${classes.join(' ')}" d="${d}" marker-end="${marker}" />
            ${vias}
            <rect class="${labelBgClass}" x="${lx - pillW / 2}" y="${ly - pillH / 2}" width="${pillW}" height="${pillH}" />
            <text class="${labelTxtClass}" x="${lx}" y="${ly + 0.5}">${edge.label}</text>
          </g>
        `;
      })
      .join('');

    const nodesMarkup = level.states
      .map((st) => {
        const isActive = st.id === activeState;
        const isStart = st.id === level.startState;
        const isAccept = st.id === level.acceptState;
        const isReject = st.id === level.rejectState;
        const color = `var(${st.colorVar})`;

        // IC Chip rectangle for halting states, rounded octagonal IC chip for active states
        const w = isAccept || isReject ? 44 : 38;
        const h = isAccept || isReject ? 28 : 32;

        return `
          <g
            class="pcb-node ${isActive ? 'pcb-node--active' : ''}"
            transform="translate(${st.x}, ${st.y})"
            style="color: ${color}"
          >
            ${
              isStart
                ? `<path d="M ${-w / 2 - 14} 0 L ${-w / 2 - 3} 0" stroke="${color}" stroke-width="2" marker-end="url(#pcb-arrow-out)" />`
                : ''
            }
            <!-- IC Pins -->
            <line x1="-10" y1="${-h / 2 - 4}" x2="-10" y2="${-h / 2}" stroke="#d97706" stroke-width="1.6" />
            <line x1="0" y1="${-h / 2 - 4}" x2="0" y2="${-h / 2}" stroke="#d97706" stroke-width="1.6" />
            <line x1="10" y1="${-h / 2 - 4}" x2="10" y2="${-h / 2}" stroke="#d97706" stroke-width="1.6" />
            <line x1="-10" y1="${h / 2}" x2="-10" y2="${h / 2 + 4}" stroke="#d97706" stroke-width="1.6" />
            <line x1="0" y1="${h / 2}" x2="0" y2="${h / 2 + 4}" stroke="#d97706" stroke-width="1.6" />
            <line x1="10" y1="${h / 2}" x2="10" y2="${h / 2 + 4}" stroke="#d97706" stroke-width="1.6" />

            <!-- Pulsing Halo when active -->
            <rect
              class="pcb-node-halo"
              x="${-w / 2 - 4}"
              y="${-h / 2 - 4}"
              width="${w + 8}"
              height="${h + 8}"
              rx="8"
              stroke="${color}"
            />

            <!-- Main IC Body -->
            <rect
              class="pcb-node-body"
              x="${-w / 2}"
              y="${-h / 2}"
              width="${w}"
              height="${h}"
              rx="6"
              stroke="${color}"
            />
            ${
              isAccept
                ? `<rect x="${-w / 2 + 3}" y="${-h / 2 + 3}" width="${w - 6}" height="${h - 6}" rx="4" fill="none" stroke="${color}" stroke-width="1" opacity="0.7" />`
                : ''
            }
            <!-- Active LED dot on IC corner -->
            <circle cx="${w / 2 - 5}" cy="${-h / 2 + 5}" r="2.2" fill="${isActive ? color : '#1e293b'}" />
            <text class="pcb-node-text" x="0" y="1">${st.label}</text>
          </g>
        `;
      })
      .join('');

    this._root.innerHTML = `
      <div class="pcb-panel">
        <div class="pcb-panel__header">
          <span>◈ ${t('graph.title')}</span>
          <span class="pcb-panel__legend">${t('graph.legend')}</span>
        </div>
        <div class="pcb-panel__canvas">
          <svg class="pcb-svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${t('graph.title')}">
            <defs>
              <marker id="pcb-arrow-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e574a" />
              </marker>
              <marker id="pcb-arrow-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2dd4bf" />
              </marker>
              <marker id="pcb-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#7cff3a" />
              </marker>
              <marker id="pcb-arrow-hint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#ffb020" />
              </marker>
              <marker id="pcb-arrow-rej-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(255, 59, 92, 0.55)" />
              </marker>
              <marker id="pcb-arrow-rej" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff3b5c" />
              </marker>
            </defs>
            <g class="pcb-edges-layer">${edgesMarkup}</g>
            <g class="pcb-nodes-layer">${nodesMarkup}</g>
          </svg>
        </div>
      </div>
    `;
  }
}
