/**
 * GameController — Coordinates Hub/Game navigation, player transition attempts,
 * contextual hints, batch/level progression, and reactive bilingual feedback.
 */
const STORAGE_KEY = 'automata_turing_completed_v1';

export class GameController {
  /**
   * @param {object} deps
   * @param {import('../core/EventBus.js').EventBus} deps.eventBus
   * @param {import('../core/I18nService.js').I18nService} deps.i18n
   * @param {import('../models/TuringMachineModel.js').TuringMachineModel} deps.model
   * @param {import('../strategies/ToolBehavior.js').ToolBehaviorRegistry} deps.toolRegistry
   * @param {import('../views/HubView.js').HubView} deps.hubView
   * @param {import('../modules/automaquizz/AutomaQuizzView.js').AutomaQuizzView} [deps.automaQuizzView]
   * @param {HTMLElement} [deps.appShellEl]
   * @param {HTMLElement} deps.gameRootEl
   * @param {Array<object>} deps.levels
   */
  constructor({ eventBus, i18n, model, toolRegistry, hubView, automaQuizzView = null, appShellEl = null, gameRootEl, levels }) {
    this._eventBus = eventBus;
    this._i18n = i18n;
    this._model = model;
    this._tools = toolRegistry;
    this._hubView = hubView;
    this._automaQuizzView = automaQuizzView;
    this._appShell = appShellEl;
    this._gameRoot = gameRootEl;
    this._levels = levels;

    this._levelIndex = 0;
    this._batchIndex = 0;
    this._completedLevels = this._loadProgress();
    this._lastOverlayState = null;

    this._bindEvents();
  }

  start() {
    this._eventBus.emit('progress:updated', {
      completedLevels: [...this._completedLevels],
    });
    this.showHub();
  }

  _loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  _saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...this._completedLevels]));
    } catch {
      // Ignore storage quota / privacy restrictions
    }
  }

  _bindEvents() {
    this._eventBus.on('hub:launchTuring', ({ levelIndex = 0 }) => {
      this.startLevel(levelIndex, 0);
    });

    this._eventBus.on('hub:launchAutomaQuizz', () => {
      this.startAutomaQuizz();
    });

    this._eventBus.on('nav:goHub', () => {
      this.showHub();
    });

    this._eventBus.on('controls:execute', (selection) => {
      this._handleExecute(selection);
    });

    this._eventBus.on('controls:requestHint', () => {
      this._handleHint();
    });

    this._eventBus.on('tm:step', ({ transition, snapshot }) => {
      const fromDef = snapshot.level.states.find((s) => s.id === transition.from);
      const tool = this._tools.get(fromDef?.tool || 'scanner');
      this._eventBus.emit('audio:sfx', { id: tool.sfxId });
      window.setTimeout(() => {
        this._eventBus.emit('audio:sfx', { id: 'move' });
      }, 90);

      if (!snapshot.halted) {
        const dirNameKey =
          transition.dir === 'L'
            ? 'dialogue.dirLeft'
            : transition.dir === 'R'
            ? 'dialogue.dirRight'
            : 'dialogue.dirStay';
        this._eventBus.emit('dialogue:say', {
          mood: 'happy',
          tone: 'normal',
          text: this._i18n.t('dialogue.stepOk', {
            from: this._formatState(snapshot.level, transition.from),
            read: transition.read,
            to: this._formatState(snapshot.level, transition.to),
            write: transition.write,
            dir: transition.dir,
            dirName: this._i18n.t(dirNameKey),
          }),
        });
      }
    });

    this._eventBus.on('tm:invalidStep', ({ state, read, errors }) => {
      this._eventBus.emit('audio:sfx', { id: 'error' });
      this._eventBus.emit('controls:flashErrors', errors);

      const parts = [
        this._i18n.t('dialogue.invalidPrefix', {
          state: this._formatState(this._levels[this._levelIndex], state),
          read,
        }),
      ];
      if (errors.write) parts.push(this._i18n.t('dialogue.wrongWrite'));
      if (errors.dir) parts.push(this._i18n.t('dialogue.wrongDir'));
      if (errors.nextState) parts.push(this._i18n.t('dialogue.wrongState'));

      this._eventBus.emit('dialogue:say', {
        mood: 'alert',
        tone: 'alert',
        text: parts.join(' '),
      });
    });

    this._eventBus.on('tm:halt', (haltInfo) => {
      this._handleHalt(haltInfo);
    });

    this._eventBus.on('game:nextBatch', () => {
      this._lastOverlayState = null;
      this.startLevel(this._levelIndex, this._batchIndex + 1);
    });

    this._eventBus.on('game:retryBatch', () => {
      this._lastOverlayState = null;
      this.startLevel(this._levelIndex, this._batchIndex);
    });

    this._eventBus.on('game:nextLevel', () => {
      this._lastOverlayState = null;
      const nextIdx = Math.min(this._levelIndex + 1, this._levels.length - 1);
      this.startLevel(nextIdx, 0);
    });

    this._eventBus.on('i18n:changed', () => {
      if (this._lastOverlayState) {
        this._renderHaltOverlay(this._lastOverlayState);
      }
    });
  }

  _formatState(level, stateId) {
    const found = level?.states?.find((s) => s.id === stateId);
    return found ? found.label : stateId;
  }

  showHub() {
    this._lastOverlayState = null;
    this._automaQuizzView?.deactivate();
    this._appShell?.classList.remove('app-shell--wide');
    this._gameRoot.classList.add('is-hidden');
    this._hubView.show();
    this._eventBus.emit('nav:changed', { mode: 'hub', levelNumber: null });
    this._eventBus.emit('audio:bgm', { track: 'hub' });
  }

  startAutomaQuizz() {
    this._lastOverlayState = null;
    this._hubView.hide();
    this._gameRoot.classList.add('is-hidden');
    this._eventBus.emit('audio:stopBgm');
    this._appShell?.classList.add('app-shell--wide');
    this._eventBus.emit('nav:changed', { mode: 'automaquizz', levelNumber: null });
    this._automaQuizzView?.activate();
  }

  startLevel(levelIndex, batchIndex = 0) {
    this._automaQuizzView?.deactivate();
    this._appShell?.classList.remove('app-shell--wide');
    this._levelIndex = Math.max(0, Math.min(levelIndex, this._levels.length - 1));
    const level = this._levels[this._levelIndex];
    this._batchIndex = Math.max(0, Math.min(batchIndex, level.batches.length - 1));
    this._lastOverlayState = null;

    this._hubView.hide();
    this._gameRoot.classList.remove('is-hidden');

    this._eventBus.emit('nav:changed', { mode: 'turing', levelNumber: level.number });
    this._eventBus.emit('audio:bgm', { track: 'reactor' });
    this._eventBus.emit('stage:hideOverlay');

    this._model.loadLevel(level, this._batchIndex);
    this._playBatchDialogue(level, this._batchIndex);
  }

  _playBatchDialogue(level, batchIndex) {
    const dialogues = level.dialogues || {};
    let pages = null;
    if (batchIndex === 0 && dialogues.intro) {
      pages = dialogues.intro;
    } else if (batchIndex === 1 && dialogues.batch2) {
      pages = dialogues.batch2;
    } else if (batchIndex === 2 && dialogues.batch3) {
      pages = dialogues.batch3;
    }

    if (pages && pages.length > 0) {
      this._eventBus.emit('dialogue:show', { pages });
    } else {
      this._eventBus.emit('dialogue:say', {
        mood: 'talk',
        text: this._i18n.t('dialogue.ready'),
      });
    }
  }

  _handleExecute(selection) {
    if (!selection.write || !selection.dir || !selection.nextState) {
      this._eventBus.emit('audio:sfx', { id: 'error' });
      this._eventBus.emit('dialogue:say', {
        mood: 'think',
        tone: 'alert',
        text: this._i18n.t('dialogue.incomplete'),
      });
      return;
    }

    this._model.step(selection);
  }

  _handleHint() {
    const snap = this._model.getSnapshot();
    if (!snap || snap.halted || !snap.expectedTransition) return;

    const { write, dir, nextState } = snap.expectedTransition;
    this._eventBus.emit('audio:sfx', { id: 'hint' });
    this._eventBus.emit('graph:highlightHint', {
      from: snap.state,
      read: snap.readSymbol,
      to: nextState,
    });

    this._eventBus.emit('dialogue:say', {
      mood: 'think',
      tone: 'hint',
      text: this._i18n.t('dialogue.hintStep', {
        state: this._formatState(snap.level, snap.state),
        read: snap.readSymbol,
        write,
        dir,
        nextState: this._formatState(snap.level, nextState),
      }),
    });
  }

  _handleHalt(haltInfo) {
    const { verdict, success, snapshot } = haltInfo;
    const level = snapshot.level;
    const isLastBatch = snapshot.batchIndex >= snapshot.batchCount - 1;
    const isLastLevel = this._levelIndex >= this._levels.length - 1;

    if (!success) {
      this._eventBus.emit('audio:sfx', { id: 'error' });
      this._eventBus.emit('dialogue:say', {
        mood: 'alert',
        tone: 'alert',
        text: this._i18n.t('dialogue.batchMismatch', {
          halted: haltInfo.haltedState,
          expected: haltInfo.expected,
        }),
      });
      this._lastOverlayState = { kind: 'fail', haltInfo };
      this._renderHaltOverlay(this._lastOverlayState);
      return;
    }

    // Batch succeeded!
    if (isLastBatch) {
      this._completedLevels.add(level.id);
      this._saveProgress();
      this._eventBus.emit('progress:updated', {
        completedLevels: [...this._completedLevels],
      });
      this._eventBus.emit('audio:sfx', { id: 'levelComplete' });

      if (isLastLevel) {
        this._eventBus.emit('dialogue:say', {
          mood: 'happy',
          text: this._i18n.t('dialogue.allClear'),
        });
        this._lastOverlayState = { kind: 'allClear', haltInfo };
      } else {
        this._eventBus.emit('dialogue:say', {
          mood: 'happy',
          text: this._i18n.t('dialogue.levelClear', {
            num: level.number,
            formula: level.formula,
          }),
        });
        this._lastOverlayState = { kind: 'levelClear', haltInfo };
      }
    } else {
      this._eventBus.emit('audio:sfx', { id: verdict === 'ACCEPT' ? 'accept' : 'reject' });
      this._eventBus.emit('dialogue:say', {
        mood: 'happy',
        text: this._i18n.t(
          verdict === 'ACCEPT' ? 'dialogue.batchSuccessAccept' : 'dialogue.batchSuccessReject'
        ),
      });
      this._lastOverlayState = { kind: 'batchWin', haltInfo };
    }

    this._renderHaltOverlay(this._lastOverlayState);
  }

  _renderHaltOverlay(state) {
    const t = (k, p) => this._i18n.t(k, p);
    const { kind, haltInfo } = state;
    const level = haltInfo.snapshot.level;

    if (kind === 'fail') {
      this._eventBus.emit('stage:showOverlay', {
        variant: 'fail',
        title: t('overlay.batchFailTitle'),
        desc: t('dialogue.batchMismatch', {
          halted: haltInfo.haltedState,
          expected: haltInfo.expected,
        }),
        primaryLabel: t('overlay.retryBatch'),
        primaryEvent: 'game:retryBatch',
        secondaryLabel: t('overlay.backHub'),
        secondaryEvent: 'nav:goHub',
      });
      return;
    }

    if (kind === 'batchWin') {
      this._eventBus.emit('stage:showOverlay', {
        variant: 'success',
        title: t('overlay.batchWinTitle'),
        desc:
          haltInfo.verdict === 'ACCEPT'
            ? t('overlay.batchWinAccept')
            : t('overlay.batchWinReject'),
        primaryLabel: t('overlay.nextBatch'),
        primaryEvent: 'game:nextBatch',
      });
      return;
    }

    if (kind === 'levelClear') {
      this._eventBus.emit('stage:showOverlay', {
        variant: 'success',
        title: t('overlay.levelWinTitle', { num: level.number }),
        desc: t('dialogue.levelClear', { num: level.number, formula: level.formula }),
        primaryLabel: t('overlay.nextLevel'),
        primaryEvent: 'game:nextLevel',
        secondaryLabel: t('overlay.backHub'),
        secondaryEvent: 'nav:goHub',
      });
      return;
    }

    if (kind === 'allClear') {
      this._eventBus.emit('stage:showOverlay', {
        variant: 'success',
        title: t('overlay.allWinTitle'),
        desc: t('dialogue.allClear'),
        primaryLabel: t('overlay.backHub'),
        primaryEvent: 'nav:goHub',
      });
    }
  }
}
