/**
 * Landmark Signature Indoor Music Engine:
 *   1. Shanghai Tower (1F Grand Lobby & 118F Top of Shanghai):
 *      Graceful, expressive Grand Concert Piano piece (lyrical arpeggios + soaring melody + warm hall reverb)
 *   2. W Shanghai - The Bund (W Living Room & WOOBAR®):
 *      Stylish, upbeat 122 BPM Deep House / Nu-Disco Electronic Groove (punchy kick, crisp hats, groovy synth bass & lush stabs)
 */
export class LandmarkLoungeAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.initialized = false;
    this.masterGain = null;
    this.reverbSend = null;
    this.activeVenue = null; // 'shanghai_tower' | 'w_hotel' | null
    this.stepTimer = 0;
    this.pianoStep = 0;
    this.wStep = 0;
    this.beachStep = 0;
    this.weddingStep = 0;
  }

  _initGraph() {
    if (this.initialized || !this.soundEngine?.ctx) return;
    const ctx = this.soundEngine.ctx;
    this.initialized = true;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.soundEngine.masterGain || ctx.destination);

    // Warm Stereo-Feel Hall Echo / Reverb bus for the grand piano & glossy W synth stabs
    const delayL = ctx.createDelay(0.6);
    delayL.delayTime.value = 0.28;
    const delayR = ctx.createDelay(0.6);
    delayR.delayTime.value = 0.41;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.36;

    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 1.0;
    this.reverbSend.connect(delayL);
    delayL.connect(lp);
    lp.connect(delayR);
    delayR.connect(fb);
    fb.connect(delayL);
    lp.connect(wetGain);
    delayR.connect(wetGain);
    wetGain.connect(this.masterGain);
  }

  _midiToHz(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // Expressive Grand Concert Piano Note (warm fundamental + gentle 2nd/3rd harmonics + hammer bloom)
  _playPianoNote(midi, dur = 1.6, vel = 0.24) {
    const ctx = this.soundEngine?.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freq = this._midiToHz(midi);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel, now + 0.014);
    env.gain.exponentialRampToValueAtTime(vel * 0.42, now + 0.28);
    env.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 6.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2.0), now + dur * 0.7);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    const g3 = ctx.createGain();
    g3.gain.value = 0.06;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);

    filter.connect(env);
    env.connect(this.masterGain);
    env.connect(this.reverbSend);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
    osc3.stop(now + dur + 0.05);
  }

  // Step the Shanghai Tower Lyrical Grand Piano Piece (F Major / Dm9 romantic architectural progression!)
  _stepShanghaiTowerPiano() {
    // 4-bar progression (32 eighth-note steps): Fmaj7 -> Dm9 -> Bbmaj7 -> C9sus4
    const chords = [
      [53, 60, 64, 69, 72], // Fmaj7
      [50, 57, 60, 64, 69], // Dm9
      [46, 53, 57, 62, 65], // Bbmaj7
      [48, 55, 60, 62, 67]  // C9sus4
    ];
    const melody = [
      77, 0, 76, 72, 74, 0, 72, 0,
      74, 0, 72, 69, 72, 0, 69, 0,
      74, 0, 77, 76, 74, 0, 72, 69,
      72, 0, 74, 76, 79, 0, 76, 0
    ];

    const step = this.pianoStep % 32;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;
    const ch = chords[bar];

    // Flowing left-hand broken arpeggio pattern
    const arpOrder = [0, 1, 2, 3, 4, 3, 2, 1];
    const lhNote = ch[arpOrder[beatInBar]];
    this._playPianoNote(lhNote, beatInBar === 0 ? 2.4 : 1.35, beatInBar === 0 ? 0.21 : 0.14);

    // Expressive right-hand lyrical melody
    const melNote = melody[step];
    if (melNote > 0) {
      this._playPianoNote(melNote, 1.9, 0.23);
    }
    this.pianoStep++;
  }

  // W Hotel 122 BPM Punchy Deep House / Nu-Disco Electronic Stepper!
  _stepWHotelElectronic() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const step = this.wStep % 32; // 16th notes across 2 bars

    // 1) Punchy 4-on-the-floor Deep House Kick (steps 0, 4, 8, 12, 16, 20, 24, 28)
    if (step % 4 === 0) {
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(145, now);
      kOsc.frequency.exponentialRampToValueAtTime(44, now + 0.11);
      kGain.gain.setValueAtTime(0.46, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      kOsc.connect(kGain);
      kGain.connect(this.masterGain);
      kOsc.start(now);
      kOsc.stop(now + 0.25);
    }

    // 2) Crisp Offbeat Hi-Hat (steps 2, 6, 10, 14, ...) + Snappy Clap on 2 & 4 (steps 4, 12, 20, 28)
    if (step % 2 === 0 && step % 4 !== 0) {
      const len = Math.floor(ctx.sampleRate * 0.055);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7200;
      const hg = ctx.createGain();
      hg.gain.value = 0.15;
      src.connect(hp);
      hp.connect(hg);
      hg.connect(this.masterGain);
      src.start(now);
    }
    if (step % 8 === 4) {
      const len = Math.floor(ctx.sampleRate * 0.11);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 1.4;
      const cg = ctx.createGain();
      cg.gain.value = 0.22;
      src.connect(bp);
      bp.connect(cg);
      cg.connect(this.masterGain);
      cg.connect(this.reverbSend);
      src.start(now);
    }

    // 3) Funky Syncopated Electronic Synth Bassline (Am -> F -> Dm -> Em)
    const bassPattern = [
      45, 0, 0, 45, 0, 48, 0, 45,
      41, 0, 0, 41, 0, 45, 0, 41,
      38, 0, 0, 38, 0, 41, 0, 43,
      40, 0, 43, 0, 45, 0, 43, 0
    ];
    const bNote = bassPattern[step];
    if (bNote > 0) {
      const bOsc = ctx.createOscillator();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(this._midiToHz(bNote), now);
      const bf = ctx.createBiquadFilter();
      bf.type = 'lowpass';
      bf.frequency.setValueAtTime(920, now);
      bf.frequency.exponentialRampToValueAtTime(220, now + 0.19);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.24, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      bOsc.connect(bf);
      bf.connect(bg);
      bg.connect(this.masterGain);
      bOsc.start(now);
      bOsc.stop(now + 0.22);
    }

    // 4) Glossy Filtered Deep-House Synth Chord Stabs + Sparkling Electronic Arp Lead!
    if (step === 0 || step === 6 || step === 16 || step === 22) {
      const stabChords = [
        [69, 72, 76, 79], // Am7
        [65, 69, 72, 76], // Fmaj7
        [62, 65, 69, 72], // Dm7
        [64, 67, 71, 74]  // Em7
      ];
      const ch = stabChords[Math.floor(step / 8)];
      for (const n of ch) {
        const sOsc = ctx.createOscillator();
        sOsc.type = 'sawtooth';
        sOsc.frequency.setValueAtTime(this._midiToHz(n), now);
        const sf = ctx.createBiquadFilter();
        sf.type = 'lowpass';
        sf.frequency.setValueAtTime(2400, now);
        sf.frequency.exponentialRampToValueAtTime(650, now + 0.34);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.065, now);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
        sOsc.connect(sf);
        sf.connect(sg);
        sg.connect(this.masterGain);
        sg.connect(this.reverbSend);
        sOsc.start(now);
        sOsc.stop(now + 0.38);
      }
    }

    // Shimmering high electronic pluck arpeggio
    const arpNotes = [81, 0, 84, 0, 88, 84, 0, 79, 81, 0, 86, 0, 84, 0, 79, 76];
    const aNote = arpNotes[step % 16];
    if (aNote > 0) {
      const aOsc = ctx.createOscillator();
      aOsc.type = 'triangle';
      aOsc.frequency.setValueAtTime(this._midiToHz(aNote), now);
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.085, now);
      ag.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      aOsc.connect(ag);
      ag.connect(this.masterGain);
      ag.connect(this.reverbSend);
      aOsc.start(now);
      aOsc.stop(now + 0.18);
    }

    this.wStep++;
  }

  // Sunny 114 BPM Tropical House / Miami Beach Club Balearic Groove (marimba plucks + sunset Maj7 pads + soft kick)
  _stepMiamiBeachTropical() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const step = this.beachStep % 32;

    // 1) Warm laid-back tropical kick on quarter beats
    if (step % 4 === 0) {
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(118, now);
      kOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      kGain.gain.setValueAtTime(0.32, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      kOsc.connect(kGain);
      kGain.connect(this.masterGain);
      kOsc.start(now);
      kOsc.stop(now + 0.26);
    }

    // 2) Tropical marimba / steel-pan syncopated melody (Fmaj7 -> G6 -> Em7 -> Am7)
    const marimbaNotes = [
      72, 0, 76, 79, 0, 76, 72, 0,
      74, 0, 79, 81, 0, 79, 74, 0,
      71, 0, 76, 79, 0, 76, 71, 0,
      72, 0, 76, 81, 0, 79, 76, 0
    ];
    const mNote = marimbaNotes[step];
    if (mNote > 0) {
      const mOsc = ctx.createOscillator();
      mOsc.type = 'sine';
      mOsc.frequency.setValueAtTime(this._midiToHz(mNote), now);
      const mHarm = ctx.createOscillator();
      mHarm.type = 'triangle';
      mHarm.frequency.setValueAtTime(this._midiToHz(mNote) * 2.0, now);
      const mGain = ctx.createGain();
      mGain.gain.setValueAtTime(0.0001, now);
      mGain.gain.linearRampToValueAtTime(0.16, now + 0.008);
      mGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      const hGain = ctx.createGain();
      hGain.gain.value = 0.24;
      mOsc.connect(mGain);
      mHarm.connect(hGain);
      hGain.connect(mGain);
      mGain.connect(this.masterGain);
      mGain.connect(this.reverbSend);
      mOsc.start(now);
      mHarm.start(now);
      mOsc.stop(now + 0.3);
      mHarm.stop(now + 0.3);
    }

    // 3) Lush sunset beach chords on every bar
    if (step % 8 === 0) {
      const chords = [
        [53, 60, 64, 69], // Fmaj7
        [55, 62, 67, 71], // G6
        [52, 59, 64, 67], // Em7
        [57, 64, 67, 72]  // Am7
      ];
      const ch = chords[Math.floor(step / 8)];
      for (const n of ch) {
        const pOsc = ctx.createOscillator();
        pOsc.type = 'triangle';
        pOsc.frequency.setValueAtTime(this._midiToHz(n), now);
        const pf = ctx.createBiquadFilter();
        pf.type = 'lowpass';
        pf.frequency.value = 1350;
        const pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, now);
        pg.gain.linearRampToValueAtTime(0.055, now + 0.14);
        pg.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
        pOsc.connect(pf);
        pf.connect(pg);
        pg.connect(this.masterGain);
        pg.connect(this.reverbSend);
        pOsc.start(now);
        pOsc.stop(now + 1.1);
      }
    }

    this.beachStep++;
  }

  // Romantic & Joyful Grand Wedding March (《婚礼进行曲》: Wagner Bridal Chorus + Mendelssohn Fanfare!)
  _stepWeddingMarch() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Iconic Wagner "Here Comes the Bride" (Bb Major) + Mendelssohn Wedding March melody in eighth-note steps!
    // MIDI: F4=65, Bb4=70, C5=72, D5=74, Eb5=75, F5=77, G5=79, A5=81
    const melody = [
      // Phrase 1: "Here comes the bride" (F - Bb - Bb - Bb)
      [65, 2], [70, 3], [70, 1], [70, 4], [0, 2],
      // Phrase 2: "All dressed in white" (F - C - A - Bb)
      [65, 2], [72, 3], [69, 1], [70, 4], [0, 2],
      // Phrase 3: Rising romantic arch (F - Bb - Eb - Eb - D - C - Bb - A - Bb - C)
      [65, 2], [70, 2], [75, 2], [75, 2], [74, 2], [72, 2], [70, 2], [69, 2], [70, 2], [72, 4], [0, 2],
      // Phrase 4: Joyful Mendelssohn Wedding March Fanfare (C - F - A - G - F - D - C)
      [65, 1], [65, 1], [65, 1], [70, 3], [74, 2], [74, 2], [74, 2], [77, 4], [74, 2], [72, 2], [70, 4], [0, 2]
    ];
    const chords = [
      [58, 62, 65], // Bb major
      [53, 57, 60], // F major
      [51, 55, 58], // Eb major
      [58, 62, 65]  // Bb major
    ];
    const [note, units] = melody[this.weddingStep % melody.length];
    const dur = units * 0.24;

    if (note > 0) {
      // Warm grand cathedral organ + romantic bell-piano blend
      this._playPianoNote(note, Math.max(0.55, dur * 1.15), 0.26);
      const oOsc = ctx.createOscillator();
      oOsc.type = 'triangle';
      oOsc.frequency.setValueAtTime(this._midiToHz(note), now);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.0001, now);
      oGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      oGain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.05);
      oOsc.connect(oGain);
      oGain.connect(this.masterGain);
      oGain.connect(this.reverbSend);
      oOsc.start(now);
      oOsc.stop(now + dur * 1.1);
    }

    // Lush warm orchestral string/organ accompaniment chord on phrase boundaries
    if (this.weddingStep % 4 === 0) {
      const ch = chords[Math.floor(this.weddingStep / 4) % chords.length];
      for (const cn of ch) {
        const cOsc = ctx.createOscillator();
        cOsc.type = 'sine';
        cOsc.frequency.setValueAtTime(this._midiToHz(cn), now);
        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.0001, now);
        cGain.gain.linearRampToValueAtTime(0.065, now + 0.12);
        cGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.6);
        cOsc.connect(cGain);
        cGain.connect(this.masterGain);
        cGain.connect(this.reverbSend);
        cOsc.start(now);
        cOsc.stop(now + 1.65);
      }
    }

    this.weddingStep++;
    return dur;
  }

  update(dt, stZone, wZone, mutedByDiva = false, beachZone = null) {
    const venue = stZone
      ? 'shanghai_tower'
      : wZone?.id === 'w_10_wedding'
        ? 'w_wedding_march'
        : wZone
          ? 'w_hotel'
          : beachZone
            ? 'miami_beach'
            : null;
    const ctx = this.soundEngine?.ctx;
    if (venue && ctx && this.soundEngine.enabled) {
      this._initGraph();
    }

    if (this.masterGain && ctx) {
      const baseVol =
        venue === 'miami_beach'
          ? beachZone?.id === 'beach_club'
            ? 0.62
            : 0.36
          : venue === 'w_wedding_march'
            ? 0.64
            : 0.58;
      const target = venue && this.soundEngine.enabled && !mutedByDiva ? baseVol : 0.0001;
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.35);
    }

    if (venue !== this.activeVenue) {
      this.activeVenue = venue;
      this.stepTimer = 0.05;
      if (venue === 'w_wedding_march') this.weddingStep = 0;
    }

    if (!venue || !this.soundEngine?.enabled || mutedByDiva || !this.initialized) return;

    this.stepTimer -= dt;
    if (this.stepTimer <= 0) {
      if (venue === 'shanghai_tower') {
        this.stepTimer = 0.41; // ~73 BPM graceful concert piano eighth notes
        this._stepShanghaiTowerPiano();
      } else if (venue === 'w_wedding_march') {
        this.stepTimer = this._stepWeddingMarch() || 0.48;
      } else if (venue === 'miami_beach') {
        this.stepTimer = 0.132; // 114 BPM sunny Tropical House / Miami Beach Club groove!
        this._stepMiamiBeachTropical();
      } else {
        this.stepTimer = 0.123; // 122 BPM crisp 16th-note Deep House electronic groove!
        this._stepWHotelElectronic();
      }
    }
  }
}
