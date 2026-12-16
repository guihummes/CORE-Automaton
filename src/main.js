/**
 * main.js — Composition Root / Dependency Injection Bootstrapper (DIP).
 * Validates level definitions, initializes core services (EventBus, I18n, Assets, Audio),
 * instantiates Model, Strategies, Views, and GameController, and boots the AUTOMATA Hub.
 */

import { EventBus } from './core/EventBus.js';
import { I18nService } from './core/I18nService.js';
import { AssetProvider } from './core/AssetProvider.js';
import { FileAudioBackend } from './audio/FileAudioBackend.js';
import { SynthAudioBackend } from './audio/SynthAudioBackend.js';
import { AudioManager } from './audio/AudioManager.js';
import { TuringMachineModel } from './models/TuringMachineModel.js';
import { LevelSchema } from './models/levels/LevelSchema.js';
import { TURING_LEVELS } from './models/levels/turingLevels.js';
import { ToolBehaviorRegistry } from './strategies/ToolBehavior.js';
import { HubView } from './views/HubView.js';
import { TopBarView } from './views/TopBarView.js';
import { StageView } from './views/StageView.js';
import { AutomatonGraphView } from './views/AutomatonGraphView.js';
import { ControlsView } from './views/ControlsView.js';
import { DialogueView } from './views/DialogueView.js';
import { AutomaQuizzStore } from './modules/automaquizz/AutomaQuizzStore.js';
import { AutomaQuizzView } from './modules/automaquizz/AutomaQuizzView.js';
import { GameController } from './controllers/GameController.js';

async function bootstrap() {
  // 1. Validate all declarative level configs at startup (OCP safety gate)
  LevelSchema.validateAll(TURING_LEVELS);

  // 2. Core services
  const eventBus = new EventBus();
  const i18n = new I18nService(eventBus, 'pt-BR');
  const assetProvider = new AssetProvider('./assets/manifest.json');
  const manifest = await assetProvider.init();

  // 3. Polymorphic Audio Engine (FileAudioBackend -> SynthAudioBackend fallback)
  const fileBackend = new FileAudioBackend();
  const synthBackend = new SynthAudioBackend();
  const audioManager = new AudioManager(eventBus, fileBackend, synthBackend);
  await audioManager.init(manifest.audio || {});

  // 4. Domain Model & Strategy Registry
  const model = new TuringMachineModel(eventBus);
  const toolRegistry = new ToolBehaviorRegistry();

  // 5. Mount Views & Modules
  const appShell = document.getElementById('app-shell');
  const topBarRoot = document.getElementById('topbar-root');
  const hubRoot = document.getElementById('hub-root');
  const gameRoot = document.getElementById('game-root');
  const automaQuizzRoot = document.getElementById('automaquizz-root');
  const stageRoot = document.getElementById('stage-root');
  const graphRoot = document.getElementById('graph-root');
  const controlsRoot = document.getElementById('controls-root');
  const dialogueRoot = document.getElementById('dialogue-root');

  const quizStore = new AutomaQuizzStore();
  new TopBarView(topBarRoot, eventBus, i18n);
  const hubView = new HubView(hubRoot, eventBus, i18n, TURING_LEVELS, quizStore);
  const automaQuizzView = new AutomaQuizzView(automaQuizzRoot, eventBus, quizStore);
  new StageView(stageRoot, eventBus, i18n, assetProvider, toolRegistry);
  new AutomatonGraphView(graphRoot, eventBus, i18n);
  new ControlsView(controlsRoot, eventBus, i18n);
  new DialogueView(dialogueRoot, eventBus, i18n, assetProvider);

  // 6. Wire & start GameController
  const controller = new GameController({
    eventBus,
    i18n,
    model,
    toolRegistry,
    hubView,
    automaQuizzView,
    appShellEl: appShell,
    gameRootEl: gameRoot,
    levels: TURING_LEVELS,
  });

  controller.start();
}

document.addEventListener('DOMContentLoaded', () => {
  bootstrap().catch((err) => {
    console.error('[AUTOMATA] Bootstrap failed:', err);
  });
});
