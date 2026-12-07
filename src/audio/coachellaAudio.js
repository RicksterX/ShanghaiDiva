// =========================================================================
// COACHELLA SHANGHAI WATERFRONT FESTIVAL AUDIO ENGINE
// Stage-reactive live outdoor festival music:
//   - Main Stage / Outdoor: 122 BPM Euphoric Sunset Synth-Pop Anthem
//   - Sahara Tent:          128 BPM Progressive House / EDM Drop
//   - Spectra / Ferris:     112 BPM Dreamy Desert-Sunset Chillwave
// =========================================================================

export class CoachellaAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.ctx = null;
    this.masterGain = null;
    this.initialized = false;
    this.stepTimer = 0;
    this.stepIndex = 0;
  }

  _ensureInit() {
    if (this.initialized) return true;
    const se = this.soundEngine;
    if (!se || !se.ctx || !se.enabled) return false;
    this.ctx = se.ctx;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(se.masterGain);
    this.initialized = true;
    return true;
  }

  _playKick(now, punch = 0.22) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    g.gain.setValueAtTime(punch, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  _playSynthChord(now, freqs, dur, vol = 0.055, wave = 'sawtooth', cutoff = 1800) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, cutoff * 0.45), now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.025);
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

  _playLead(now, freq, dur = 0.22, vol = 0.06) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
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
      return;
    }

    if (!this._ensureInit()) return;
    const now = this.ctx.currentTime;
    const targetGain = zoneId === 'sahara' ? 0.34 : zoneId === 'main' ? 0.32 : 0.24;
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.25);

    const bpm = zoneId === 'sahara' ? 128 : zoneId === 'main' ? 122 : 112;
    const stepDur = 60 / bpm / 2; // 8th-note grid
    this.stepTimer += dt;
    if (this.stepTimer < stepDur) return;
    this.stepTimer -= stepDur;

    const s = this.stepIndex % 16;
    this.stepIndex++;

    // Uplifting festival progression (Fmaj7 - G6 - Am7 - Em7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
      [220.0, 261.63, 329.63, 392.0],
      [164.81, 196.0, 246.94, 293.66]
    ];
    const bar = Math.floor(s / 4);
    const chord = chords[bar];

    if (s % 2 === 0) {
      this._playKick(now, zoneId === 'sahara' ? 0.26 : 0.18);
    }
    if (s % 4 === 0) {
      this._playSynthChord(
        now,
        chord,
        stepDur * 3.6,
        zoneId === 'sahara' ? 0.065 : 0.05,
        zoneId === 'sahara' ? 'sawtooth' : 'triangle',
        zoneId === 'sahara' ? 2400 : 1550
      );
    }
    // Euphoric sunset melody hook
    const arpNotes = [523.25, 659.25, 587.33, 440.0, 523.25, 659.25, 783.99, 659.25];
    if (s % 2 === 1 || (zoneId === 'sahara' && s % 4 === 2)) {
      this._playLead(now, arpNotes[s % arpNotes.length], stepDur * 1.4, zoneId === 'sahara' ? 0.055 : 0.045);
    }
  }
}
