// Zero-latency Web Audio API synthesizer for OpenOrbis-OS UI SFX & ambient PS4-inspired Home BGM

export class OrbisAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmNodes = [];
    this.muted = false;
    this.volume = 0.75;
    this.bgmEnabled = true;
    this.sfxEnabled = true;
    this.initialized = false;
    this.bgmRunning = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.bgmGain.gain.value = this.bgmEnabled ? 0.18 : 0;
      this.sfxGain.gain.value = this.sfxEnabled ? 0.55 : 0;

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.bgmEnabled && !this.bgmRunning) {
      this.startBGM();
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  setBGMEnabled(enabled) {
    this.bgmEnabled = Boolean(enabled);
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.18 : 0, this.ctx.currentTime, 0.15);
    }
    if (this.bgmEnabled && this.initialized && !this.bgmRunning) {
      this.startBGM();
    }
  }

  setSFXEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.55 : 0, this.ctx.currentTime, 0.04);
    }
  }

  duckBGM(ducked) {
    if (!this.bgmGain || !this.ctx || !this.bgmEnabled) return;
    this.bgmGain.gain.setTargetAtTime(ducked ? 0.03 : 0.18, this.ctx.currentTime, 0.25);
  }

  startBGM() {
    if (!this.ctx || this.bgmRunning) return;
    this.bgmRunning = true;

    // Warm lush PS4-inspired ambient chord pad (Cadd9 / Fmaj7 shimmer)
    const freqs = [130.81, 196.0, 246.94, 293.66, 392.0];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;
    filter.connect(this.bgmGain);

    // Gentle LFO breathing on the pad filter
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 210;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.bgmNodes.push(lfo);

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 2) * 3.5;
      gain.gain.value = 0.12 / (1 + idx * 0.25);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      this.bgmNodes.push(osc);
    });
  }

  play(type) {
    if (this.muted || !this.sfxEnabled) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;

    switch (type) {
      case 'cursor': {
        // Crisp glassy PS4 tick
        this._tone(880, 1180, 0.045, 'sine', 0.14, now);
        break;
      }
      case 'rowSwitch': {
        // Soft dual-tone swoosh when switching Home <-> Function bar
        this._tone(520, 740, 0.07, 'sine', 0.15, now);
        this._tone(740, 980, 0.06, 'triangle', 0.08, now + 0.025);
        break;
      }
      case 'decide': {
        // Authentic PS4 confirm chime
        this._tone(660, 880, 0.08, 'sine', 0.18, now);
        this._tone(1046.5, 1318.5, 0.14, 'sine', 0.16, now + 0.045);
        break;
      }
      case 'cancel': {
        // Soft descending back tone
        this._tone(620, 390, 0.09, 'sine', 0.16, now);
        break;
      }
      case 'notify': {
        // PS4 notification pop
        this._tone(784, 1046.5, 0.09, 'sine', 0.16, now);
        this._tone(1174.6, 1568, 0.16, 'sine', 0.14, now + 0.07);
        break;
      }
      case 'trophy': {
        // Iconic bright trophy unlock arpeggio
        const notes = [587.33, 739.99, 880.0, 1174.66];
        notes.forEach((n, i) => {
          this._tone(n, n * 1.01, 0.22, 'triangle', 0.17, now + i * 0.065);
        });
        break;
      }
      case 'capture': {
        // Crisp camera shutter click
        this._tone(1800, 420, 0.05, 'square', 0.09, now);
        this._tone(960, 1440, 0.07, 'sine', 0.12, now + 0.04);
        break;
      }
      case 'boot': {
        // Deep console startup swell
        this._tone(130.81, 261.63, 0.85, 'sine', 0.22, now);
        this._tone(329.63, 392.0, 0.9, 'triangle', 0.12, now + 0.12);
        this._tone(523.25, 659.25, 0.95, 'sine', 0.14, now + 0.25);
        break;
      }
      default:
        break;
    }
  }

  _tone(fStart, fEnd, duration, waveType, peakGain, startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = waveType;
    osc.frequency.setValueAtTime(fStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}
