// Floor-Reactive Procedural Web Audio Club Music Engine for Club Gemini
// Synthesizes 6 distinct spatial soundtracks based on the player's live floor/zone:
//   1F 'lounge'   : Warm Rhodes Jazz-Lounge Chords (92 BPM)
//   2F 'disco'    : Upbeat Gay Club Disco-House Groove (126 BPM)
//   3F 'darkroom' : Uplifting 138 BPM Trance — Rolling Bassline & Euphoric Supersaw Arp!
//   4F 'melodic'  : Afterlife-Style Driving Melodic Techno Arp & Rolling Bass (124 BPM)
//   5F 'hard'     : Berlin-Style Industrial Hard Techno Pounding Kick & Acid Stab (148 BPM)
//   5F 'pop'      : Real Looping Vocal Track "./songs/badboy.mp3" w/ Live Web Audio FFT Beat Sync!

const ZONE_BPMS = {
  basement: 132,
  lounge: 92,
  disco: 126,
  darkroom: 138,
  melodic: 124,
  hard: 148,
  pop: 118
};

export class ClubAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.masterGain = null;
    this.noiseBuf = null;
    this.currentZone = null;
    this.stepAccum = 0;
    this.stepIndex = 0;
    this.beatEnergy = 0;

    // 5F Sky Terrace real looping MP3 track (./songs/badboy.mp3) + live FFT analyser!
    this.terraceAudio = null;
    this.terraceGain = null;
    this.terraceAnalyser = null;
    this.terraceFreq = null;
    this.terraceActive = false;
    this.terraceFadeTimer = 0;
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

  _ensureTerraceAudio(ctx) {
    if (this.terraceAudio) return;
    const audio = new Audio('./songs/badboy.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';

    const src = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);

    this.terraceAudio = audio;
    this.terraceAnalyser = analyser;
    this.terraceFreq = new Uint8Array(analyser.frequencyBinCount);
    this.terraceGain = gain;
  }

  _kick(ctx, time, punch = 150, endFreq = 42, dur = 0.22, gainVal = 0.45, hard = false) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = hard ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(punch, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + (hard ? 0.09 : 0.06));
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    if (hard) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, time);
      lp.frequency.exponentialRampToValueAtTime(140, time + dur);
      osc.connect(lp);
      lp.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _hat(ctx, time, dur = 0.055, gainVal = 0.12, hpFreq = 6500) {
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = hpFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  _note(ctx, time, freq, dur, type = 'triangle', gainVal = 0.14, cutoff = 1800) {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.28), time + dur);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _triggerStep(zone, step) {
    const ctx = this._ensureNodes();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.01;
    const s16 = step % 16;
    const bar = Math.floor(step / 16) % 4;

    if (zone === 'basement') {
      // B1 暗红皮革地下室: Berlin Underground Dark Techno (132 BPM) — Deep Sub Rumble Kick + Hypnotic Industrial Lead!
      if (s16 % 4 === 0) {
        this._kick(ctx, now, 132, 34, 0.28, 0.56, true);
        this.beatEnergy = 1.0;
      } else if (s16 % 4 === 2 || s16 % 4 === 3) {
        // Dark cavernous techno sub-bass rumble tail
        this._note(ctx, now, 43.65, 0.13, 'sine', 0.16, 150);
      }
      // Crisp metallic off-beat hat & industrial percussion tick
      if (s16 % 4 === 2) this._hat(ctx, now, 0.065, 0.13, 6200);
      if (s16 % 2 === 1) this._hat(ctx, now, 0.025, 0.055, 8800);
      if (s16 === 4 || s16 === 12) this._hat(ctx, now, 0.08, 0.11, 2100);

      // Hypnotic Phrygian/tritone dark techno modular sequence (F2 / F#2 / B2 / C3)
      const seq = [87.31, 0, 92.5, 87.31, 0, 123.47, 87.31, 0, 92.5, 0, 130.81, 87.31, 0, 92.5, 116.54, 0];
      const f = seq[s16];
      if (f > 0) {
        const darkCutoff = 480 + Math.sin(step * 0.14) * 320 + (s16 % 4 === 2 ? 280 : 0);
        this._note(ctx, now, f * 2, 0.14, 'sawtooth', 0.11, darkCutoff);
      }
      // Brooding dark warehouse drone chord on bar 0 & 2
      if (s16 === 0 && bar % 2 === 0) {
        this._note(ctx, now, 87.31, 1.5, 'sawtooth', 0.048, 340);
        this._note(ctx, now, 92.5, 1.5, 'triangle', 0.036, 420);
      }
    } else if (zone === 'lounge') {
      // 1F 清吧: Smooth Warm Jazz-Lounge Rhodes Chords & Brushed Shaker
      const chords = [
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23], // G7
        [164.81, 196.0, 246.94, 293.66]  // Em7
      ];
      if (s16 === 0 || s16 === 10) {
        const ch = chords[bar];
        for (const f of ch) this._note(ctx, now, f, 0.85, 'sine', 0.055, 1100);
        this.beatEnergy = 0.55;
      }
      if (s16 === 0 || s16 === 8) this._kick(ctx, now, 95, 45, 0.16, 0.16, false);
      if (s16 % 4 === 2) this._hat(ctx, now, 0.04, 0.04, 7200);
    } else if (zone === 'disco') {
      // 2F 蹦迪舞池: Upbeat Disco-House Four-on-the-Floor + Funky Octave Bass + Synth Stab
      if (s16 % 4 === 0) {
        this._kick(ctx, now, 155, 46, 0.2, 0.42, false);
        this.beatEnergy = 1.0;
      }
      if (s16 % 4 === 2) this._hat(ctx, now, 0.07, 0.11, 6800);
      if (s16 === 4 || s16 === 12) this._hat(ctx, now, 0.11, 0.18, 2200); // clap
      const bassRoots = [110, 130.81, 146.83, 123.47];
      const root = bassRoots[bar];
      const bassFreq = s16 % 2 === 0 ? root : root * 2;
      if (s16 % 2 === 1 || s16 % 4 === 0) {
        this._note(ctx, now, bassFreq, 0.14, 'sawtooth', 0.13, 950);
      }
      const discoLead = [440, 523.25, 587.33, 659.25, 587.33, 523.25, 440, 392];
      if (s16 % 2 === 0) {
        this._note(ctx, now, discoLead[(s16 / 2 + bar) % discoLead.length], 0.16, 'triangle', 0.08, 2800);
      }
    } else if (zone === 'darkroom') {
      // 3F 迷宫暗室: 138 BPM Uplifting / Euphoric Trance (4/4 Punchy Kick + Rolling 16th Bass + Supersaw Arp!)
      if (s16 % 4 === 0) {
        this._kick(ctx, now, 168, 44, 0.19, 0.44, false);
        this.beatEnergy = 1.0;
      }
      if (s16 % 4 === 2) this._hat(ctx, now, 0.085, 0.13, 7600); // classic offbeat Trance open hat
      if (s16 % 2 === 1) this._hat(ctx, now, 0.032, 0.055, 8600);
      if (s16 === 4 || s16 === 12) this._hat(ctx, now, 0.095, 0.15, 2400); // crisp Trance clap

      // Classic Uplifting Trance progression: Am -> F -> C -> G
      const tranceRoots = [110.0, 87.31, 130.81, 98.0];
      const root = tranceRoots[bar];
      // Rolling 16th-note Trance bassline pumping between kicks!
      if (s16 % 4 !== 0) {
        const bFreq = s16 % 4 === 2 ? root * 2 : root;
        this._note(ctx, now, bFreq, 0.11, 'sawtooth', 0.14, 980 + (s16 % 4) * 320);
      }

      // Euphoric Supersaw-style Trance Pluck & Arpeggio Lead (dual slightly detuned oscillators!)
      const arps = [
        [440.0, 523.25, 659.25, 880.0, 659.25, 523.25, 659.25, 783.99], // Am
        [349.23, 440.0, 523.25, 698.46, 523.25, 440.0, 523.25, 659.25], // F
        [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 880.0], // C
        [392.0, 493.88, 587.33, 783.99, 587.33, 493.88, 587.33, 659.25]  // G
      ];
      const leadNote = arps[bar][s16 % 8];
      const sweepCutoff = 1900 + Math.sin(step * 0.18) * 1400;
      this._note(ctx, now, leadNote, 0.16, 'sawtooth', 0.068, sweepCutoff);
      this._note(ctx, now, leadNote * 1.006, 0.16, 'sawtooth', 0.058, sweepCutoff * 0.92);

      // Soaring airy Trance pad chord on bar downbeat
      if (s16 === 0) {
        this._note(ctx, now, root * 2, 1.35, 'triangle', 0.055, 1600);
        this._note(ctx, now, arps[bar][2], 1.35, 'sine', 0.045, 2200);
      }
    } else if (zone === 'melodic') {
      // 4F Melodic Techno: Driving Rolling 16th Saw Bass + Emotional Afterlife Arp!
      if (s16 % 4 === 0) {
        this._kick(ctx, now, 165, 42, 0.22, 0.44, false);
        this.beatEnergy = 1.0;
      }
      if (s16 % 4 === 2) this._hat(ctx, now, 0.08, 0.12, 7400);
      // Rolling 16th-note minor bassline (D minor -> Bb -> C -> A)
      const roots = [73.42, 58.27, 65.41, 55.0];
      const r = roots[bar];
      if (s16 % 4 !== 0) {
        this._note(ctx, now, r * 2, 0.11, 'sawtooth', 0.14, 720 + (s16 % 4) * 260);
      }
      // Hypnotic Melodic Techno lead arpeggio
      const arp = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 440.0];
      const f = arp[(s16 + bar * 2) % arp.length];
      this._note(ctx, now, f, 0.18, 'sawtooth', 0.085, 1650 + Math.sin(step * 0.25) * 900);
    } else if (zone === 'hard') {
      // 5F Hard Techno: 148 BPM Industrial Pounding Distorted Kick + Metallic Hats & Rave Acid Stab!
      if (s16 % 4 === 0) {
        this._kick(ctx, now, 195, 38, 0.23, 0.56, true);
        this.beatEnergy = 1.0;
      }
      if (s16 % 2 === 1) this._hat(ctx, now, 0.045, 0.15, 5200);
      if (s16 === 2 || s16 === 6 || s16 === 10 || s16 === 14) {
        this._hat(ctx, now, 0.09, 0.17, 3600);
      }
      // Aggressive resonant rave stab
      const stabPattern = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1];
      if (stabPattern[s16]) {
        const f = bar % 2 === 0 ? 110 : 116.54; // dark Phrygian tension!
        this._note(ctx, now, f * 2, 0.095, 'sawtooth', 0.14, 2400);
      }
    } else if (zone === 'pop') {
      // 5F 露台现场流行音乐表演: Bright Upbeat Live Pop Chords + Catchy Vocal-Synth Melody!
      if (s16 === 0 || s16 === 6 || s16 === 8) {
        this._kick(ctx, now, 138, 48, 0.17, 0.32, false);
        this.beatEnergy = 0.85;
      }
      if (s16 === 4 || s16 === 12) this._hat(ctx, now, 0.12, 0.16, 1900); // crisp pop snare
      if (s16 % 2 === 0) this._hat(ctx, now, 0.035, 0.06, 7800);
      // Iconic Pop I - V - vi - IV progression (C - G - Am - F)
      const popChords = [
        [261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63]
      ];
      if (s16 === 0 || s16 === 6 || s16 === 12) {
        for (const f of popChords[bar]) this._note(ctx, now, f, 0.34, 'triangle', 0.06, 2400);
      }
      // Catchy live Pop melody lead
      const popMel = [
        523.25, 0, 587.33, 659.25, 0, 783.99, 659.25, 0,
        587.33, 0, 523.25, 440.0, 0, 523.25, 587.33, 0
      ];
      if (popMel[s16] > 0) {
        this._note(ctx, now, popMel[s16], 0.24, 'sine', 0.11, 3600);
      }
    }
  }

  update(dt, zoneId, distToClub, suppressForDiva = false) {
    this.beatEnergy = Math.max(0, this.beatEnergy - dt * 3.4);

    const ctx = this._ensureNodes();
    if (!ctx || !this.soundEngine?.enabled) {
      if (this.terraceGain && ctx) {
        this.terraceGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      }
      if (this.terraceAudio && !this.terraceAudio.paused) {
        this.terraceAudio.pause();
      }
      return this.beatEnergy;
    }

    const wantTerraceTrack = !suppressForDiva && zoneId === 'pop';

    // Handle 5F Open-Air Terrace real looping MP3 ("Bad Boy") with smooth crossfade & live FFT beat!
    if (wantTerraceTrack) {
      this._ensureTerraceAudio(ctx);
      if (ctx.state === 'suspended') ctx.resume();
      if (this.terraceAudio.paused) {
        this.terraceAudio.play().catch(() => {});
      }
      this.terraceGain.gain.setTargetAtTime(0.88, ctx.currentTime, 0.18);
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
      this.terraceActive = true;
      this.terraceFadeTimer = 0.6;

      if (this.terraceAnalyser && this.terraceFreq) {
        this.terraceAnalyser.getByteFrequencyData(this.terraceFreq);
        let bassSum = 0;
        for (let i = 1; i <= 10; i++) bassSum += this.terraceFreq[i];
        this.beatEnergy = Math.min(1, bassSum / (10 * 190));
      }
      return this.beatEnergy;
    }

    // Fade out & pause 5F terrace MP3 cleanly when stepping away from the terrace
    if (this.terraceAudio && this.terraceGain) {
      this.terraceGain.gain.setTargetAtTime(0, ctx.currentTime, 0.16);
      if (this.terraceActive) {
        this.terraceFadeTimer -= dt;
        if (this.terraceFadeTimer <= 0) {
          this.terraceAudio.pause();
          this.terraceActive = false;
        }
      }
    }

    // Smooth spatial volume for Floors 1-4 & 5F Hard Techno procedural soundtracks!
    let targetGain = 0;
    if (!suppressForDiva) {
      if (zoneId) {
        targetGain = 0.55;
      } else if (distToClub < 48) {
        targetGain = Math.max(0, (1 - distToClub / 48) * 0.18);
      }
    }

    this.masterGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.16);

    const activeZone = zoneId || (distToClub < 48 ? 'disco' : null);
    if (!activeZone || targetGain < 0.005) {
      this.currentZone = null;
      return this.beatEnergy;
    }

    if (this.currentZone !== activeZone) {
      this.currentZone = activeZone;
      this.stepAccum = 0;
    }

    const bpm = ZONE_BPMS[activeZone] || 124;
    const stepDur = 60 / bpm / 4; // 16th note interval
    this.stepAccum += dt;
    if (this.stepAccum >= stepDur) {
      this.stepAccum %= stepDur;
      this._triggerStep(activeZone, this.stepIndex++);
    }

    return this.beatEnergy;
  }
}
