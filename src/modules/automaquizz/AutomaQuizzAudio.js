/**
 * AutomaQuizzAudio.js — Hybrid File + Procedural Web Audio API Engine for AutomaQuizz:
 * - BGM tracks backed by real WAV files:
 *     'menu'  -> ./assets/audio/menu.wav  (AutomaQuizz briefing/menu)
 *     'quizz' -> ./assets/audio/quizz.wav (AutomaQuizz in-game arena)
 * - Automatic fallback to procedural House 126 BPM Web Audio synth if a WAV file fails to load
 * - Procedural Web Audio SFX (metallic chain CLINK-CLACK! + ascending arpeggio, sticker fanfare,
 *   chain break, game over, click, and final-3s tick alert)
 * - Strict stopLoop() cleanup on module exit so zero audio or timers leak!
 */

const TRACK_URLS = {
  menu: './assets/audio/menu.wav',
  quizz: './assets/audio/quizz.wav',
};

const BASS_PATTERN = [
  92.5, 0, 92.5, 110.0, 92.5, 0, 123.47, 110.0,
  73.42, 0, 73.42, 82.41, 82.41, 0, 110.0, 92.5,
];

const ARP_PATTERN = [
  369.99, 440.0, 554.37, 440.0, 369.99, 493.88, 554.37, 659.25,
  293.66, 369.99, 440.0, 554.37, 329.63, 415.3, 493.88, 659.25,
];

export class AutomaQuizzAudioEngine {
  /**
   * @param {(isBeat: boolean, enabled: boolean) => void} [onEqualizerTick]
   */
  constructor(onEqualizerTick = null) {
    this._ctx = null;
    this._musicEnabled = true;
    this._isPlaying = false;
    this._usingSynthFallback = false;
    this._stepIndex = 0;
    this._schedulerTimer = null;
    this._eqTimer = null;
    this._eqBeat = false;
    this._bpm = 126;
    this._stepTime = 60 / this._bpm / 4;
    this._onEqualizerTick = onEqualizerTick;

    this._currentTrackId = 'menu';
    /** @type {Record<string, HTMLAudioElement>} */
    this._tracks = {};
    /** @type {Record<string, boolean>} */
    this._trackAvailable = { menu: true, quizz: true };

    this._initFileTracks();
  }

  _initFileTracks() {
    for (const [id, url] of Object.entries(TRACK_URLS)) {
      const audio = new Audio(url);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.35;
      audio.addEventListener('error', () => {
        this._trackAvailable[id] = false;
        if (this._isPlaying && this._currentTrackId === id && this._musicEnabled) {
          this._startSynthFallback();
        }
      });
      this._tracks[id] = audio;
    }
  }

  get musicEnabled() {
    return this._musicEnabled;
  }

  setEqualizerCallback(fn) {
    this._onEqualizerTick = fn;
  }

  _ensureSfxContext() {
    if (!this._ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this._ctx = new AudioCtx();
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  init() {
    this._ensureSfxContext();
    if (this._musicEnabled && !this._isPlaying) {
      this.playTrack(this._currentTrackId);
    }
  }

  /**
   * Switch or start active BGM track ('menu' or 'quizz').
   * @param {'menu'|'quizz'} trackId
   */
  playTrack(trackId = 'menu') {
    const targetId = TRACK_URLS[trackId] ? trackId : 'menu';
    const isSameTrack = this._currentTrackId === targetId;
    this._currentTrackId = targetId;

    if (!this._musicEnabled) {
      this._pauseAllFiles(false);
      return;
    }

    // Pause other file tracks cleanly
    for (const [id, audio] of Object.entries(this._tracks)) {
      if (id !== targetId) {
        audio.pause();
        audio.currentTime = 0;
      }
    }

    if (this._trackAvailable[targetId] && this._tracks[targetId]) {
      this._stopSynthScheduler();
      this._usingSynthFallback = false;
      this._isPlaying = true;

      const activeAudio = this._tracks[targetId];
      if (!isSameTrack || activeAudio.paused) {
        if (!isSameTrack) activeAudio.currentTime = 0;
        const playPromise = activeAudio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Autoplay blocked until first pointer gesture; stays armed
          });
        }
      }
      this._startFileEqAnimation();
    } else {
      this._startSynthFallback();
    }
  }

  startLoop() {
    this.playTrack(this._currentTrackId);
  }

  stopLoop() {
    this._isPlaying = false;
    this._usingSynthFallback = false;
    this._pauseAllFiles(true);
    this._stopSynthScheduler();
    this._stopFileEqAnimation();

    if (this._onEqualizerTick) {
      this._onEqualizerTick(false, false);
    }
    if (this._ctx && this._ctx.state === 'running') {
      this._ctx.suspend().catch(() => {});
    }
  }

  toggleMusic() {
    this._musicEnabled = !this._musicEnabled;
    if (this._musicEnabled) {
      this._ensureSfxContext();
      this.playTrack(this._currentTrackId);
    } else {
      this.stopLoop();
    }
    return this._musicEnabled;
  }

  _pauseAllFiles(resetTime) {
    for (const audio of Object.values(this._tracks)) {
      audio.pause();
      if (resetTime) audio.currentTime = 0;
    }
  }

  _startFileEqAnimation() {
    if (this._eqTimer !== null) return;
    this._eqTimer = window.setInterval(() => {
      if (!this._musicEnabled || !this._isPlaying || this._usingSynthFallback) return;
      this._eqBeat = !this._eqBeat;
      if (this._onEqualizerTick) {
        this._onEqualizerTick(this._eqBeat, true);
      }
    }, 238);
  }

  _stopFileEqAnimation() {
    if (this._eqTimer !== null) {
      window.clearInterval(this._eqTimer);
      this._eqTimer = null;
    }
  }

  /* ---------- Fallback Procedural House 126 BPM Synth ---------- */

  _startSynthFallback() {
    this._stopFileEqAnimation();
    this._ensureSfxContext();
    if (!this._ctx || this._schedulerTimer !== null) return;
    this._usingSynthFallback = true;
    this._isPlaying = true;
    this._schedulerTimer = window.setInterval(() => this._tick(), this._stepTime * 1000);
  }

  _stopSynthScheduler() {
    if (this._schedulerTimer !== null) {
      window.clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
  }

  _tick() {
    if (!this._musicEnabled || !this._usingSynthFallback || !this._ctx || this._ctx.state !== 'running') {
      return;
    }
    const now = this._ctx.currentTime + 0.02;
    const step = this._stepIndex % 16;

    if (step % 4 === 0) {
      this._playKick(now);
      if (this._onEqualizerTick) this._onEqualizerTick(true, true);
    } else if (this._onEqualizerTick) {
      this._onEqualizerTick(false, true);
    }

    if (step % 4 === 2) this._playHiHat(now, true);
    else if (step % 2 === 1) this._playHiHat(now, false);

    if (BASS_PATTERN[step] > 0) this._playBass(now, BASS_PATTERN[step]);
    if (step % 2 === 0 || step === 7 || step === 15) {
      this._playSynthPluck(now, ARP_PATTERN[step]);
    }

    this._stepIndex++;
  }

  _playKick(time) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.29);
  }

  _playHiHat(time, open = false) {
    const ctx = this._ctx;
    const bufferSize = Math.floor(ctx.sampleRate * (open ? 0.14 : 0.045));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(open ? 0.08 : 0.045, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.13 : 0.04));
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(time);
  }

  _playBass(time, freq) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, time);
    filter.frequency.exponentialRampToValueAtTime(140, time + 0.16);
    gain.gain.setValueAtTime(0.11, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  _playSynthPluck(time, freq) {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  /* ---------- Procedural SFX (Always via Web Audio Context) ---------- */

  playClick() {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  _triggerMetallicClinkBurst(startTime, intensity = 1.0) {
    const ctx = this._ctx;
    const noiseLen = Math.floor(ctx.sampleRate * 0.075);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    }

    [2400, 4300, 6800].forEach((bandFreq) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(bandFreq, startTime);
      bp.Q.setValueAtTime(16, startTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24 * intensity, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.075);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(startTime);
    });

    [1240, 1960, 2890, 3750].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, startTime + 0.09);
      gain.gain.setValueAtTime((0.13 / (idx * 0.45 + 1)) * intensity, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.1);
    });
  }

  playChainConnectSound(chainLevel) {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._triggerMetallicClinkBurst(now, 1.0);
    this._triggerMetallicClinkBurst(now + 0.048, 0.88);

    const pitchMult = Math.pow(2, Math.min(chainLevel, 20) / 12);
    [523.25, 659.25, 783.99, 1046.5].forEach((baseFreq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.055 + i * 0.038;
      osc.frequency.setValueAtTime(baseFreq * pitchMult, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.29);
    });
  }

  playStickerFanfare() {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  playChainBreak() {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(190, now);
    osc1.frequency.linearRampToValueAtTime(52, now + 0.36);
    osc2.frequency.setValueAtTime(142, now);
    osc2.frequency.linearRampToValueAtTime(40, now + 0.36);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.39);
    osc2.stop(now + 0.39);
  }

  playGameOverSound() {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [311.13, 293.66, 277.18, 196.0].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + idx * 0.16;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.22);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  playTickAlert() {
    if (!this._musicEnabled) return;
    const ctx = this._ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1150, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}
