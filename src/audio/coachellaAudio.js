// =========================================================================
// COACHELLA SHANGHAI WATERFRONT FESTIVAL AUDIO ENGINE
// Distinct live music genre for EVERY stage:
//   - main    (Coachella Stage): 124 BPM Euphoric Festival Pop / Big-Room Anthem
//   - outdoor (Outdoor Theatre): 116 BPM Groovy Indie-Rock / Nu-Disco Live Band
//   - sahara  (Sahara Tent):     134 BPM Hard-Hitting Rave EDM / Techno Drop
//   - yuma    (Yuma Tent):       126 BPM Hypnotic Deep Melodic House
//   - chill   (Spectra / Wheel): 104 BPM Dreamy California Sunset Chillwave
// =========================================================================

import { playNeuralVoice } from './voicePlayer.js';

const STAGE_HYPE_CLIPS = {
  main: [
    { id: 'coachella_gaga_0', tag: '🎤 Lady Gaga · MAYHEM 主舞台', text: 'Shanghai! Put your paws up! Welcome to Mayhem in the Desert!' },
    { id: 'coachella_gaga_1', tag: '🎤 Lady Gaga · MAYHEM 主舞台', text: 'Are you ready to dance for your lives tonight, Shanghai?!' }
  ],
  sahara: [
    { id: 'coachella_sahara_0', tag: '⚡ SAHARA TENT · DJ', text: 'Sahara Tent! Hands up right now! Three, two, one, jump!' },
    { id: 'coachella_sahara_1', tag: '⚡ SAHARA TENT · DJ', text: 'Make some noise Shanghai! Drop the bass!' }
  ],
  outdoor: [
    { id: 'coachella_outdoor_0', tag: '🎸 OUTDOOR THEATRE · LIVE', text: "Good evening Coachella Shanghai! Let's feel that sunset groove!" }
  ],
  yuma: [
    { id: 'coachella_yuma_0', tag: '🦈 YUMA TENT · DISCO SHARK', text: 'Welcome to the Yuma Tent. Lose yourself under the Disco Shark.' }
  ]
};

export class CoachellaAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuf = null;
    this.cheerBuf = null;
    this.initialized = false;
    this.stepTimer = 0;
    this.stepIndex = 0;
    this.lastZone = null;
    this.hypeTimer = 0;
    this.fireworkTimer = 0;
    this.clipIndices = { main: 0, sahara: 0, outdoor: 0, yuma: 0 };
  }

  _ensureInit() {
    if (this.initialized) return true;
    const se = this.soundEngine;
    if (!se || !se.ctx || !se.enabled) return false;
    this.ctx = se.ctx;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(se.masterGain);

    // Pre-generate short white-noise buffer for crisp festival claps, snares & hi-hats
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    // Pre-generate 2.4s warm pink-ish noise buffer for stadium crowd roar & distant firework crackle
    const cLen = Math.floor(this.ctx.sampleRate * 2.4);
    this.cheerBuf = this.ctx.createBuffer(1, cLen, this.ctx.sampleRate);
    const cData = this.cheerBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < cLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      cData[i] = (b0 + b1 + b2 + w * 0.14) * 1.4;
    }

    this.initialized = true;
    return true;
  }

  _playCrowdCheer(now, vol = 0.16, dur = 2.2) {
    if (!this.cheerBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.cheerBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(1680, now + dur * 0.35);
    bp.frequency.exponentialRampToValueAtTime(920, now + dur);
    bp.Q.value = 0.75;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.38);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.05);
  }

  _playFireworkBoom(now, vol = 0.18) {
    if (!this.cheerBuf) return;
    // Deep sky-burst low thump
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.32);
    og.gain.setValueAtTime(vol * 1.25, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);

    // Sparkling high-altitude crackle tail
    const src = this.ctx.createBufferSource();
    src.buffer = this.cheerBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now + 0.04);
    bp.frequency.exponentialRampToValueAtTime(620, now + 0.85);
    bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol * 0.62, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.0);
  }

  _playKick(now, punch = 0.24, startHz = 155, endHz = 40, dur = 0.22) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + 0.11);
    g.gain.setValueAtTime(punch, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _playHat(now, vol = 0.045, dur = 0.055, hpHz = 6500) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(hpHz, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  _playClap(now, vol = 0.085, bpHz = 1650) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(bpHz, now);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.16);
  }

  _playBass(now, freq, dur = 0.24, vol = 0.11, wave = 'sawtooth', cutoff = 420) {
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(110, cutoff * 0.38), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  _playSynthChord(now, freqs, dur, vol = 0.055, wave = 'sawtooth', cutoff = 1900) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, cutoff * 0.48), now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.022);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(g);
    g.connect(this.masterGain);

    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }
  }

  _playLead(now, freq, dur = 0.22, vol = 0.06, wave = 'triangle') {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  update(dt, zoneId = null, isDucked = false) {
    if (!zoneId || isDucked || !this.soundEngine?.enabled) {
      if (this.initialized && this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.22);
      }
      this.lastZone = null;
      return;
    }

    if (!this._ensureInit()) return;
    const now = this.ctx.currentTime;

    if (zoneId !== this.lastZone) {
      this.lastZone = zoneId;
      this.stepTimer = 0;
      this.hypeTimer = 15.5; // Trigger stage superstar hype call ~2.5s after walking into a new stage!
      if (zoneId !== 'chill') {
        this._playCrowdCheer(now, 0.14, 2.0);
      }
    }

    // Periodic stage superstar hype MC voice + roaring crowd cheer!
    this.hypeTimer += dt;
    const stageClips = STAGE_HYPE_CLIPS[zoneId];
    if (stageClips && this.hypeTimer >= 18.0) {
      this.hypeTimer = 0;
      const idx = (this.clipIndices[zoneId] || 0) % stageClips.length;
      this.clipIndices[zoneId] = idx + 1;
      const clip = stageClips[idx];
      const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
      if (toastEl) {
        toastEl.textContent = `${clip.tag}：“${clip.text}”`;
        toastEl.classList.add('show');
        clearTimeout(window.__coachellaHypeTimer);
        window.__coachellaHypeTimer = setTimeout(() => toastEl.classList.remove('show'), 5200);
      }
      playNeuralVoice(this.soundEngine, clip.id, clip.text, { reverb: true, volume: 0.98 });
      this._playCrowdCheer(now + 0.9, 0.20, 2.3);
    }

    // Distant aerial firework burst booms across the polo grounds!
    this.fireworkTimer += dt;
    if (this.fireworkTimer >= 4.9) {
      this.fireworkTimer = 0;
      this._playFireworkBoom(now, zoneId === 'yuma' ? 0.08 : 0.16);
    }

    const gainMap = { main: 0.36, sahara: 0.38, outdoor: 0.33, yuma: 0.34, chill: 0.24 };
    const bpmMap = { main: 124, sahara: 134, outdoor: 116, yuma: 126, chill: 104 };
    const targetGain = gainMap[zoneId] ?? 0.26;
    const bpm = bpmMap[zoneId] ?? 118;

    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.22);

    // 16th-note grid for rich distinct stage grooves!
    const stepDur = 60 / bpm / 4;
    this.stepTimer += dt;
    if (this.stepTimer < stepDur) return;
    this.stepTimer -= stepDur;

    const s = this.stepIndex % 32;
    this.stepIndex++;
    const bar = Math.floor(s / 8); // 4 bars per cycle

    if (zoneId === 'main') {
      // ── COACHELLA STAGE: 124 BPM Stadium Pop / Big-Room Festival Anthem ──
      const chords = [
        [174.61, 220.0, 261.63, 349.23], // F
        [196.0, 246.94, 293.66, 392.0],  // G
        [220.0, 261.63, 329.63, 440.0],  // Am
        [261.63, 329.63, 392.0, 523.25]  // C
      ];
      const bassNotes = [87.31, 98.0, 110.0, 130.81];
      const anthemLead = [
        523.25, 0, 659.25, 0, 783.99, 0, 659.25, 587.33,
        659.25, 0, 783.99, 0, 880.0, 0, 783.99, 659.25,
        523.25, 0, 659.25, 0, 880.0, 0, 783.99, 659.25,
        783.99, 0, 659.25, 587.33, 523.25, 0, 0, 0
      ];
      if (s % 4 === 0) this._playKick(now, 0.28, 165, 42, 0.22);
      if (s % 8 === 4) this._playClap(now, 0.095, 1850);
      if (s % 2 === 1) this._playHat(now, 0.04, 0.05, 7200);
      if (s % 4 === 0 || s % 4 === 2) this._playBass(now, bassNotes[bar], stepDur * 1.9, 0.11, 'sawtooth', 460);
      if (s % 8 === 0 || s % 8 === 3 || s % 8 === 6) {
        this._playSynthChord(now, chords[bar], stepDur * 3.0, 0.06, 'sawtooth', 2400);
      }
      const ln = anthemLead[s];
      if (ln > 0) this._playLead(now, ln, stepDur * 2.2, 0.065, 'sawtooth');
    } else if (zoneId === 'outdoor') {
      // ── OUTDOOR THEATRE: 116 BPM Indie-Rock / Funky Nu-Disco Live Band ──
      const chords = [
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 349.23, 440.0],  // G9
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0]   // Am7
      ];
      const funkBass = [
        146.83, 0, 146.83, 174.61, 0, 196.0, 146.83, 0,
        98.0, 0, 98.0, 123.47, 0, 146.83, 98.0, 0,
        130.81, 0, 130.81, 164.81, 0, 196.0, 164.81, 0,
        110.0, 0, 110.0, 130.81, 0, 146.83, 130.81, 0
      ];
      const guitarRiff = [
        587.33, 0, 0, 659.25, 0, 523.25, 440.0, 0,
        587.33, 0, 493.88, 0, 440.0, 0, 392.0, 0,
        523.25, 0, 0, 659.25, 783.99, 0, 659.25, 0,
        523.25, 0, 440.0, 0, 392.0, 0, 440.0, 0
      ];
      if (s % 4 === 0 || s % 16 === 10) this._playKick(now, 0.22, 135, 46, 0.19);
      if (s % 8 === 4) this._playClap(now, 0.08, 2200);
      if (s % 2 === 0) this._playHat(now, s % 4 === 2 ? 0.055 : 0.025, 0.045, 8000);
      if (funkBass[s] > 0) this._playBass(now, funkBass[s], stepDur * 1.7, 0.12, 'triangle', 680);
      if (s % 8 === 0 || s % 8 === 3 || s % 8 === 5) {
        this._playSynthChord(now, chords[bar], stepDur * 1.9, 0.052, 'triangle', 1800);
      }
      if (guitarRiff[s] > 0) this._playLead(now, guitarRiff[s], stepDur * 1.8, 0.058, 'triangle');
    } else if (zoneId === 'sahara') {
      // ── SAHARA TENT: 134 BPM High-Voltage Rave EDM / Acid Techno Drop ──
      const acidBass = [82.41, 82.41, 164.81, 82.41, 98.0, 82.41, 110.0, 123.47];
      const raveArp = [329.63, 493.88, 659.25, 783.99, 659.25, 987.77, 783.99, 659.25];
      if (s % 4 === 0) this._playKick(now, 0.33, 185, 36, 0.23);
      if (s % 8 === 4) this._playClap(now, 0.11, 1600);
      if (s % 4 === 2) this._playHat(now, 0.065, 0.08, 6000);
      if (s % 2 === 1) this._playHat(now, 0.03, 0.035, 9000);
      // Pumping offbeat acid bassline
      this._playBass(now, acidBass[s % 8], stepDur * 1.15, s % 4 === 2 ? 0.14 : 0.085, 'sawtooth', s % 4 === 2 ? 920 : 480);
      // Driving 16th-note trance/rave laser lead
      if (s % 2 === 0 || s % 8 === 7) {
        this._playLead(now, raveArp[(s + bar * 2) % raveArp.length], stepDur * 1.25, 0.062, 'sawtooth');
      }
      if (s % 16 === 0) {
        this._playSynthChord(now, [164.81, 246.94, 329.63, 392.0], stepDur * 6.0, 0.06, 'sawtooth', 2800);
      }
    } else if (zoneId === 'yuma') {
      // ── YUMA TENT: 126 BPM Hypnotic Underground Deep Melodic House ──
      const chords = [
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [146.83, 220.0, 261.63, 329.63], // Dm9
        [164.81, 207.65, 246.94, 329.63] // E7
      ];
      const deepBass = [55.0, 43.65, 73.42, 82.41];
      const pluckNotes = [440.0, 0, 523.25, 0, 659.25, 587.33, 0, 523.25];
      if (s % 4 === 0) this._playKick(now, 0.27, 130, 38, 0.24);
      if (s % 4 === 2) this._playHat(now, 0.05, 0.07, 7500);
      if (s % 8 === 4) this._playClap(now, 0.065, 1350);
      if (s % 4 === 0 || s % 8 === 6) this._playBass(now, deepBass[bar] * 2, stepDur * 2.5, 0.13, 'sine', 260);
      if (s % 8 === 0 || s % 8 === 5) {
        this._playSynthChord(now, chords[bar], stepDur * 4.5, 0.055, 'sine', 1150);
      }
      const pn = pluckNotes[s % 8];
      if (pn > 0) this._playLead(now, pn, stepDur * 1.4, 0.048, 'sine');
    } else {
      // ── SPECTRA / FERRIS WHEEL LAWN: 104 BPM California Sunset Chillwave ──
      const chords = [
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
        [220.0, 261.63, 329.63, 392.0],
        [164.81, 196.0, 246.94, 329.63]
      ];
      const chillArp = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25];
      if (s % 8 === 0) this._playKick(now, 0.15, 115, 44, 0.22);
      if (s % 8 === 0) this._playSynthChord(now, chords[bar], stepDur * 7.2, 0.05, 'triangle', 1250);
      if (s % 4 === 2) this._playLead(now, chillArp[(s / 4) % chillArp.length], stepDur * 3.0, 0.045, 'sine');
    }
  }
}
