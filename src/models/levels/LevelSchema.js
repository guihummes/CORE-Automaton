/**
 * LevelSchema — Validates declarative Turing Machine level definitions (OCP safety gate).
 * Ensures any new level added to turingLevels.js obeys the formal contract.
 */
export class LevelSchema {
  /**
   * Validate a single level definition object. Throws a descriptive Error if invalid.
   * @param {object} level
   * @returns {true}
   */
  static validate(level) {
    if (!level || typeof level !== 'object') {
      throw new Error('[LevelSchema] Level must be an object.');
    }

    const requiredStrings = ['id', 'formula', 'startState', 'acceptState', 'rejectState'];
    for (const field of requiredStrings) {
      if (typeof level[field] !== 'string' || !level[field].trim()) {
        throw new Error(`[LevelSchema] Level "${level.id ?? '?'}" missing string field "${field}".`);
      }
    }

    if (!Array.isArray(level.states) || level.states.length < 3) {
      throw new Error(`[LevelSchema] Level "${level.id}" must define at least 3 states.`);
    }

    const stateIds = new Set(level.states.map((s) => s.id));
    for (const special of [level.startState, level.acceptState, level.rejectState]) {
      if (!stateIds.has(special)) {
        throw new Error(`[LevelSchema] Level "${level.id}" references undefined state "${special}".`);
      }
    }

    if (!Array.isArray(level.tapeAlphabet) || !level.tapeAlphabet.includes('Ø')) {
      throw new Error(`[LevelSchema] Level "${level.id}" tapeAlphabet must include blank "Ø".`);
    }

    const alphabet = new Set(level.tapeAlphabet);
    if (!level.transitions || typeof level.transitions !== 'object') {
      throw new Error(`[LevelSchema] Level "${level.id}" missing transitions map.`);
    }

    for (const [fromState, rules] of Object.entries(level.transitions)) {
      if (!stateIds.has(fromState)) {
        throw new Error(`[LevelSchema] Transition references unknown state "${fromState}" in "${level.id}".`);
      }
      for (const [readSym, rule] of Object.entries(rules)) {
        if (!alphabet.has(readSym)) {
          throw new Error(`[LevelSchema] Transition δ(${fromState}, ${readSym}) uses symbol outside Γ in "${level.id}".`);
        }
        if (!stateIds.has(rule.nextState)) {
          throw new Error(`[LevelSchema] Transition δ(${fromState}, ${readSym}) targets unknown state "${rule.nextState}".`);
        }
        if (!alphabet.has(rule.write)) {
          throw new Error(`[LevelSchema] Transition δ(${fromState}, ${readSym}) writes symbol "${rule.write}" outside Γ.`);
        }
        if (!['L', 'R', 'S'].includes(rule.dir)) {
          throw new Error(`[LevelSchema] Transition δ(${fromState}, ${readSym}) has invalid dir "${rule.dir}".`);
        }
      }
    }

    if (!Array.isArray(level.batches) || level.batches.length === 0) {
      throw new Error(`[LevelSchema] Level "${level.id}" must define at least one batch.`);
    }

    for (const [idx, batch] of level.batches.entries()) {
      if (!Array.isArray(batch.tape)) {
        throw new Error(`[LevelSchema] Level "${level.id}" batch #${idx} missing tape array.`);
      }
      if (!['ACCEPT', 'REJECT'].includes(batch.expected)) {
        throw new Error(`[LevelSchema] Level "${level.id}" batch #${idx} expected must be ACCEPT or REJECT.`);
      }
    }

    if (!level.graph || !level.graph.viewBox || !Array.isArray(level.graph.edges)) {
      throw new Error(`[LevelSchema] Level "${level.id}" missing PCB graph layout definition.`);
    }

    return true;
  }

  /**
   * Validate an entire array of level definitions.
   * @param {Array<object>} levels
   */
  static validateAll(levels) {
    if (!Array.isArray(levels) || levels.length === 0) {
      throw new Error('[LevelSchema] Level collection must be a non-empty array.');
    }
    const ids = new Set();
    for (const lvl of levels) {
      LevelSchema.validate(lvl);
      if (ids.has(lvl.id)) {
        throw new Error(`[LevelSchema] Duplicate level id "${lvl.id}".`);
      }
      ids.add(lvl.id);
    }
    return true;
  }
}
