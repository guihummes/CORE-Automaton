/**
 * AutomatonModel — Abstract base class for formal computation models (AFD, AFN, APD, MT).
 * Follows LSP and OCP: future modules (AFDModel, AFNModel, APDModel) inherit this contract.
 */
export class AutomatonModel {
  /**
   * @param {import('../core/EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    if (new.target === AutomatonModel) {
      throw new Error('AutomatonModel is abstract and cannot be instantiated directly.');
    }
    this._eventBus = eventBus;
    this._level = null;
    this._batchIndex = 0;
    this._currentState = null;
    this._stepCount = 0;
    this._halted = false;
  }

  get automatonType() {
    throw new Error('Subclasses must implement getter automatonType');
  }

  loadLevel(_levelConfig, _batchIndex = 0) {
    throw new Error('Subclasses must implement loadLevel()');
  }

  getCurrentState() {
    return this._currentState;
  }

  getCurrentSymbol() {
    throw new Error('Subclasses must implement getCurrentSymbol()');
  }

  validateTransition(_playerChoice) {
    throw new Error('Subclasses must implement validateTransition()');
  }

  step(_playerChoice) {
    throw new Error('Subclasses must implement step()');
  }

  resetBatch() {
    throw new Error('Subclasses must implement resetBatch()');
  }

  isHalted() {
    return this._halted;
  }

  getSnapshot() {
    throw new Error('Subclasses must implement getSnapshot()');
  }
}
