// Elegant Luxury Department Store Ambient Music Engine for Shanghai New World Daimaru (1F)
// Synthesizes a refined impressionist piano & chamber strings waltz (Debussy / Satie / Ginza salon feel)
// routed through a procedural marble-atrium stereo hall reverb with smooth spatial entrance fade.

const TEMPO_BPM = 78; // Graceful, unhurried luxury waltz tempo (3/4, eighth-note grid)

// 8-bar romantic chord progression in Eb Major (frequencies in Hz)
// Bar 0: Ebmaj9 | Bar 1: Cm9 | Bar 2: Fm9 | Bar 3: Bb13sus4 -> Bb7
// Bar 4: Gm7    | Bar 5: Cm9 | Bar 6: Abmaj7 | Bar 7: Bb9sus4
const PROGRESSION = [
  {
    bass: 155.56, // Eb3
    pad: [233.08, 293.66, 349.23, 392.0], // Bb3, D4, F4, G4
    arp: [311.13, 392.0, 466.16, 587.33, 698.46, 587.33], // Eb4 G4 Bb4 D5 F5 D5
    melodyA: [932.33, null, 783.99, 698.46, null, 622.25], // Bb5 - G5 F5 - Eb5
    melodyB: [1174.66, null, 932.33, null, 783.99, 698.46] // D6 - Bb5 - G5 F5
  },
  {
    bass: 130.81, // C3
    pad: [196.0, 233.08, 293.66, 311.13], // G3, Bb3, D4, Eb4
    arp: [261.63, 311.13, 392.0, 466.16, 587.33, 466.16], // C4 Eb4 G4 Bb4 D5 Bb4
    melodyA: [783.99, null, null, 698.46, 622.25, null], // G5 - - F5 Eb5 -
    melodyB: [932.33, 783.99, null, 698.46, null, 622.25] // Bb5 G5 - F5 - Eb5
  },
  {
    bass: 174.61, // F3
    pad: [207.65, 261.63, 311.13, 392.0], // Ab3, C4, Eb4, G4
    arp: [349.23, 415.3, 523.25, 622.25, 783.99, 622.25], // F4 Ab4 C5 Eb5 G5 Eb5
    melodyA: [830.61, null, 783.99, 698.46, null, 622.25], // Ab5 - G5 F5 - Eb5
    melodyB: [1046.5, null, 830.61, 783.99, null, 698.46] // C6 - Ab5 G5 - F5
  },
  {
    bass: 116.54, // Bb2
    pad: [207.65, 261.63, 293.66, 349.23], // Ab3, C4, D4, F4
    arp: [233.08, 349.23, 415.3, 523.25, 587.33, 523.25], // Bb3 F4 Ab4 C5 D5 C5
    melodyA: [698.46, null, null, 587.33, null, null], // F5 - - D5 - -
    melodyB: [783.99, null, 698.46, null, 587.33, 622.25] // G5 - F5 - D5 Eb5
  },
  {
    bass: 196.0, // G3
    pad: [233.08, 293.66, 349.23, 466.16], // Bb3, D4, F4, Bb4
    arp: [293.66, 392.0, 466.16, 587.33, 698.46, 587.33], // D4 G4 Bb4 D5 F5 D5
    melodyA: [932.33, null, 783.99, null, 698.46, 783.99], // Bb5 - G5 - F5 G5
    melodyB: [1174.66, 1046.5, null, 932.33, null, 783.99] // D6 C6 - Bb5 - G5
  },
  {
    bass: 130.81, // C3
    pad: [196.0, 233.08, 293.66, 311.13], // G3, Bb3, D4, Eb4
    arp: [261.63, 392.0, 466.16, 587.33, 622.25, 466.16], // C4 G4 Bb4 D5 Eb5 Bb4
    melodyA: [622.25, null, 698.46, 783.99, null, null], // Eb5 - F5 G5 - -
    melodyB: [932.33, null, 783.99, 698.46, null, 622.25] // Bb5 - G5 F5 - Eb5
  },
  {
    bass: 103.83, // Ab2
    pad: [207.65, 261.63, 311.13, 392.0], // Ab3, C4, Eb4, G4
    arp: [207.65, 311.13, 392.0, 523.25, 622.25, 523.25], // Ab3 Eb4 G4 C5 Eb5 C5
    melodyA: [830.61, null, 783.99, 622.25, null, 523.25], // Ab5 - G5 Eb5 - C5
    melodyB: [1046.5, null, 932.33, 830.61, null, 783.99] // C6 - Bb5 Ab5 - G5
  },
  {
    bass: 116.54, // Bb2
    pad: [207.65, 261.63, 311.13, 349.23], // Ab3, C4, Eb4, F4
    arp: [233.08, 311.13, 349.23, 466.16, 587.33, 466.16], // Bb3 Eb4 F4 Bb4 D5 Bb4
    melodyA: [698.46, null, 622.25, 587.33, null, null], // F5 - Eb5 D5 - -
    melodyB: [783.99, null, 698.46, null, 587.33, null] // G5 - F5 - D5 -
  }
];

export class DaimaruAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.masterGain = null;
    this.spatialFilter = null;
    this.dryBus = null;
    this.wetBus = null;
    this.stepAccum = 0;
    this.stepIndex = 0;
  }

  _buildHallImpulse(ctx, seconds = 2.3, decay = 2.8) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        // Softly filtered noise tail for warm marble atrium acoustics
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env * 0.65;
      }
    }
    return buf;
  }

  _ensureNodes() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx) return null;
    if (!this.masterGain) {
      const master = ctx.createGain();
      master.gain.value = 0;

      const spatialFilter = ctx.createBiquadFilter();
      spatialFilter.type = 'lowpass';
      spatialFilter.frequency.value = 14000;
      spatialFilter.Q.value = 0.6;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.72;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.42;

      const convolver = ctx.createConvolver();
      convolver.buffer = this._buildHallImpulse(ctx);

      dryBus.connect(spatialFilter);
      wetBus.connect(convolver);
      convolver.connect(spatialFilter);
      spatialFilter.connect(master);
      master.connect(ctx.destination);

      this.masterGain = master;
      this.spatialFilter = spatialFilter;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
    }
    return ctx;
  }

  // Warm concert grand piano / celesta-like bell-piano voice
  _pianoNote(ctx, time, freq, dur = 1.6, velocity = 0.085, bright = 1.0) {
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5200, freq * 5.2 * bright), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.45), time + dur);

    // Fundamental (sine) + gentle 2nd harmonic (triangle) for rich wooden piano warmth
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, time);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 2, time);
    const g2 = ctx.createGain();
    g2.gain.value = 0.16 * bright;

    // Soft hammer transient (3rd harmonic ping that decays rapidly)
    const o3 = ctx.createOscillator();
    o3.type = 'sine';
    o3.frequency.setValueAtTime(freq * 3, time);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.055 * bright, time);
    g3.gain.exponentialRampToValueAtTime(0.0005, time + 0.14);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(velocity, time + 0.014);
    g.gain.exponentialRampToValueAtTime(velocity * 0.36, time + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    o1.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    o3.connect(g3);
    g3.connect(lp);
    lp.connect(g);
    g.connect(this.dryBus);
    g.connect(this.wetBus);

    o1.start(time);
    o2.start(time);
    o3.start(time);
    const stopAt = time + dur + 0.05;
    o1.stop(stopAt);
    o2.stop(stopAt);
    o3.stop(stopAt);
  }

  // Silky chamber strings pad that blooms smoothly under each bar
  _stringPad(ctx, time, freqs, dur = 2.6, gainVal = 0.022) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(720, time);
    lp.frequency.linearRampToValueAtTime(1180, time + dur * 0.45);
    lp.frequency.linearRampToValueAtTime(680, time + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainVal, time + 0.55);
    env.gain.setValueAtTime(gainVal * 0.92, time + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0004, time + dur);

    lp.connect(env);
    env.connect(this.dryBus);
    env.connect(this.wetBus);

    for (const f of freqs) {
      for (const detune of [-4.5, 4.5]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, time);
        osc.detune.setValueAtTime(detune, time);
        osc.connect(lp);
        osc.start(time);
        osc.stop(time + dur + 0.06);
      }
    }
  }

  // Warm cello / upright bass foundation note
  _bassNote(ctx, time, freq, dur = 1.9, gainVal = 0.075) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, time);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.dryBus);
    g.connect(this.wetBus);

    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  _triggerStep(step) {
    const ctx = this._ensureNodes();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime + 0.015;
    // 6 eighth-note steps per 3/4 waltz bar
    const s6 = step % 6;
    const totalBar = Math.floor(step / 6);
    const bar = totalBar % PROGRESSION.length;
    const isPhraseB = Math.floor(totalBar / PROGRESSION.length) % 2 === 1;
    const chord = PROGRESSION[bar];
    const barDur = (60 / TEMPO_BPM) * 3;

    // 1. Downbeat warm cello bass & lush chamber string pad
    if (s6 === 0) {
      this._bassNote(ctx, now, chord.bass, barDur * 0.92, 0.072);
      this._stringPad(ctx, now, chord.pad, barDur * 1.06, 0.018);
    }

    // 2. Flowing impressionist piano arpeggio (gentle rubato velocity contour)
    const arpFreq = chord.arp[s6];
    if (arpFreq) {
      const accent = s6 === 0 ? 1.0 : s6 === 3 ? 0.84 : 0.66;
      const microJitter = s6 === 0 ? 0 : 0.006;
      this._pianoNote(ctx, now + microJitter, arpFreq, 1.45, 0.052 * accent, 0.92);
    }

    // 3. Lyrical upper-register salon piano melody (alternates Phrase A / Phrase B every 8 bars)
    const melodyLine = isPhraseB ? chord.melodyB : chord.melodyA;
    const melFreq = melodyLine[s6];
    if (melFreq) {
      const vel = s6 === 0 ? 0.072 : 0.058;
      this._pianoNote(ctx, now + 0.008, melFreq, 1.95, vel, 1.12);
    }
  }

  update(dt, isInside, distToEntrance, suppressForDiva = false) {
    const ctx = this._ensureNodes();
    if (!ctx) return;

    if (!this.soundEngine?.enabled || suppressForDiva) {
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
      return;
    }

    let targetGain = 0;
    let targetCutoff = 14000;

    if (isInside) {
      targetGain = 0.62;
      targetCutoff = 14000;
    } else if (distToEntrance < 24) {
      // Gentle muffled luxury music drifting out of the Nanjing Rd entrance
      const ratio = 1 - distToEntrance / 24;
      targetGain = ratio * ratio * 0.2;
      targetCutoff = 900 + ratio * 2400;
    }

    this.masterGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.22);
    this.spatialFilter.frequency.setTargetAtTime(targetCutoff, ctx.currentTime, 0.2);

    if (targetGain < 0.004) return;

    // 3/4 waltz eighth-note step duration
    const stepDur = 60 / TEMPO_BPM / 2;
    this.stepAccum += dt;
    if (this.stepAccum >= stepDur) {
      this.stepAccum %= stepDur;
      this._triggerStep(this.stepIndex++);
    }
  }
}
