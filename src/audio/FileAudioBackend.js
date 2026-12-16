import { AudioBackend } from './AudioBackend.js';

/**
 * FileAudioBackend — Plays real external audio files from /assets/audio mapped in manifest.json.
 * Returns false on playBGM/playSFX whenever a track or SFX file is not provided or fails to load,
 * allowing AudioManager to fall back seamlessly to SynthAudioBackend.
 */
export class FileAudioBackend extends AudioBackend {
  constructor() {
    super();
    /** @type {Map<string, HTMLAudioElement>} */
    this._bgmTracks = new Map();
    /** @type {Map<string, string>} */
    this._sfxUrls = new Map();
    /** @type {HTMLAudioElement|null} */
    this._activeBgm = null;
    this._activeTrackId = null;
  }

  async init(manifestAudio = {}) {
    const bgmEntries = Object.entries(manifestAudio.bgm || {});
    const sfxEntries = Object.entries(manifestAudio.sfx || {});

    await Promise.all(
      bgmEntries.map(async ([id, url]) => {
        if (!url || typeof url !== 'string' || !url.trim()) return;
        const ok = await this._verifyAudioUrl(url);
        if (ok) {
          const audio = new Audio(url);
          audio.loop = true;
          audio.preload = 'auto';
          audio.volume = 0.35;
          this._bgmTracks.set(id, audio);
        }
      })
    );

    await Promise.all(
      sfxEntries.map(async ([id, url]) => {
        if (!url || typeof url !== 'string' || !url.trim()) return;
        const ok = await this._verifyAudioUrl(url);
        if (ok) {
          this._sfxUrls.set(id, url);
        }
      })
    );
  }

  async _verifyAudioUrl(url) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      return res.ok;
    } catch {
      return false;
    }
  }

  playBGM(trackId) {
    const track = this._bgmTracks.get(trackId);
    if (!track) return false;
    if (!this._bgmEnabled) return true;

    if (this._activeTrackId === trackId && this._activeBgm && !this._activeBgm.paused) {
      return true;
    }

    this.stopBGM();
    this._activeBgm = track;
    this._activeTrackId = trackId;
    track.currentTime = 0;
    track.play().catch(() => {
      // Will resume on next user gesture
    });
    return true;
  }

  stopBGM() {
    if (this._activeBgm) {
      this._activeBgm.pause();
      this._activeBgm.currentTime = 0;
      this._activeBgm = null;
      this._activeTrackId = null;
    }
  }

  playSFX(sfxId) {
    const url = this._sfxUrls.get(sfxId);
    if (!url) return false;
    if (!this._sfxEnabled) return true;

    const instance = new Audio(url);
    instance.volume = 0.45;
    instance.play().catch(() => {});
    return true;
  }

  playVoiceBlip() {
    // External files typically don't supply per-char voice blips; delegate to synth
    return false;
  }
}
