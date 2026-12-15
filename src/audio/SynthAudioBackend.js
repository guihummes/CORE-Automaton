import { AudioBackend } from './AudioBackend.js';

/**
 * SynthAudioBackend — Complete procedural Web Audio API fallback engine.
 * - 126 BPM electronic dark sci-fi BGM sequencer (lookahead scheduler)
 * - Distinct tactile & industrial SFX
 * - Robotic typewriter voice blips for BIT-9
 */
export class SynthAudioBackend extends AudioBackend {
  constructor() {
    super();
    /** @type {AudioContext|null} */
    this._ctx = null;
    this._masterBgmGain = null;
    this._masterSfxGain = null;

    // 126 BPM Sequencer State
    this._bpm = 126;
    this._isPlayingBgm = false;
    this._currentTrack = null;
    this._stepIndex = 0;
    this._nextNoteTime = 0;
    this._timerId = null;
  }

  _ensureContext() {
    if (this._ctx) return this._ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this._ctx = new AudioCtx();
    this._masterBgmGain = this._ctx.createGain();
    this._masterBgmGain.gain.value = 0.12;
    this._masterBgmGain.connect(this._ctx.destination);

    this._masterSfxGain = this._ctx.createGain();
    this._masterSfxGain.gain.value = 0.24;
    this._masterSfxGain.connect(this._ctx.destination);

    return this._ctx;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  /* ---------- 126 BPM Electronic Sci-Fi Sequencer ---------- */
  playBGM(trackId = 'reactor') {
    this._currentTrack = trackId;
    if (!this._bgmEnabled) return true;

    const ctx = this._ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (this._isPlayingBgm) return true;

    this._isPlayingBgm = true;
    this._stepIndex = 0;
    this._nextNoteTime = ctx.currentTime + 0.05;
    this._timerId = window.setInterval(() => this._scheduleAhead(), 35);
    return true;
  }

  stopBGM() {
    this._isPlayingBgm = false;
    if (this._timerId !== null) {
      window.clearInterval(this._timerId);
      this._timerId = null;
    }
  }

  _scheduleAhead() {
    if (!this._isPlayingBgm || !this._ctx || !this._bgmEnabled) return;
    if (this._ctx.state !== 'running') return;

    const secondsPer16th = 60 / this._bpm / 4; // 126 BPM -> ~0.119s per 16th note
    while (this._nextNoteTime < this._ctx.currentTime + 0.14) {
      this._scheduleStep(this._stepIndex, this._nextNoteTime);
      this._nextNoteTime += secondsPer16th;
      this._stepIndex = (this._stepIndex + 1) % 32;
    }
  }

  _scheduleStep(step, time) {
    const isReactor = this._currentTrack === 'reactor';

    // D minor / Dorian sci-fi bassline (Hz)
    const reactorBass = [
      73.42, 0, 73.42, 0, 87.31, 0, 73.42, 65.41,
      73.42, 0, 110.0, 0, 98.0, 0, 87.31, 0,
      58.27, 0, 58.27, 0, 65.41, 0, 73.42, 0,
      82.41, 0, 73.42, 0, 65.41, 0, 82.41, 0,
    ];
    const hubBass = [
      73.42, 0, 0, 0, 110.0, 0, 0, 0,
      87.31, 0, 0, 0, 98.0, 0, 0, 0,
      65.41, 0, 0, 0, 87.31, 0, 0, 0,
      82.41, 0, 0, 0, 73.42, 0, 0, 0,
    ];
    const arpNotes = [
      293.66, 0, 349.23, 0, 440.0, 0, 523.25, 0,
      440.0, 0, 349.23, 0, 329.63, 0, 293.66, 0,
      233.08, 0, 293.66, 0, 349.23, 0, 440.0, 0,
      329.63, 0, 392.0, 0, 440.0, 0, 523.25, 0,
    ];

    // 4-on-the-floor soft electronic kick on reactor track
    if (isReactor && step % 4 === 0) {
      this._playKick(time);
    }

    // Subtle off-beat hi-hat tick
    if (isReactor && step % 4 === 2) {
      this._playHat(time);
    }

    // Synth Bass
    const bassFreq = (isReactor ? reactorBass : hubBass)[step];
    if (bassFreq > 0) {
      this._playBgmTone(bassFreq, time, isReactor ? 0.11 : 0.22, 'sawtooth', 0.22, 420);
    }

    // Crystalline Sci-Fi Arpeggio
    const arpFreq = arpNotes[step];
    if (arpFreq > 0 && (isReactor || step % 4 === 0)) {
      this._playBgmTone(arpFreq, time, 0.09, 'triangle', isReactor ? 0.09 : 0.08, 1800);
    }
  }

  _playKick(time) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.09);

    gain.gain.setValueAtTime(0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    osc.connect(gain);
    gain.connect(this._masterBgmGain);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  _playHat(time) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(6400, time);

    gain.gain.setValueAtTime(0.04, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.025);

    osc.connect(gain);
    gain.connect(this._masterBgmGain);
    osc.start(time);
    osc.stop(time + 0.03);
  }

  _playBgmTone(freq, time, duration, type, volume, cutoffHz) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this._masterBgmGain);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  /* ---------- Sound Effects ---------- */
  playSFX(sfxId) {
    if (!this._sfxEnabled) return true;
    const ctx = this._ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    switch (sfxId) {
      case 'click':
        this._tone(780, 520, now, 0.04, 'triangle', 0.22);
        break;
      case 'scan':
        this._tone(520, 980, now, 0.12, 'sine', 0.24);
        this._tone(980, 1240, now + 0.06, 0.08, 'triangle', 0.14);
        break;
      case 'laser':
        this._tone(1100, 260, now, 0.16, 'sawtooth', 0.22);
        this._tone(660, 880, now + 0.05, 0.1, 'square', 0.12);
        break;
      case 'rewind':
        this._tone(620, 290, now, 0.14, 'triangle', 0.24);
        this._tone(420, 210, now + 0.07, 0.1, 'sine', 0.18);
        break;
      case 'verify':
        this._tone(587.33, 587.33, now, 0.08, 'sine', 0.2);
        this._tone(880.0, 880.0, now + 0.07, 0.12, 'triangle', 0.2);
        break;
      case 'move':
        this._tone(210, 150, now, 0.06, 'square', 0.12);
        break;
      case 'hint':
        this._tone(660, 880, now, 0.09, 'sine', 0.2);
        this._tone(990, 1180, now + 0.08, 0.12, 'sine', 0.16);
        break;
      case 'error':
        this._tone(185, 130, now, 0.14, 'sawtooth', 0.28);
        this._tone(140, 110, now + 0.11, 0.16, 'sawtooth', 0.25);
        break;
      case 'accept':
        this._tone(523.25, 523.25, now, 0.1, 'triangle', 0.24);
        this._tone(659.25, 659.25, now + 0.09, 0.11, 'triangle', 0.24);
        this._tone(783.99, 783.99, now + 0.18, 0.18, 'triangle', 0.26);
        break;
      case 'reject':
        // Distinct quarantine lock sound (not an error!)
        this._tone(392.0, 349.23, now, 0.11, 'square', 0.18);
        this._tone(311.13, 293.66, now + 0.11, 0.18, 'triangle', 0.22);
        break;
      case 'levelComplete':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          this._tone(freq, freq * 1.01, now + idx * 0.09, 0.18, 'triangle', 0.24);
        });
        break;
      default:
        this._tone(600, 600, now, 0.05, 'sine', 0.14);
        break;
    }
    return true;
  }

  /* ---------- Robotic Voice Blip (BIT-9 CRT Typewriter) ---------- */
  playVoiceBlip(mood = 'talk') {
    if (!this._sfxEnabled) return true;
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const baseMap = {
      idle: 520,
      talk: 560,
      happy: 690,
      alert: 330,
      think: 450,
    };
    const base = baseMap[mood] || 560;
    const jitter = (Math.random() - 0.5) * 90;
    const now = ctx.currentTime;
    this._tone(base + jitter, base + jitter * 0.5, now, 0.026, 'square', 0.055);
    return true;
  }

  _tone(startFreq, endFreq, startTime, duration, type, volume) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this._masterSfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}
