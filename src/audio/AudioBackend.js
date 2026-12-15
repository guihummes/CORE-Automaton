/**
 * AudioBackend — Abstract polymorphic base class for audio playback engines.
 * Implemented by FileAudioBackend (external MP3/OGG/WAV) and SynthAudioBackend (Web Audio API).
 */
export class AudioBackend {
  constructor() {
    this._bgmEnabled = true;
    this._sfxEnabled = true;
  }

  async init(_manifestAudio = {}) {
    // Optional async setup
  }

  unlock() {
    // Unlock browser AudioContext on first user gesture
  }

  /**
   * @param {string} _trackId
   * @returns {boolean} True if backend handled playback
   */
  playBGM(_trackId) {
    throw new Error('AudioBackend.playBGM() must be implemented');
  }

  stopBGM() {
    throw new Error('AudioBackend.stopBGM() must be implemented');
  }

  /**
   * @param {string} _sfxId
   * @returns {boolean} True if backend handled playback
   */
  playSFX(_sfxId) {
    throw new Error('AudioBackend.playSFX() must be implemented');
  }

  /**
   * @param {'idle'|'talk'|'happy'|'alert'|'think'} [_mood]
   * @returns {boolean}
   */
  playVoiceBlip(_mood = 'talk') {
    return false;
  }

  setBGMEnabled(enabled) {
    this._bgmEnabled = Boolean(enabled);
    if (!this._bgmEnabled) {
      this.stopBGM();
    }
  }

  setSFXEnabled(enabled) {
    this._sfxEnabled = Boolean(enabled);
  }
}
