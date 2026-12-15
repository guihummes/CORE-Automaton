import { AutomatonModel } from './AutomatonModel.js';

export const BLANK_SYMBOL = 'Ø';

/**
 * TuringMachineModel — Formal single-tape Turing Machine implementation.
 * - Simulated infinite tape via sparse Map<number, string> defaulting to 'Ø'
 * - Head pointer (integer index)
 * - Formal transition function δ(q, r) = (q', w, d)
 * - Atomic transition validation with granular error diagnostics
 * - Acceptance/rejection halting against expected batch verdicts
 */
export class TuringMachineModel extends AutomatonModel {
  /**
   * @param {import('../core/EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    super(eventBus);
    /** @type {Map<number, string>} */
    this._tape = new Map();
    this._head = 0;
    this._lastTransition = null;
    this._lastMoveDir = null;
    this._history = [];
    this._haltResult = null;
  }

  get automatonType() {
    return 'TM';
  }

  /**
   * Load a level and initialize the specified batch on the infinite tape.
   * @param {object} levelConfig
   * @param {number} [batchIndex=0]
   */
  loadLevel(levelConfig, batchIndex = 0) {
    this._level = levelConfig;
    this._batchIndex = Math.max(0, Math.min(batchIndex, levelConfig.batches.length - 1));
    this._initBatchState();
    this._eventBus.emit('tm:loaded', this.getSnapshot());
  }

  resetBatch() {
    if (!this._level) return;
    this._initBatchState();
    this._eventBus.emit('tm:loaded', this.getSnapshot());
  }

  _initBatchState() {
    this._tape.clear();
    const batch = this._level.batches[this._batchIndex];
    batch.tape.forEach((symbol, index) => {
      this._tape.set(index, symbol);
    });
    this._head = batch.headStart ?? 0;
    this._currentState = this._level.startState;
    this._stepCount = 0;
    this._halted = false;
    this._lastTransition = null;
    this._lastMoveDir = null;
    this._history = [];
    this._haltResult = null;
  }

  readAt(index) {
    return this._tape.has(index) ? this._tape.get(index) : BLANK_SYMBOL;
  }

  getCurrentSymbol() {
    return this.readAt(this._head);
  }

  /**
   * Return the 7-cell visible window centered on the read/write head.
   * @param {number} [radius=3]
   */
  getTapeWindow(radius = 3) {
    const cells = [];
    for (let offset = -radius; offset <= radius; offset++) {
      const index = this._head + offset;
      cells.push({
        index,
        symbol: this.readAt(index),
        isHead: offset === 0,
      });
    }
    return cells;
  }

  /**
   * Look up formal transition rule δ(state, readSymbol).
   * @param {string} [state]
   * @param {string} [readSymbol]
   * @returns {{ nextState: string, write: string, dir: 'L'|'R'|'S' }|null}
   */
  getExpectedTransition(state = this._currentState, readSymbol = this.getCurrentSymbol()) {
    if (!this._level || !this._level.transitions) return null;
    const stateRules = this._level.transitions[state];
    if (!stateRules) return null;
    return stateRules[readSymbol] || null;
  }

  /**
   * Validate a player's proposed atomic transition { write, dir, nextState }
   * against the formal δ(q, r) without mutating machine state.
   */
  validateTransition(playerChoice) {
    if (!this._level || this._halted) {
      return { valid: false, reason: 'halted', errors: {}, expected: null };
    }

    const expected = this.getExpectedTransition();
    if (!expected) {
      return { valid: false, reason: 'undefined', errors: {}, expected: null };
    }

    const errors = {
      write: playerChoice.write !== expected.write,
      dir: playerChoice.dir !== expected.dir,
      nextState: playerChoice.nextState !== expected.nextState,
    };

    const valid = !errors.write && !errors.dir && !errors.nextState;
    return { valid, reason: valid ? 'ok' : 'mismatch', errors, expected };
  }

  /**
   * Atomically execute one Turing Machine transition if valid.
   * @param {{ write: string, dir: 'L'|'R'|'S', nextState: string }} playerChoice
   */
  step(playerChoice) {
    const check = this.validateTransition(playerChoice);
    if (!check.valid) {
      this._eventBus.emit('tm:invalidStep', {
        state: this._currentState,
        read: this.getCurrentSymbol(),
        attempt: { ...playerChoice },
        errors: check.errors,
        expected: check.expected,
      });
      return { ok: false, ...check };
    }

    const prevState = this._currentState;
    const readSymbol = this.getCurrentSymbol();
    const { write, dir, nextState } = check.expected;

    // Atomic state update
    if (write === BLANK_SYMBOL) {
      this._tape.delete(this._head);
    } else {
      this._tape.set(this._head, write);
    }

    if (dir === 'L') this._head -= 1;
    else if (dir === 'R') this._head += 1;

    this._currentState = nextState;
    this._stepCount += 1;
    this._lastMoveDir = dir;
    this._lastTransition = { from: prevState, read: readSymbol, write, dir, to: nextState };
    this._history.push(this._lastTransition);

    const isAccept = nextState === this._level.acceptState;
    const isReject = nextState === this._level.rejectState;

    const snapshot = this.getSnapshot();
    this._eventBus.emit('tm:step', {
      transition: this._lastTransition,
      snapshot,
    });

    if (isAccept || isReject) {
      this._halted = true;
      const batch = this._level.batches[this._batchIndex];
      const verdict = isAccept ? 'ACCEPT' : 'REJECT';
      const success = verdict === batch.expected;
      this._haltResult = {
        verdict,
        expected: batch.expected,
        success,
        haltedState: nextState,
      };
      this._eventBus.emit('tm:halt', {
        ...this._haltResult,
        snapshot: this.getSnapshot(),
      });
    }

    return { ok: true, transition: this._lastTransition, haltResult: this._haltResult };
  }

  getSnapshot() {
    if (!this._level) return null;
    const batch = this._level.batches[this._batchIndex];
    return {
      level: this._level,
      batchIndex: this._batchIndex,
      batchCount: this._level.batches.length,
      batch,
      state: this._currentState,
      readSymbol: this.getCurrentSymbol(),
      head: this._head,
      tapeWindow: this.getTapeWindow(3),
      stepCount: this._stepCount,
      halted: this._halted,
      haltResult: this._haltResult,
      lastTransition: this._lastTransition,
      lastMoveDir: this._lastMoveDir,
      expectedTransition: this._halted ? null : this.getExpectedTransition(),
    };
  }
}
