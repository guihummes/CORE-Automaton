/**
 * AudioManager — Facade orchestrating FileAudioBackend -> SynthAudioBackend automatic fallback,
 * with independent BGM and SFX toggles and EventBus integration.
 */
export class AudioManager {
  /**
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {import('./AudioBackend.js').AudioBackend} fileBackend
   * @param {import('./AudioBackend.js').AudioBackend} synthBackend
   */
  constructor(eventBus, fileBackend, synthBackend) {
    this._eventBus = eventBus;
    this._fileBackend = fileBackend;
    this._synthBackend = synthBackend;
    this._backends = [fileBackend, synthBackend];

    this._bgmEnabled = true;
    this._sfxEnabled = true;
    this._currentTrack = 'hub';
    this._unlocked = false;

    this._bindEvents();
  }

  async init(manifestAudio = {}) {
    await Promise.all(this._backends.map((b) => b.init(manifestAudio)));
  }

  _bindEvents() {
    const unlockOnce = () => {
      if (this._unlocked) return;
      this._unlocked = true;
      this._backends.forEach((b) => b.unlock());
      if (this._bgmEnabled && this._currentTrack) {
        this.playBGM(this._currentTrack);
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };

    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    this._eventBus.on('audio:sfx', ({ id }) => this.playSFX(id));
    this._eventBus.on('audio:voice', ({ mood }) => this.playVoiceBlip(mood));
    this._eventBus.on('audio:bgm', ({ track }) => this.playBGM(track));
    this._eventBus.on('audio:stopBgm', () => this.stopBGM());
    this._eventBus.on('ui:toggleBgm', () => this.toggleBGM());
    this._eventBus.on('ui:toggleSfx', () => this.toggleSFX());
  }

  get bgmEnabled() {
    return this._bgmEnabled;
  }

  get sfxEnabled() {
    return this._sfxEnabled;
  }

  toggleBGM() {
    this._bgmEnabled = !this._bgmEnabled;
    this._backends.forEach((b) => b.setBGMEnabled(this._bgmEnabled));
    if (this._bgmEnabled) {
      this._backends.forEach((b) => b.unlock());
      this.playBGM(this._currentTrack);
    } else {
      this.stopBGM();
    }
    this._eventBus.emit('audio:stateChanged', {
      bgmEnabled: this._bgmEnabled,
      sfxEnabled: this._sfxEnabled,
    });
  }

  toggleSFX() {
    this._sfxEnabled = !this._sfxEnabled;
    this._backends.forEach((b) => b.setSFXEnabled(this._sfxEnabled));
    if (this._sfxEnabled) {
      this._backends.forEach((b) => b.unlock());
      this.playSFX('click');
    }
    this._eventBus.emit('audio:stateChanged', {
      bgmEnabled: this._bgmEnabled,
      sfxEnabled: this._sfxEnabled,
    });
  }

  playBGM(trackId) {
    this._currentTrack = trackId;
    if (!this._bgmEnabled) return;
    if (!this._unlocked) return;

    this.stopBGM();
    // Try FileAudioBackend first; if unavailable, fall back to SynthAudioBackend
    if (!this._fileBackend.playBGM(trackId)) {
      this._synthBackend.playBGM(trackId);
    }
  }

  stopBGM() {
    this._backends.forEach((b) => b.stopBGM());
  }

  playSFX(sfxId) {
    if (!this._sfxEnabled) return;
    if (!this._fileBackend.playSFX(sfxId)) {
      this._synthBackend.playSFX(sfxId);
    }
  }

  playVoiceBlip(mood = 'talk') {
    if (!this._sfxEnabled) return;
    if (!this._fileBackend.playVoiceBlip(mood)) {
      this._synthBackend.playVoiceBlip(mood);
    }
  }
}
