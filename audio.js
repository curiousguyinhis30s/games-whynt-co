/* =====================================================================
 * WHYNT ATELIER — PROCEDURAL WEB AUDIO ENGINE (SOUNDTRACK + TACTILE FOLEY)
 * Includes katana blade sweeps, juicy fruit splices, underwater bubbles &
 * sonar pings, ceramic Sudoku pencil clicks, and harmonic victory chords.
 * ===================================================================== */
(function (global) {
  'use strict';

  const AudioEngine = {
    ctx: null,
    sfxEnabled: true,
    musicEnabled: true,
    musicTimer: null,
    stepIndex: 0,
    masterFilter: null,
    musicGain: null,
    getIntensityFn: null,
    noiseBuffer: null,

    bindIntensity(fn) {
      this.getIntensityFn = fn;
    },

    wake() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            this.ctx = new AC();
            this.masterFilter = this.ctx.createBiquadFilter();
            this.masterFilter.type = 'lowpass';
            this.masterFilter.frequency.value = 880;
            this.masterFilter.Q.value = 1.3;

            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.value = 0.13;

            this.masterFilter.connect(this.musicGain);
            this.musicGain.connect(this.ctx.destination);

            // Pre-generate 0.6s white noise buffer for blade whooshes & water rush
            const bufLen = Math.floor(this.ctx.sampleRate * 0.6);
            this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const data = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        if (this.musicEnabled && !this.musicTimer) {
          this.startMusicLoop();
        }
      } catch (e) {}
    },

    startMusicLoop() {
      if (this.musicTimer) return;
      const bassNotes = [73.42, 73.42, 87.31, 65.41]; // D2, D2, F2, C2
      const chordTable = [
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [293.66, 349.23, 440.0, 587.33], // Dm9
        [349.23, 440.0, 523.25, 659.25], // Fmaj7
        [261.63, 329.63, 392.0, 493.88]  // Cmaj7
      ];
      const arpScale = [587.33, 659.25, 698.46, 880.0, 1046.5, 880.0, 698.46, 659.25];

      this.musicTimer = setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        try {
          const now = this.ctx.currentTime;
          const info = this.getIntensityFn ? this.getIntensityFn() : { hubOpen: true, level: 0 };
          const bar = Math.floor(this.stepIndex / 8) % 4;
          const beat = this.stepIndex % 8;

          const targetCutoff = info.hubOpen ? 720 : (920 + info.level * 2200);
          this.masterFilter.frequency.setTargetAtTime(targetCutoff, now, 0.12);

          if (beat === 0 || (beat === 4 && info.level > 0.3)) {
            const bassOsc = this.ctx.createOscillator();
            const bassG = this.ctx.createGain();
            bassOsc.type = 'sine';
            bassOsc.frequency.setValueAtTime(bassNotes[bar], now);
            bassG.gain.setValueAtTime(0.0001, now);
            bassG.gain.linearRampToValueAtTime(0.22, now + 0.03);
            bassG.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
            bassOsc.connect(bassG);
            bassG.connect(this.masterFilter);
            bassOsc.start(now);
            bassOsc.stop(now + 0.66);
          }

          if (beat === 0) {
            chordTable[bar].forEach((hz, idx) => {
              const osc = this.ctx.createOscillator();
              const g = this.ctx.createGain();
              osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
              osc.frequency.setValueAtTime(hz, now);
              osc.detune.setValueAtTime((idx - 1.5) * 6, now);
              g.gain.setValueAtTime(0.0001, now);
              g.gain.linearRampToValueAtTime(0.042, now + 0.18);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
              osc.connect(g);
              g.connect(this.masterFilter);
              osc.start(now);
              osc.stop(now + 1.55);
            });
          }

          if (beat % 2 === 0 || info.level >= 0.34) {
            const arpHz = arpScale[(this.stepIndex + bar) % arpScale.length];
            const arpOsc = this.ctx.createOscillator();
            const arpG = this.ctx.createGain();
            arpOsc.type = 'sine';
            arpOsc.frequency.setValueAtTime(arpHz, now);
            const vol = info.hubOpen ? 0.02 : (0.028 + info.level * 0.024);
            arpG.gain.setValueAtTime(0.0001, now);
            arpG.gain.linearRampToValueAtTime(vol, now + 0.01);
            arpG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
            arpOsc.connect(arpG);
            arpG.connect(this.masterFilter);
            arpOsc.start(now);
            arpOsc.stop(now + 0.26);
          }

          this.stepIndex++;
        } catch (e) {}
      }, 220);
    },

    toggleMusic() {
      this.musicEnabled = !this.musicEnabled;
      if (this.musicEnabled) this.wake();
      return this.musicEnabled;
    },

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      if (this.sfxEnabled) {
        this.wake();
        this.glassClink(1.25);
      }
      return this.sfxEnabled;
    },

    partial(freq, endFreq, dur, type = 'sine', vol = 0.08, delay = 0) {
      if (!this.sfxEnabled) return;
      this.wake();
      if (!this.ctx) return;
      try {
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t + dur);
        }
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.015);
      } catch (e) {}
    },

    noiseSweep(startHz, endHz, dur, vol = 0.1, filterType = 'bandpass', q = 2.2) {
      if (!this.sfxEnabled) return;
      this.wake();
      if (!this.ctx || !this.noiseBuffer) return;
      try {
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const flt = this.ctx.createBiquadFilter();
        flt.type = filterType;
        flt.Q.value = q;
        flt.frequency.setValueAtTime(startHz, t);
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), t + dur);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + dur * 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(this.ctx.destination);
        src.start(t);
        src.stop(t + dur + 0.02);
      } catch (e) {}
    },

    glassClink(velocityNorm = 1.0) {
      const v = Math.max(0.4, Math.min(1.8, velocityNorm));
      const f1 = 1280 + v * 660;
      this.partial(f1, f1 * 1.03, 0.09, 'sine', 0.08 * Math.min(1.3, v));
      this.partial(f1 * 1.52, f1 * 1.5, 0.075, 'triangle', 0.045 * Math.min(1.3, v));
      this.partial(f1 * 2.18, f1 * 2.18, 0.045, 'sine', 0.025 * Math.min(1.3, v));
    },

    bladeWhoosh(speedNorm = 1.0) {
      const s = Math.max(0.6, Math.min(1.8, speedNorm));
      this.noiseSweep(2400 * s, 520, 0.14, 0.11 * Math.min(1.2, s), 'bandpass', 2.8);
      this.partial(980 * s, 320, 0.09, 'sine', 0.035);
    },

    fruitSplice(combo = 1) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
      const hz = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
      // Juicy wet pop + crisp glass harmonic
      this.noiseSweep(1600, 380, 0.08, 0.085, 'lowpass', 1.4);
      this.partial(hz, hz * 1.18, 0.14, 'sine', 0.12);
      this.partial(hz * 1.5, hz * 1.54, 0.11, 'triangle', 0.06, 0.015);
      if (combo >= 3) {
        this.partial(hz * 2, hz * 2.05, 0.22, 'sine', 0.09, 0.035);
      }
    },

    slowMoStart() {
      this.partial(1180, 340, 0.42, 'sine', 0.12);
      this.partial(1760, 520, 0.38, 'triangle', 0.06, 0.04);
    },

    bombBlast() {
      this.partial(150, 28, 0.46, 'sawtooth', 0.24);
      this.partial(95, 22, 0.52, 'sine', 0.28);
      this.noiseSweep(1100, 90, 0.44, 0.22, 'lowpass', 1.2);
    },

    bubblePop(pitch = 1.0) {
      const p = Math.max(0.65, Math.min(1.75, pitch));
      this.partial(360 * p, 920 * p, 0.095, 'sine', 0.09);
      this.partial(540 * p, 1280 * p, 0.06, 'sine', 0.04, 0.015);
    },

    pearlChime(combo = 1) {
      const notes = [587.33, 739.99, 880.0, 1174.66, 1318.5, 1567.98];
      const base = notes[Math.min(notes.length - 1, Math.max(0, combo - 1))];
      this.partial(base, base * 1.02, 0.24, 'sine', 0.11);
      this.partial(base * 1.5, base * 1.52, 0.18, 'triangle', 0.05, 0.03);
    },

    sonarPing() {
      this.partial(1320, 1312, 0.55, 'sine', 0.085);
      this.partial(660, 658, 0.42, 'sine', 0.04, 0.02);
    },

    waterDash() {
      this.noiseSweep(780, 240, 0.22, 0.12, 'bandpass', 1.6);
      this.partial(240, 520, 0.16, 'sine', 0.07);
    },

    pencilTap() {
      this.partial(1540, 1120, 0.038, 'triangle', 0.055);
    },

    mineReveal(depth = 0) {
      const hz = Math.min(1800, 640 + depth * 65);
      this.partial(hz, hz * 1.08, 0.075, 'sine', 0.065);
    },

    cipherPin(exact = false) {
      if (exact) {
        this.partial(980, 1480, 0.12, 'sine', 0.1);
        this.partial(1480, 1960, 0.1, 'triangle', 0.05, 0.025);
      } else {
        this.partial(660, 740, 0.08, 'sine', 0.07);
      }
    },

    countdownTick(isGo = false) {
      if (isGo) {
        this.partial(587.33, 1174.66, 0.22, 'sine', 0.14);
        this.partial(880, 1318.5, 0.2, 'triangle', 0.08, 0.03);
      } else {
        this.partial(523.25, 490, 0.09, 'sine', 0.1);
      }
    },

    powerSmash() {
      this.glassClink(1.75);
      this.partial(185, 54, 0.2, 'sine', 0.22);
    },

    crystalShatter() {
      this.partial(1850, 920, 0.11, 'sine', 0.11);
      this.partial(2680, 1420, 0.09, 'triangle', 0.08, 0.015);
      this.partial(3320, 1980, 0.07, 'sine', 0.06, 0.03);
    },

    discDrop() {
      this.partial(480, 220, 0.08, 'triangle', 0.12);
      this.partial(960, 620, 0.05, 'sine', 0.06, 0.02);
    },

    errorBuzz() {
      this.partial(170, 95, 0.24, 'sawtooth', 0.11);
      this.partial(130, 80, 0.22, 'triangle', 0.1, 0.04);
    },

    tugPulse(isP1) {
      const base = isP1 ? 520 : 640;
      this.partial(base, base * 1.12, 0.055, 'sine', 0.07);
    },

    goalThump() {
      this.partial(135, 42, 0.28, 'sine', 0.26);
      [659.25, 880, 1174.66].forEach((hz, i) => {
        this.partial(hz, hz * 1.01, 0.24, 'sine', 0.08, i * 0.055);
      });
    },

    stageEscalate() {
      [523.25, 783.99, 1046.5].forEach((hz, i) => {
        this.partial(hz, hz * 1.04, 0.16, 'sine', 0.075, i * 0.045);
      });
    },

    timerTick(urgent = false) {
      if (urgent) {
        this.partial(880, 740, 0.06, 'sine', 0.09);
        this.partial(1320, 1280, 0.04, 'triangle', 0.04, 0.01);
      } else {
        this.partial(520, 480, 0.045, 'sine', 0.05);
      }
    },

    suddenDeath() {
      [440, 554.37, 659.25, 880].forEach((hz, i) => {
        this.partial(hz, hz * 1.06, 0.18, 'sawtooth', 0.055, i * 0.05);
      });
    },

    powerUpGood() {
      [587.33, 880, 1174.66].forEach((hz, i) => {
        this.partial(hz, hz * 1.06, 0.14, 'sine', 0.085, i * 0.038);
      });
      this.partial(1760, 1980, 0.12, 'triangle', 0.045, 0.08);
    },

    powerUpDebuff() {
      this.partial(520, 210, 0.18, 'sawtooth', 0.065);
      this.partial(310, 140, 0.2, 'triangle', 0.08, 0.04);
    },

    victoryFanfare() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
        this.partial(hz, hz * 1.015, 0.38, i % 2 === 0 ? 'sine' : 'triangle', 0.11, i * 0.075);
      });
    }
  };

  global.WhyntAudio = AudioEngine;
})(window);
