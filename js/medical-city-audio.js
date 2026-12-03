/*
 * MedPulse 3D — Realistic WebAudio SFX & Character-Matched Speech Synthesizer
 */
(function initMedicalCityAudio() {
  'use strict';

  class MedicalAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.sirenTimer = null;
      this.sirenHigh = false;
      this.voices = [];
      if ('speechSynthesis' in window) {
        const loadV = () => { this.voices = window.speechSynthesis.getVoices() || []; };
        loadV();
        window.speechSynthesis.onvoiceschanged = loadV;
      }
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, duration, type, volume, delay) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume || 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (duration || 0.2));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + (duration || 0.2));
    }

    playClick() { this.playTone(720, 0.045, 'sine', 0.06, 0); }

    playCashChime() {
      this.playTone(987.77, 0.25, 'triangle', 0.11, 0);
      this.playTone(1318.51, 0.35, 'triangle', 0.11, 0.11);
    }

    playLoveChime() {
      this.playTone(523.25, 0.3, 'sine', 0.08, 0);
      this.playTone(659.25, 0.32, 'sine', 0.08, 0.14);
      this.playTone(783.99, 0.45, 'sine', 0.09, 0.28);
    }

    playBuzzer() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(85, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.35);
    }

    playElevatorChime() {
      this.playTone(659.25, 0.28, 'sine', 0.1, 0);
      this.playTone(523.25, 0.32, 'sine', 0.1, 0.2);
    }

    playECGBeep() { this.playTone(1046.5, 0.07, 'sine', 0.08, 0); }

    playDefibShock() {
      this.playTone(880, 0.18, 'sine', 0.12, 0);
      this.playTone(140, 0.22, 'sawtooth', 0.15, 0.2);
    }

    playHorn() {
      this.playTone(340, 0.18, 'sawtooth', 0.09, 0);
      this.playTone(425, 0.18, 'sawtooth', 0.07, 0);
    }

    playStethoscope(mode) {
      const kind = mode || 'normal';
      if (kind === 'normal' || kind === 'murmur') {
        for (let beat = 0; beat < 3; beat++) {
          const base = beat * 0.78;
          this.playTone(58, 0.11, 'sine', 0.22, base);
          if (kind === 'murmur') this.playTone(210, 0.18, 'sawtooth', 0.04, base + 0.09);
          this.playTone(76, 0.09, 'sine', 0.18, base + 0.26);
        }
      } else if (kind === 'asthma') {
        for (let b = 0; b < 2; b++) {
          this.playTone(440, 0.55, 'triangle', 0.07, b * 1.1 + 0.1);
          this.playTone(554, 0.52, 'sine', 0.05, b * 1.1 + 0.12);
        }
      } else {
        for (let i = 0; i < 12; i++) {
          this.playTone(900 + (i % 4) * 280, 0.025, 'square', 0.04, i * 0.11);
        }
      }
    }

    startSiren() {
      if (this.sirenTimer) return;
      this.init();
      this.sirenHigh = false;
      const pulse = () => {
        if (!this.enabled) return;
        this.sirenHigh = !this.sirenHigh;
        this.playTone(this.sirenHigh ? 780 : 560, 0.36, 'triangle', 0.08, 0);
      };
      pulse();
      this.sirenTimer = setInterval(pulse, 380);
    }

    stopSiren() {
      if (this.sirenTimer) { clearInterval(this.sirenTimer); this.sirenTimer = null; }
    }

    // Natural character-matched voice synthesis (male/female voices + subtle intro tone)
    speakCharacterLine(speakerName, text, isFemale) {
      if (!this.enabled) return;
      this.playTone(isFemale ? 587.33 : 392.0, 0.1, 'sine', 0.04, 0);
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          const list = this.voices.length ? this.voices : (window.speechSynthesis.getVoices() || []);
          const enVoices = list.filter((v) => /en|hi/i.test(v.lang));
          const pool = enVoices.length ? enVoices : list;
          if (pool.length) {
            const match = pool.find((v) => isFemale
              ? /female|zira|heera|kalpana|samantha|google.*uk.*female|neerja/i.test(v.name)
              : /male|david|ravi|hemant|prabhat|mark|daniel/i.test(v.name));
            if (match) utter.voice = match;
          }
          utter.pitch = isFemale ? 1.16 : 0.92;
          utter.rate = 1.0;
          window.speechSynthesis.speak(utter);
        }
      } catch (e) {}
    }

    playReceptionistChime(roleName) {
      if (!this.enabled) return;
      this.playTone(523.25, 0.32, 'sine', 0.1, 0);
      this.playTone(659.25, 0.38, 'sine', 0.1, 0.16);
      this.speakCharacterLine(roleName, `MedPulse 3D active. ${roleName || 'Specialist'} reporting for duty.`, roleName === 'neha' || roleName === 'preeti' || roleName === 'shruti');
    }
  }

  window.MedicalCityAudio = new MedicalAudioEngine();
})();
