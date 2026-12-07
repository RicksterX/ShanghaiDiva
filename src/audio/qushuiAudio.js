// 4-Floor Reactive Procedural Web Audio Music Engine for Qu Shui Lan Ting (曲水兰亭)
// Each floor plays a distinct luxury resort soundtrack:
//   1F (floor 1): Zen Chinese Pentatonic Guzheng & Water-Chime Spa Ambience (66 BPM)
//   2F (floor 2): Chic Bossa Nova / Luxury Buffet & Cocktail Lounge Jazz (108 BPM)
//   3F (floor 3): Energetic Future-Funk / Arcade & Esports Electro-Pop Groove (122 BPM)
//   4F (floor 4): Ultra-Serene Deep SPA Singing-Bowl & Fireside Ambient Pad (58 BPM)

const FLOOR_BPMS = {
  1: 66,
  2: 108,
  3: 122,
  4: 58
};

export class QuShuiAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.masterGain = null;
    this.noiseBuf = null;
    this.currentFloor = null;
    this.stepAccum = 0;
    this.stepIndex = 0;
  }

  _ensureNodes() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx) return null;
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(ctx.destination);

      const len = ctx.sampleRate;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  _tone(ctx, time, freq, dur, type = 'sine', gainVal = 0.08, cutoff = 2200, attack = 0.015) {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(220, cutoff * 0.35), time + dur);
    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(gainVal, time + attack);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  _kick(ctx, time, punch = 130, endFreq = 44, dur = 0.2, gainVal = 0.28) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punch, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.06);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _hat(ctx, time, dur = 0.04, gainVal = 0.055, hpFreq = 6800) {
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = hpFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  _triggerStep(floor, step) {
    const ctx = this._ensureNodes();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.012;
    const s16 = step % 16;
    const bar = Math.floor(step / 16) % 4;

    if (floor === 1) {
      // 1F 迎宾与汤泉区: Zen Chinese Pentatonic Guzheng (D Major Pentatonic: D4, E4, F#4, A4, B4, D5, E5, F#5)
      const penta = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
      const pattern = [0, -1, 3, -1, 4, 5, -1, 3, 2, -1, 4, -1, 5, 7, -1, 4];
      const idx = pattern[(s16 + bar * 2) % 16];
      if (idx >= 0) {
        const f = penta[idx];
        // Plucked guzheng string (triangle + bright harmonic ping)
        this._tone(ctx, now, f, 1.35, 'triangle', 0.085, 2400, 0.008);
        this._tone(ctx, now, f * 2, 0.45, 'sine', 0.032, 3400, 0.005);
      }
      // Soft bamboo-flute / warm Zen pad bloom on bar downbeat
      if (s16 === 0) {
        const roots = [146.83, 164.81, 185.0, 220.0];
        this._tone(ctx, now, roots[bar], 3.2, 'sine', 0.06, 680, 0.45);
        this._tone(ctx, now, roots[bar] * 1.5, 3.0, 'sine', 0.04, 920, 0.55);
      }
    } else if (floor === 2) {
      // 2F 环球美食与社交层: Chic Bossa Nova / Luxury Buffet Lounge Jazz (108 BPM)
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 293.66, 349.23]  // G7
      ];
      const bassNotes = [130.81, 110.0, 146.83, 98.0];
      // Classic Bossa Nova syncopated Rhodes chord rhythm
      if (s16 === 0 || s16 === 3 || s16 === 6 || s16 === 10 || s16 === 12) {
        for (const f of chords[bar]) {
          this._tone(ctx, now, f, 0.48, 'sine', 0.04, 1450, 0.014);
        }
      }
      if (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 14) {
        this._tone(ctx, now, bassNotes[bar], 0.42, 'triangle', 0.1, 460, 0.015);
      }
      if (s16 % 2 === 0) this._hat(ctx, now, 0.032, 0.038, 7600);
      // Light breezy vibraphone melody
      const mel = [523.25, 0, 0, 659.25, 0, 587.33, 0, 0, 493.88, 0, 523.25, 0, 659.25, 0, 783.99, 0];
      if (mel[s16] > 0) {
        this._tone(ctx, now, mel[s16], 0.55, 'sine', 0.055, 2800, 0.01);
      }
    } else if (floor === 3) {
      // 3F 电竞潮玩与主题汗蒸层: Energetic Future-Funk / Arcade Electro-Pop (122 BPM)
      if (s16 % 4 === 0) this._kick(ctx, now, 145, 44, 0.19, 0.34);
      if (s16 === 4 || s16 === 12) this._hat(ctx, now, 0.1, 0.11, 2200);
      if (s16 % 2 === 1) this._hat(ctx, now, 0.035, 0.06, 7400);

      const bassRoots = [110.0, 87.31, 98.0, 130.81]; // A - F - G - C
      if (s16 % 2 === 0) {
        const oct = s16 % 4 === 2 ? 2 : 1;
        this._tone(ctx, now, bassRoots[bar] * oct, 0.14, 'sawtooth', 0.085, 880, 0.008);
      }
      // Bright playful arcade synth arpeggio
      const arp = [440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25];
      if (s16 % 2 === 0 || s16 === 7 || s16 === 15) {
        this._tone(ctx, now, arp[(s16 + bar) % arp.length], 0.16, 'triangle', 0.062, 2600, 0.008);
      }
    } else if (floor === 4) {
      // 4F 奢华SPA、影院足道与篝火露台: Ultra-Serene Deep Singing-Bowl & Warm Ambient Pad (58 BPM)
      const pads = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [130.81, 196.0, 246.94, 329.63], // Cmaj7
        [146.83, 220.0, 261.63, 349.23], // Dm7
        [164.81, 196.0, 246.94, 293.66]  // Em7
      ];
      if (s16 === 0) {
        for (const f of pads[bar]) {
          this._tone(ctx, now, f, 3.8, 'sine', 0.036, 720, 0.75);
        }
      }
      // Soft Tibetan singing-bowl harmonic bell chime on beat 1 & 3
      if (s16 === 0 || s16 === 8) {
        const bowl = [523.25, 659.25, 587.33, 783.99][(bar + (s16 === 8 ? 1 : 0)) % 4];
        this._tone(ctx, now, bowl, 2.8, 'sine', 0.048, 2200, 0.04);
        this._tone(ctx, now, bowl * 2.005, 1.8, 'sine', 0.018, 2600, 0.05);
      }
    } else if (floor === -1) {
      // Secret B1 Private VIP Suites: Hushed Velvety Midnight Ambient Drone (54 BPM)
      const pads = [
        [110.0, 164.81, 220.0, 261.63], // Am9
        [98.0, 146.83, 196.0, 246.94],  // G6
        [87.31, 130.81, 174.61, 220.0], // Fmaj7
        [82.41, 123.47, 164.81, 196.0]  // Em7
      ];
      if (s16 === 0) {
        for (const f of pads[bar]) {
          this._tone(ctx, now, f, 4.2, 'sine', 0.032, 480, 0.9);
        }
      }
      if (s16 === 8) {
        this._tone(ctx, now, [329.63, 293.66, 261.63, 246.94][bar], 2.2, 'triangle', 0.025, 920, 0.08);
      }
    }
  }

  update(dt, floorNum, suppressForDiva = false) {
    const ctx = this._ensureNodes();
    if (!ctx) return;

    if (!this.soundEngine?.enabled || suppressForDiva || !floorNum) {
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
      if (!floorNum) this.currentFloor = null;
      return;
    }

    const targetGain = floorNum === 4 ? 0.56 : floorNum === 3 ? 0.5 : 0.6;
    this.masterGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.22);

    if (this.currentFloor !== floorNum) {
      this.currentFloor = floorNum;
      this.stepAccum = 0;
    }

    const bpm = FLOOR_BPMS[floorNum] || 84;
    const stepDur = 60 / bpm / 4;
    this.stepAccum += dt;
    if (this.stepAccum >= stepDur) {
      this.stepAccum %= stepDur;
      this._triggerStep(floorNum, this.stepIndex++);
    }
  }
}
