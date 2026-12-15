/**
 * ToolBehavior — Strategy Pattern / Real Polymorphism by Automaton State.
 * Each Turing Machine state mounts a specialized robotic tool head on the reactor arm:
 *   - ScannerTool       (q0): Optical cyan scanner array
 *   - LaserTool         (q1): Uranium/Thorium plasma shielding emitter
 *   - FusionTool        (q2 in L4): Magenta Xenon containment emitter
 *   - RewindSensorTool  (q2 in L3 / q3 in L4): Amber reverse-drive servo head
 *   - VerifierTool      (q2 in L2 / q3 in L3 / q4 in L4): Violet quantum verifier ring
 *   - AcceptTool        (q_acc): Green containment seal stamp
 *   - RejectTool        (q_rej): Crimson quarantine clamp
 */

export class ToolBehavior {
  get id() {
    throw new Error('ToolBehavior.id must be implemented');
  }

  get labelKey() {
    return 'stage.tool.scanner';
  }

  get color() {
    return '#00e5ff';
  }

  get animationClass() {
    return 'tool-anim--scan';
  }

  get sfxId() {
    return 'scan';
  }

  get particleColor() {
    return this.color;
  }

  /**
   * Render robotic arm + specialized tool head SVG.
   * @param {boolean} isFiring
   * @returns {string}
   */
  renderToolSVG(_isFiring = false) {
    throw new Error('ToolBehavior.renderToolSVG() must be implemented');
  }

  /**
   * Shared upper gantry + hydraulic piston base for consistent industrial silhouette.
   */
  _renderArmMount(accent) {
    return `
      <!-- Overhead Reactor Rail -->
      <rect x="28" y="0" width="40" height="8" rx="2" fill="#1e293b" stroke="#475569" stroke-width="1.2" />
      <rect x="42" y="8" width="12" height="16" fill="#334155" stroke="#64748b" stroke-width="1" />
      <line x1="48" y1="8" x2="48" y2="24" stroke="${accent}" stroke-width="1.5" opacity="0.7" />
      <!-- Servo Joint -->
      <circle cx="48" cy="24" r="6" fill="#0f172a" stroke="${accent}" stroke-width="1.8" />
      <circle cx="48" cy="24" r="2.2" fill="${accent}" />
    `;
  }
}

export class ScannerTool extends ToolBehavior {
  get id() { return 'scanner'; }
  get labelKey() { return 'stage.tool.scanner'; }
  get color() { return '#00e5ff'; }
  get animationClass() { return 'tool-anim--scan'; }
  get sfxId() { return 'scan'; }

  renderToolSVG(isFiring = false) {
    const beamOpacity = isFiring ? '0.68' : '0.26';
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <!-- Optical Scanner Housing -->
        <path d="M30 30 L66 30 L62 44 L34 44 Z" fill="#162336" stroke="${this.color}" stroke-width="1.6" />
        <rect x="37" y="34" width="22" height="5" rx="2" fill="#04131c" stroke="${this.color}" stroke-width="1" />
        <circle cx="42" cy="36.5" r="1.6" fill="${this.color}" />
        <circle cx="48" cy="36.5" r="1.6" fill="#e0faff" />
        <circle cx="54" cy="36.5" r="1.6" fill="${this.color}" />
        <!-- Scanning Cone -->
        <polygon points="36,44 60,44 72,72 24,72" fill="${this.color}" opacity="${beamOpacity}" />
        <line x1="28" y1="62" x2="68" y2="62" stroke="${this.color}" stroke-width="1.4" stroke-dasharray="4 3" />
      </svg>`;
  }
}

export class LaserTool extends ToolBehavior {
  get id() { return 'laser'; }
  get labelKey() { return 'stage.tool.laser'; }
  get color() { return '#7cff3a'; }
  get animationClass() { return 'tool-anim--laser'; }
  get sfxId() { return 'laser'; }

  renderToolSVG(isFiring = false) {
    const coreWidth = isFiring ? 7 : 3;
    const glowOpacity = isFiring ? 0.85 : 0.35;
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <!-- High-Energy Plasma Emitter -->
        <rect x="33" y="29" width="30" height="14" rx="3" fill="#18271c" stroke="${this.color}" stroke-width="1.6" />
        <polygon points="40,43 56,43 52,51 44,51" fill="#243c24" stroke="${this.color}" stroke-width="1.3" />
        <rect x="36" y="33" width="6" height="6" rx="1" fill="${this.color}" opacity="0.8" />
        <rect x="54" y="33" width="6" height="6" rx="1" fill="${this.color}" opacity="0.8" />
        <!-- Shielding Laser Beam -->
        <line x1="48" y1="51" x2="48" y2="73" stroke="${this.color}" stroke-width="${coreWidth + 6}" opacity="${glowOpacity * 0.45}" stroke-linecap="round" />
        <line x1="48" y1="51" x2="48" y2="73" stroke="#ecffdf" stroke-width="${coreWidth}" opacity="${glowOpacity}" stroke-linecap="round" />
      </svg>`;
  }
}

export class FusionTool extends ToolBehavior {
  get id() { return 'fusion'; }
  get labelKey() { return 'stage.tool.fusion'; }
  get color() { return '#e879f9'; }
  get animationClass() { return 'tool-anim--laser'; }
  get sfxId() { return 'laser'; }

  renderToolSVG(isFiring = false) {
    const coreWidth = isFiring ? 7 : 3;
    const glowOpacity = isFiring ? 0.9 : 0.35;
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <!-- Xenon Twin-Coil Stabilizer -->
        <polygon points="32,30 64,30 58,47 38,47" fill="#281433" stroke="${this.color}" stroke-width="1.6" />
        <circle cx="48" cy="38" r="5" fill="#4a1060" stroke="#f5d0fe" stroke-width="1.4" />
        <line x1="48" y1="47" x2="48" y2="73" stroke="${this.color}" stroke-width="${coreWidth + 6}" opacity="${glowOpacity * 0.45}" stroke-linecap="round" />
        <line x1="48" y1="47" x2="48" y2="73" stroke="#fae8ff" stroke-width="${coreWidth}" opacity="${glowOpacity}" stroke-linecap="round" />
      </svg>`;
  }
}

export class RewindSensorTool extends ToolBehavior {
  get id() { return 'rewind'; }
  get labelKey() { return 'stage.tool.rewind'; }
  get color() { return '#ffb020'; }
  get animationClass() { return 'tool-anim--rewind'; }
  get sfxId() { return 'rewind'; }

  renderToolSVG(isFiring = false) {
    const chevronOpacity = isFiring ? '1' : '0.6';
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <!-- Magnetic Rewind Drive Head -->
        <rect x="29" y="30" width="38" height="16" rx="4" fill="#291f0e" stroke="${this.color}" stroke-width="1.6" />
        <!-- Reverse Chevrons -->
        <path d="M56 34 L48 38 L56 42 M46 34 L38 38 L46 42" fill="none" stroke="${this.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="${chevronOpacity}" />
        <!-- Magnetic Pull Arcs -->
        <path d="M36 52 Q48 62 60 52" fill="none" stroke="${this.color}" stroke-width="1.6" opacity="${chevronOpacity}" />
        <path d="M31 60 Q48 72 65 60" fill="none" stroke="${this.color}" stroke-width="1.2" stroke-dasharray="3 3" opacity="${chevronOpacity}" />
      </svg>`;
  }
}

export class VerifierTool extends ToolBehavior {
  get id() { return 'verifier'; }
  get labelKey() { return 'stage.tool.verifier'; }
  get color() { return '#c084fc'; }
  get animationClass() { return 'tool-anim--verify'; }
  get sfxId() { return 'verify'; }

  renderToolSVG(isFiring = false) {
    const ringOpacity = isFiring ? '0.95' : '0.45';
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <!-- Quantum Spectrum Verifier -->
        <polygon points="35,29 61,29 66,42 30,42" fill="#211635" stroke="${this.color}" stroke-width="1.6" />
        <ellipse cx="48" cy="54" rx="18" ry="5" fill="none" stroke="${this.color}" stroke-width="1.8" opacity="${ringOpacity}" />
        <ellipse cx="48" cy="64" rx="12" ry="3.5" fill="none" stroke="#e9d5ff" stroke-width="1.3" stroke-dasharray="3 2" opacity="${ringOpacity}" />
        <circle cx="48" cy="36" r="3" fill="#e9d5ff" />
      </svg>`;
  }
}

export class AcceptTool extends ToolBehavior {
  get id() { return 'accept'; }
  get labelKey() { return 'stage.tool.accept'; }
  get color() { return '#39ff88'; }
  get animationClass() { return 'tool-anim--verify'; }
  get sfxId() { return 'accept'; }

  renderToolSVG() {
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <rect x="30" y="30" width="36" height="20" rx="5" fill="#0d2b1a" stroke="${this.color}" stroke-width="2" />
        <path d="M40 40 L46 45 L57 34" fill="none" stroke="${this.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <polygon points="34,50 62,50 68,72 28,72" fill="${this.color}" opacity="0.22" />
      </svg>`;
  }
}

export class RejectTool extends ToolBehavior {
  get id() { return 'reject'; }
  get labelKey() { return 'stage.tool.reject'; }
  get color() { return '#ff3b5c'; }
  get animationClass() { return 'tool-anim--scan'; }
  get sfxId() { return 'reject'; }

  renderToolSVG() {
    return `
      <svg viewBox="0 0 96 74" aria-hidden="true">
        ${this._renderArmMount(this.color)}
        <rect x="30" y="30" width="36" height="20" rx="5" fill="#2d0f18" stroke="${this.color}" stroke-width="2" />
        <path d="M41 34 L55 46 M55 34 L41 46" fill="none" stroke="${this.color}" stroke-width="3" stroke-linecap="round" />
        <polygon points="34,50 62,50 68,72 28,72" fill="${this.color}" opacity="0.22" />
      </svg>`;
  }
}

/**
 * ToolBehaviorRegistry — OCP registry mapping tool keys to polymorphic ToolBehavior instances.
 */
export class ToolBehaviorRegistry {
  constructor() {
    /** @type {Map<string, ToolBehavior>} */
    this._tools = new Map();
    this._registerDefaults();
  }

  _registerDefaults() {
    [
      new ScannerTool(),
      new LaserTool(),
      new FusionTool(),
      new RewindSensorTool(),
      new VerifierTool(),
      new AcceptTool(),
      new RejectTool(),
    ].forEach((tool) => this.register(tool));
  }

  register(toolBehavior) {
    this._tools.set(toolBehavior.id, toolBehavior);
  }

  /**
   * @param {string} toolId
   * @returns {ToolBehavior}
   */
  get(toolId) {
    return this._tools.get(toolId) || this._tools.get('scanner');
  }
}
