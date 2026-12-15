/**
 * AssetProvider — Polymorphic Asset Renderer with automatic External -> Procedural SVG Fallback.
 *
 * Architecture:
 * - AssetRenderer (abstract base class)
 *   ├── ExternalImageRenderer (uses loaded PNG/SVG from /assets/sprites via manifest.json)
 *   └── ProceduralSvgRenderer (high-craft vector fallback for ores & pixel-art robot mascot)
 */

export class AssetRenderer {
  /**
   * @param {string} alt
   * @returns {string} HTML markup (<img> or <svg>)
   */
  render(alt = '') {
    throw new Error(`AssetRenderer.render() must be implemented by ${this.constructor.name}`);
  }
}

export class ExternalImageRenderer extends AssetRenderer {
  /**
   * @param {string} src
   */
  constructor(src) {
    super();
    this._src = src;
  }

  render(alt = '') {
    const safeAlt = String(alt).replace(/"/g, '&quot;');
    return `<img src="${this._src}" alt="${safeAlt}" draggable="false" />`;
  }
}

export class ProceduralSvgRenderer extends AssetRenderer {
  /**
   * @param {() => string} svgFactory
   */
  constructor(svgFactory) {
    super();
    this._svgFactory = svgFactory;
  }

  render() {
    return this._svgFactory();
  }
}

/* ---------- Procedural Ore SVGs (Radioactive Crystals & Shielded Capsules) ---------- */
const ORE_FACTORIES = {
  U: () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <radialGradient id="uGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#b9ff80" />
          <stop offset="65%" stop-color="#58d61c" />
          <stop offset="100%" stop-color="#1b5e10" />
        </radialGradient>
      </defs>
      <polygon points="18,3 30,11 27,29 9,29 6,11" fill="url(#uGlow)" stroke="#c7ff9c" stroke-width="1.4" />
      <polygon points="18,3 24,13 18,26 12,13" fill="rgba(255,255,255,0.28)" />
      <circle cx="18" cy="18" r="2.6" fill="#0d2608" />
      <path d="M18 11 L20.5 15 L15.5 15 Z M12 22 L15.5 19.5 L15 24 Z M24 22 L21 24 L20.5 19.5 Z" fill="#0d2608" />
    </svg>`,

  'U*': () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="4" y="4" width="28" height="28" rx="6" fill="#1b2a1e" stroke="#fbbf24" stroke-width="2.2" />
      <polygon points="18,8 26,14 24,26 12,26 10,14" fill="#7cff3a" opacity="0.88" stroke="#d9f99d" stroke-width="1" />
      <path d="M7 11 H29 M7 25 H29" stroke="#fbbf24" stroke-width="1.2" opacity="0.7" />
      <circle cx="8" cy="8" r="1.4" fill="#fbbf24" />
      <circle cx="28" cy="8" r="1.4" fill="#fbbf24" />
      <circle cx="8" cy="28" r="1.4" fill="#fbbf24" />
      <circle cx="28" cy="28" r="1.4" fill="#fbbf24" />
    </svg>`,

  Th: () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <linearGradient id="thGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#a5f3fc" />
          <stop offset="55%" stop-color="#00c4eb" />
          <stop offset="100%" stop-color="#0369a1" />
        </linearGradient>
      </defs>
      <polygon points="18,2 31,18 18,34 5,18" fill="url(#thGrad)" stroke="#cffafe" stroke-width="1.4" />
      <polygon points="18,7 25,18 18,29 11,18" fill="rgba(255,255,255,0.22)" />
      <circle cx="18" cy="18" r="3.2" fill="#082f49" stroke="#a5f3fc" stroke-width="1.2" />
    </svg>`,

  'Th*': () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="4" y="4" width="28" height="28" rx="6" fill="#102536" stroke="#fbbf24" stroke-width="2.2" />
      <polygon points="18,8 27,18 18,28 9,18" fill="#00e5ff" opacity="0.9" stroke="#cffafe" stroke-width="1" />
      <rect x="14" y="14" width="8" height="8" rx="1.5" fill="none" stroke="#fbbf24" stroke-width="1.3" />
      <circle cx="8" cy="8" r="1.4" fill="#fbbf24" />
      <circle cx="28" cy="28" r="1.4" fill="#fbbf24" />
    </svg>`,

  X: () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <radialGradient id="xGlow" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#f5d0fe" />
          <stop offset="60%" stop-color="#d946ef" />
          <stop offset="100%" stop-color="#701a75" />
        </radialGradient>
      </defs>
      <polygon points="18,3 28,9 32,18 28,27 18,33 8,27 4,18 8,9" fill="url(#xGlow)" stroke="#f5d0fe" stroke-width="1.4" />
      <path d="M12 12 L24 24 M24 12 L12 24" stroke="#3b0764" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="18" cy="18" r="2.2" fill="#fae8ff" />
    </svg>`,

  'X*': () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="4" y="4" width="28" height="28" rx="6" fill="#291233" stroke="#fbbf24" stroke-width="2.2" />
      <polygon points="18,8 27,14 27,22 18,28 9,22 9,14" fill="#e879f9" opacity="0.9" stroke="#fae8ff" stroke-width="1" />
      <path d="M14 14 L22 22 M22 14 L14 22" stroke="#3b0764" stroke-width="2" stroke-linecap="round" />
      <circle cx="8" cy="8" r="1.4" fill="#fbbf24" />
      <circle cx="28" cy="8" r="1.4" fill="#fbbf24" />
      <circle cx="8" cy="28" r="1.4" fill="#fbbf24" />
      <circle cx="28" cy="28" r="1.4" fill="#fbbf24" />
    </svg>`,

  'Ø': () => `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="6" y="6" width="24" height="24" rx="5" fill="none" stroke="#334155" stroke-width="1.4" stroke-dasharray="3 3" />
      <circle cx="18" cy="18" r="6.5" fill="none" stroke="#64748b" stroke-width="1.8" />
      <line x1="12" y1="24" x2="24" y2="12" stroke="#64748b" stroke-width="1.8" stroke-linecap="round" />
    </svg>`,
};

/* ---------- Procedural Pixel-Art Robot Mascot (BIT-9) ---------- */
function buildPixelRobotSvg(mood) {
  const accentMap = {
    idle: '#39ff88',
    talk: '#5cff9d',
    happy: '#7cff3a',
    alert: '#ff3b5c',
    think: '#ffb020',
  };
  const eyeColor = accentMap[mood] || '#39ff88';

  let eyes = `
    <rect x="5" y="6" width="2" height="2" fill="${eyeColor}" />
    <rect x="9" y="6" width="2" height="2" fill="${eyeColor}" />
  `;
  let mouth = `<rect x="6" y="10" width="4" height="1" fill="${eyeColor}" />`;

  if (mood === 'talk') {
    mouth = `
      <rect x="6" y="9" width="4" height="2" fill="${eyeColor}" />
      <rect x="7" y="10" width="2" height="1" fill="#04130b" />
    `;
  } else if (mood === 'happy') {
    eyes = `
      <rect x="5" y="6" width="2" height="1" fill="${eyeColor}" />
      <rect x="9" y="6" width="2" height="1" fill="${eyeColor}" />
      <rect x="4" y="7" width="1" height="1" fill="${eyeColor}" />
      <rect x="7" y="7" width="1" height="1" fill="${eyeColor}" />
      <rect x="8" y="7" width="1" height="1" fill="${eyeColor}" />
      <rect x="11" y="7" width="1" height="1" fill="${eyeColor}" />
    `;
    mouth = `
      <rect x="5" y="9" width="1" height="1" fill="${eyeColor}" />
      <rect x="6" y="10" width="4" height="1" fill="${eyeColor}" />
      <rect x="10" y="9" width="1" height="1" fill="${eyeColor}" />
    `;
  } else if (mood === 'alert') {
    eyes = `
      <rect x="5" y="6" width="2" height="2" fill="${eyeColor}" />
      <rect x="9" y="6" width="2" height="2" fill="${eyeColor}" />
      <rect x="5" y="5" width="1" height="1" fill="${eyeColor}" />
      <rect x="10" y="5" width="1" height="1" fill="${eyeColor}" />
    `;
    mouth = `
      <rect x="6" y="10" width="4" height="1" fill="${eyeColor}" />
      <rect x="5" y="11" width="1" height="1" fill="${eyeColor}" />
      <rect x="10" y="11" width="1" height="1" fill="${eyeColor}" />
    `;
  } else if (mood === 'think') {
    eyes = `
      <rect x="5" y="6" width="2" height="1" fill="${eyeColor}" />
      <rect x="9" y="6" width="2" height="2" fill="${eyeColor}" />
    `;
    mouth = `<rect x="7" y="10" width="3" height="1" fill="${eyeColor}" />`;
  }

  return `
    <svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <!-- Antenna -->
      <rect x="7" y="1" width="2" height="1" fill="${eyeColor}" />
      <rect x="7" y="2" width="2" height="1" fill="#475569" />
      <!-- Chassis Head -->
      <rect x="3" y="3" width="10" height="9" fill="#1e293b" />
      <rect x="2" y="5" width="1" height="5" fill="#334155" />
      <rect x="13" y="5" width="1" height="5" fill="#334155" />
      <!-- Visor Screen -->
      <rect x="4" y="4" width="8" height="7" fill="#04130b" />
      <!-- Eyes & Mouth -->
      ${eyes}
      ${mouth}
      <!-- Neck & Shoulders -->
      <rect x="6" y="12" width="4" height="1" fill="#334155" />
      <rect x="4" y="13" width="8" height="2" fill="#1e293b" />
      <rect x="7" y="14" width="2" height="1" fill="${eyeColor}" opacity="0.7" />
    </svg>`;
}

export class AssetProvider {
  /**
   * @param {string} [manifestUrl='./assets/manifest.json']
   */
  constructor(manifestUrl = './assets/manifest.json') {
    this._manifestUrl = manifestUrl;
    /** @type {Map<string, AssetRenderer>} */
    this._renderers = new Map();
    this._manifest = { sprites: {}, audio: { bgm: {}, sfx: {} } };
    this._registerProceduralDefaults();
  }

  _registerProceduralDefaults() {
    for (const [symbol, factory] of Object.entries(ORE_FACTORIES)) {
      this._renderers.set(`ore:${symbol}`, new ProceduralSvgRenderer(factory));
    }
    for (const mood of ['idle', 'talk', 'happy', 'alert', 'think']) {
      this._renderers.set(`robot:${mood}`, new ProceduralSvgRenderer(() => buildPixelRobotSvg(mood)));
    }
  }

  /**
   * Loads manifest.json and upgrades renderers to ExternalImageRenderer
   * only when the referenced asset actually exists and loads cleanly.
   * @returns {Promise<object>} Loaded manifest object
   */
  async init() {
    try {
      const response = await fetch(this._manifestUrl);
      if (response.ok) {
        const data = await response.json();
        this._manifest = {
          sprites: data.sprites || {},
          audio: data.audio || { bgm: {}, sfx: {} },
        };
      }
    } catch {
      // Offline or missing manifest — keep procedural defaults seamlessly
    }

    const spriteEntries = Object.entries(this._manifest.sprites || {});
    await Promise.all(
      spriteEntries.map(async ([key, path]) => {
        if (!path || typeof path !== 'string' || !path.trim()) return;
        const ok = await this._probeImage(path);
        if (ok) {
          this._renderers.set(key, new ExternalImageRenderer(path));
        }
      })
    );

    return this._manifest;
  }

  _probeImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }

  getManifest() {
    return this._manifest;
  }

  /**
   * Retrieve polymorphic renderer for a sprite key (e.g. 'ore:U', 'robot:happy').
   * @param {string} key
   * @returns {AssetRenderer}
   */
  getRenderer(key) {
    return this._renderers.get(key) || this._renderers.get('ore:Ø');
  }

  renderOre(symbol) {
    return this.getRenderer(`ore:${symbol}`).render(symbol);
  }

  renderRobot(mood = 'idle') {
    const renderer = this._renderers.get(`robot:${mood}`) || this._renderers.get('robot:idle');
    return renderer.render(`BIT-9 (${mood})`);
  }
}
