/* =====================================================================
 * WHYNT GAMES — PROCEDURAL WEB AUDIO ENGINE (SOUNDTRACK + CRYSTAL FOLEY)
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

    glassClink(velocityNorm = 1.0) {
      const v = Math.max(0.4, Math.min(1.8, velocityNorm));
      const f1 = 1280 + v * 660;
      this.partial(f1, f1 * 1.03, 0.09, 'sine', 0.08 * Math.min(1.3, v));
      this.partial(f1 * 1.52, f1 * 1.5, 0.075, 'triangle', 0.045 * Math.min(1.3, v));
      this.partial(f1 * 2.18, f1 * 2.18, 0.045, 'sine', 0.025 * Math.min(1.3, v));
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

    laserHum() {
      this.partial(680, 960, 0.08, 'sine', 0.055);
      this.partial(1360, 1480, 0.06, 'triangle', 0.035);
    },

    portalWarp() {
      this.partial(320, 1240, 0.14, 'sine', 0.12);
      this.partial(960, 480, 0.12, 'triangle', 0.07, 0.03);
    },

    orbitShift(outer) {
      this.partial(outer ? 440 : 680, outer ? 760 : 380, 0.09, 'sine', 0.09);
    },

    discDrop() {
      this.partial(480, 220, 0.08, 'triangle', 0.12);
      this.partial(960, 620, 0.05, 'sine', 0.06, 0.02);
    },

    memoryTone(padIndex) {
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const hz = scale[padIndex % scale.length];
      this.partial(hz, hz * 1.005, 0.24, 'sine', 0.14);
      this.partial(hz * 2, hz * 2, 0.14, 'triangle', 0.04);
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
      this.partial(360, 145, 0.2, 'triangle', 0.075, 0.05);
    },

    victoryFanfare() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
        this.partial(hz, hz * 1.02, 0.34, 'sine', 0.11, i * 0.075);
      });
    }
  };

  global.WhyntAudio = AudioEngine;
})(window);
