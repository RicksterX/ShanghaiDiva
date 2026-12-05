// Multi-Genre Superstar Diva Concert Music Synthesizer (Web Audio API)
// 4 Distinct Styles with Custom Instrumentation, Vocals & Live Beat Sync:
//   1. opera   (星海咏叹 · Opera Pop, 84 BPM)
//   2. disco   (魔都迪斯科 · Disco EDM, 124 BPM)
//   3. jazz    (外滩爵士夜 · Shanghai Swing Jazz, 108 BPM)
//   4. guofeng (霓虹国风 · Guofeng Cyberpunk, 112 BPM)

const N = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, Cs6: 1108.73, D6: 1174.66
};

const VOWELS = {
  ah: [780, 1220, 2650],
  oh: [480, 920, 2500],
  oo: [340, 820, 2350],
  ee: [310, 2320, 3050]
};

export const DIVA_TRACKS = [
  {
    id: 'wuniang',
    name: '舞娘',
    shortLabel: '💃 舞娘 · 全城蹦迪',
    genre: '真人电音版 · 旋转跳跃彩带舞 + 全城彩灯蹦迪秀',
    bpm: 130,
    featured: true,
    spot1: 0xff22aa,
    spot2: 0x22f5ff,
    ring: 0xd938ff,
    gown: 0xff28c8
  },
  {
    id: 'opera',
    name: '星海咏叹',
    shortLabel: '🎭 星海咏叹',
    genre: '歌剧女高音 · 优雅巡游',
    bpm: 84,
    spot1: 0xff4fa3,
    spot2: 0xffd275,
    ring: 0xff4fa3,
    gown: 0xff4fa3
  },
  {
    id: 'disco',
    name: '魔都迪斯科',
    shortLabel: '🪩 魔都迪斯科',
    genre: '迪斯科电音 · 动感指天热舞',
    bpm: 124,
    spot1: 0x38e8ff,
    spot2: 0xd938ff,
    ring: 0x38e8ff,
    gown: 0x9b4dff
  },
  {
    id: 'jazz',
    name: '外滩爵士夜',
    shortLabel: '🎷 外滩爵士',
    genre: '复古爵士 · 慵懒摇摆响指舞',
    bpm: 108,
    spot1: 0xffa834,
    spot2: 0xff3c5c,
    ring: 0xffb84d,
    gown: 0xff7043
  },
  {
    id: 'guofeng',
    name: '霓虹国风',
    shortLabel: '🏮 霓虹国风',
    genre: '古筝电音 · 水袖旋转霓裳舞',
    bpm: 112,
    spot1: 0xff2c46,
    spot2: 0x3effc8,
    ring: 0xffd046,
    gown: 0xff2b5c
  }
];

// =========================================================================
// TRACK 1: OPERA POP (D Major soaring soprano aria, 64-beat loop)
// =========================================================================
const OPERA_CHORDS = [
  { root: N.D3, tones: [N.D4, N.Fs4, N.A4, N.Cs5] },
  { root: N.Cs3, tones: [N.E4, N.A4, N.Cs5, N.E5] },
  { root: N.B2, tones: [N.D4, N.Fs4, N.B4, N.D5] },
  { root: N.Fs3, tones: [N.Cs4, N.Fs4, N.A4, N.Cs5] },
  { root: N.G3, tones: [N.D4, N.G4, N.B4, N.Fs5] },
  { root: N.Fs3, tones: [N.D4, N.Fs4, N.A4, N.D5] },
  { root: N.E3, tones: [N.E4, N.G4, N.B4, N.D5] },
  { root: N.A3, tones: [N.E4, N.G4, N.A4, N.Cs5] }
];
const OPERA_MELODY = [
  { beat: 0, dur: 2.5, freq: N.Fs5, vowel: 'ah', dyn: 0.78 },
  { beat: 2.5, dur: 1.5, freq: N.A5, vowel: 'oh', dyn: 0.85 },
  { beat: 4, dur: 2.0, freq: N.G5, vowel: 'oo', dyn: 0.82 },
  { beat: 6, dur: 1.0, freq: N.Fs5, vowel: 'ah', dyn: 0.75 },
  { beat: 7, dur: 1.0, freq: N.E5, vowel: 'ee', dyn: 0.78 },
  { beat: 8, dur: 3.0, freq: N.D5, vowel: 'ah', dyn: 0.84 },
  { beat: 11, dur: 1.0, freq: N.E5, vowel: 'oh', dyn: 0.76 },
  { beat: 12, dur: 3.5, freq: N.Fs5, vowel: 'oo', dyn: 0.82 },
  { beat: 16, dur: 1.5, freq: N.G5, vowel: 'ah', dyn: 0.86 },
  { beat: 17.5, dur: 1.5, freq: N.A5, vowel: 'oh', dyn: 0.90 },
  { beat: 19, dur: 1.0, freq: N.B5, vowel: 'ah', dyn: 0.94 },
  { beat: 20, dur: 2.5, freq: N.A5, vowel: 'oo', dyn: 0.92 },
  { beat: 22.5, dur: 1.5, freq: N.Fs5, vowel: 'ah', dyn: 0.82 },
  { beat: 24, dur: 2.0, freq: N.G5, vowel: 'ee', dyn: 0.85 },
  { beat: 26, dur: 2.0, freq: N.Fs5, vowel: 'oh', dyn: 0.82 },
  { beat: 28, dur: 3.5, freq: N.E5, vowel: 'ah', dyn: 0.88 },
  { beat: 32, dur: 2.0, freq: N.A5, vowel: 'ah', dyn: 0.95 },
  { beat: 34, dur: 2.0, freq: N.B5, vowel: 'oh', dyn: 0.98 },
  { beat: 36, dur: 3.0, freq: N.Cs6, vowel: 'ah', dyn: 1.00 },
  { beat: 39, dur: 1.0, freq: N.B5, vowel: 'oo', dyn: 0.94 },
  { beat: 40, dur: 3.5, freq: N.D6, vowel: 'ah', dyn: 1.00 },
  { beat: 44, dur: 1.5, freq: N.Cs6, vowel: 'ee', dyn: 0.94 },
  { beat: 45.5, dur: 1.0, freq: N.B5, vowel: 'oh', dyn: 0.90 },
  { beat: 46.5, dur: 1.5, freq: N.A5, vowel: 'ah', dyn: 0.88 },
  { beat: 48, dur: 2.0, freq: N.B5, vowel: 'oo', dyn: 0.92 },
  { beat: 50, dur: 2.0, freq: N.A5, vowel: 'ah', dyn: 0.88 },
  { beat: 52, dur: 2.5, freq: N.Fs5, vowel: 'oh', dyn: 0.84 },
  { beat: 54.5, dur: 1.5, freq: N.D5, vowel: 'oo', dyn: 0.78 },
  { beat: 56, dur: 2.0, freq: N.E5, vowel: 'ah', dyn: 0.82 },
  { beat: 58, dur: 2.0, freq: N.Fs5, vowel: 'oh', dyn: 0.86 },
  { beat: 60, dur: 3.6, freq: N.A5, vowel: 'ah', dyn: 0.92 }
];

// =========================================================================
// TRACK 2: SHANGHAI DISCO EDM (A Minor club banger, 32-beat loop, 124 BPM!)
// =========================================================================
const DISCO_CHORDS = [
  { root: N.A2, tones: [N.A4, N.C5, N.E5, N.G5] }, // Am7
  { root: N.F2, tones: [N.F4, N.A4, N.C5, N.E5] }, // Fmaj7
  { root: N.D2, tones: [N.D4, N.F4, N.A4, N.C5] }, // Dm7
  { root: N.E2, tones: [N.E4, N.Ab4, N.B4, N.D5] } // E7
];
const DISCO_MELODY = [
  { beat: 0, dur: 1.0, freq: N.E5, vowel: 'ah', dyn: 0.9 },
  { beat: 1.5, dur: 1.0, freq: N.G5, vowel: 'oh', dyn: 0.92 },
  { beat: 3, dur: 1.0, freq: N.A5, vowel: 'ah', dyn: 0.96 },
  { beat: 4, dur: 1.5, freq: N.C6, vowel: 'ee', dyn: 1.0 },
  { beat: 6, dur: 0.75, freq: N.B5, vowel: 'oh', dyn: 0.88 },
  { beat: 7, dur: 0.75, freq: N.A5, vowel: 'ah', dyn: 0.9 },
  { beat: 8, dur: 1.5, freq: N.F5, vowel: 'ah', dyn: 0.9 },
  { beat: 10, dur: 1.0, freq: N.A5, vowel: 'oo', dyn: 0.94 },
  { beat: 11.5, dur: 1.5, freq: N.G5, vowel: 'ah', dyn: 0.92 },
  { beat: 13.5, dur: 1.0, freq: N.E5, vowel: 'oh', dyn: 0.86 },
  { beat: 14.5, dur: 1.2, freq: N.Ab5, vowel: 'ah', dyn: 0.96 },
  { beat: 16, dur: 0.75, freq: N.A5, vowel: 'ah', dyn: 0.95 },
  { beat: 17, dur: 0.75, freq: N.A5, vowel: 'oh', dyn: 0.92 },
  { beat: 18, dur: 1.5, freq: N.C6, vowel: 'ah', dyn: 1.0 },
  { beat: 20, dur: 1.0, freq: N.A5, vowel: 'oo', dyn: 0.92 },
  { beat: 21.5, dur: 1.5, freq: N.G5, vowel: 'ee', dyn: 0.9 },
  { beat: 24, dur: 1.5, freq: N.D6, vowel: 'ah', dyn: 1.0 },
  { beat: 26, dur: 1.0, freq: N.C6, vowel: 'oh', dyn: 0.95 },
  { beat: 27.5, dur: 1.5, freq: N.B5, vowel: 'ah', dyn: 0.98 },
  { beat: 29.5, dur: 2.0, freq: N.E5, vowel: 'oo', dyn: 0.88 }
];

// =========================================================================
// TRACK 3: BUND SWING JAZZ (C Major / A7b9 lounge jazz, 32-beat loop, 108 BPM!)
// =========================================================================
const JAZZ_CHORDS = [
  { root: N.C3, walk: [N.C3, N.E3, N.G3, N.A3], tones: [N.E4, N.G4, N.B4, N.D5] },    // Cmaj9
  { root: N.A2, walk: [N.A2, N.Cs3, N.E3, N.G3], tones: [N.G4, N.Bb4, N.Cs5, N.E5] }, // A7b9
  { root: N.D3, walk: [N.D3, N.F3, N.A3, N.C4], tones: [N.F4, N.A4, N.C5, N.E5] },    // Dm9
  { root: N.G2, walk: [N.G2, N.B2, N.D3, N.F3], tones: [N.F4, N.A4, N.B4, N.E5] }     // G13
];
const JAZZ_MELODY = [
  { beat: 0.5, dur: 1.5, freq: N.G5, vowel: 'oh', dyn: 0.8 },
  { beat: 2.5, dur: 1.5, freq: N.E5, vowel: 'oo', dyn: 0.78 },
  { beat: 4.5, dur: 1.5, freq: N.Eb5, vowel: 'ah', dyn: 0.85 },
  { beat: 6.5, dur: 1.2, freq: N.Cs5, vowel: 'oo', dyn: 0.8 },
  { beat: 8, dur: 2.5, freq: N.E5, vowel: 'ah', dyn: 0.88 },
  { beat: 11, dur: 1.0, freq: N.F5, vowel: 'oh', dyn: 0.82 },
  { beat: 12, dur: 2.5, freq: N.A5, vowel: 'oo', dyn: 0.9 },
  { beat: 15, dur: 1.0, freq: N.G5, vowel: 'ah', dyn: 0.84 },
  { beat: 16.5, dur: 1.5, freq: N.B5, vowel: 'ah', dyn: 0.92 },
  { beat: 18.5, dur: 1.5, freq: N.G5, vowel: 'oo', dyn: 0.84 },
  { beat: 20.5, dur: 1.5, freq: N.Bb5, vowel: 'oh', dyn: 0.94 },
  { beat: 22.5, dur: 1.5, freq: N.G5, vowel: 'ah', dyn: 0.86 },
  { beat: 24, dur: 2.0, freq: N.A5, vowel: 'oo', dyn: 0.9 },
  { beat: 26.5, dur: 1.5, freq: N.F5, vowel: 'oh', dyn: 0.84 },
  { beat: 28, dur: 3.2, freq: N.E5, vowel: 'ah', dyn: 0.88 }
];

// =========================================================================
// TRACK 4: GUOFENG CYBERPUNK (D Pentatonic Guzheng + Taiko EDM, 32-beat loop!)
// =========================================================================
const GUOFENG_SCALE = [N.D4, N.E4, N.Fs4, N.A4, N.B4, N.D5, N.E5, N.Fs5, N.A5, N.B5];
const GUOFENG_CHORDS = [
  { root: N.D2, tones: [N.D4, N.A4, N.D5, N.Fs5] },
  { root: N.B2, tones: [N.B3, N.Fs4, N.B4, N.D5] },
  { root: N.G2, tones: [N.G4, N.B4, N.D5, N.A5] },
  { root: N.A2, tones: [N.A4, N.B4, N.E5, N.A5] }
];
const GUOFENG_MELODY = [
  { beat: 0, dur: 1.5, freq: N.A5, vowel: 'ah', dyn: 0.9 },
  { beat: 1.5, dur: 1.0, freq: N.B5, vowel: 'ee', dyn: 0.92 },
  { beat: 2.5, dur: 1.5, freq: N.Fs5, vowel: 'oh', dyn: 0.88 },
  { beat: 4, dur: 2.0, freq: N.D5, vowel: 'oo', dyn: 0.85 },
  { beat: 6, dur: 1.0, freq: N.E5, vowel: 'ah', dyn: 0.86 },
  { beat: 7, dur: 1.0, freq: N.Fs5, vowel: 'ee', dyn: 0.9 },
  { beat: 8, dur: 2.5, freq: N.B5, vowel: 'ah', dyn: 0.96 },
  { beat: 11, dur: 1.0, freq: N.A5, vowel: 'oo', dyn: 0.9 },
  { beat: 12, dur: 2.0, freq: N.Fs5, vowel: 'oh', dyn: 0.88 },
  { beat: 14, dur: 2.0, freq: N.E5, vowel: 'ah', dyn: 0.86 },
  { beat: 16, dur: 1.5, freq: N.D6, vowel: 'ah', dyn: 1.0 },
  { beat: 17.5, dur: 1.0, freq: N.B5, vowel: 'ee', dyn: 0.95 },
  { beat: 18.5, dur: 1.5, freq: N.A5, vowel: 'oh', dyn: 0.94 },
  { beat: 20, dur: 2.0, freq: N.Fs5, vowel: 'oo', dyn: 0.9 },
  { beat: 22, dur: 1.0, freq: N.A5, vowel: 'ah', dyn: 0.92 },
  { beat: 23, dur: 1.0, freq: N.B5, vowel: 'ee', dyn: 0.96 },
  { beat: 24, dur: 2.0, freq: N.A5, vowel: 'ah', dyn: 0.94 },
  { beat: 26, dur: 1.5, freq: N.Fs5, vowel: 'oo', dyn: 0.88 },
  { beat: 27.5, dur: 1.0, freq: N.E5, vowel: 'oh', dyn: 0.85 },
  { beat: 28.5, dur: 3.0, freq: N.D5, vowel: 'ah', dyn: 0.92 }
];

export class DivaSongEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.trackId = 'opera';
    this.bpm = 84;
    this.masterGain = null;
    this.reverbNode = null;
    this.noiseBuf = null;
    this.timerId = null;

    // Real Human-Vocal Audio Track Support (auto-loads /songs/<trackId>.mp3 OR user-uploaded local MP3/WAV!)
    this.audioEl = null;
    this.mediaSource = null;
    this.mediaGain = null;
    this.analyser = null;
    this.fftData = null;
    this.usingRealAudio = false;
    this.customAudioUrls = {}; // { opera: blobUrl, disco: blobUrl, ... }
    this.builtinProbeCache = {}; // caches whether /songs/<id>.mp3 exists on server

    this.currentBeat = 0;
    this.nextBeatTime = 0;
    this.beatClock = 0;
    this.vocalEnergy = 0;
    this.bassEnergy = 0;
    this.targetVocalEnergy = 0;
    this.muted = false;
  }

  getTrackMeta() {
    return DIVA_TRACKS.find((t) => t.id === this.trackId) || DIVA_TRACKS[0];
  }

  // Allow user to load any real vocal MP3 / WAV / M4A file for the active style!
  setCustomTrackFile(trackId, file) {
    if (!file) return null;
    if (this.customAudioUrls[trackId]) {
      URL.revokeObjectURL(this.customAudioUrls[trackId]);
    }
    const url = URL.createObjectURL(file);
    this.customAudioUrls[trackId] = url;
    if (this.isPlaying && this.trackId === trackId) {
      this._activateAudioForCurrentTrack();
    }
    return file.name;
  }

  hasRealVocalTrack(trackId = this.trackId) {
    return Boolean(this.customAudioUrls[trackId] || this.builtinProbeCache[trackId] === true);
  }

  setTrack(trackId) {
    const meta = DIVA_TRACKS.find((t) => t.id === trackId);
    if (!meta) return;
    this.trackId = meta.id;
    this.bpm = meta.bpm;
    if (this.isPlaying && this.ctx) {
      this.currentBeat = 0;
      this.nextBeatTime = this.ctx.currentTime + 0.06;
      this._activateAudioForCurrentTrack();
    }
  }

  _buildReverb(ctx) {
    const duration = 2.6;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  _ensureContext(existingCtx = null) {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = existingCtx || new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.42;
    this.masterGain.connect(this.ctx.destination);

    this.reverbNode = this._buildReverb(this.ctx);
    const revGain = this.ctx.createGain();
    revGain.gain.value = 0.46;
    this.reverbNode.connect(revGain);
    revGain.connect(this.masterGain);

    // Reusable short noise buffer for percussion (hi-hats, brushed swing cymbal, snare/clap)
    const nbLen = Math.floor(this.ctx.sampleRate * 0.5);
    this.noiseBuf = this.ctx.createBuffer(1, nbLen, this.ctx.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nbLen; i++) nd[i] = Math.random() * 2 - 1;

    // Real Vocal AudioElement + AnalyserNode pipeline for live FFT dance & spotlight sync!
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioEl.loop = true;
      this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.fftData = new Uint8Array(this.analyser.frequencyBinCount);
      this.mediaGain = this.ctx.createGain();
      this.mediaGain.gain.value = 0.85;
      this.mediaSource.connect(this.analyser);
      this.analyser.connect(this.mediaGain);
      this.mediaGain.connect(this.masterGain);
    }
  }

  async _resolveRealAudioUrl(trackId) {
    if (this.customAudioUrls[trackId]) return this.customAudioUrls[trackId];
    if (this.builtinProbeCache[trackId] === false) return null;
    const candidate = `/songs/${trackId}.mp3`;
    if (this.builtinProbeCache[trackId] === true) return candidate;
    try {
      const resp = await fetch(candidate, { method: 'HEAD' });
      const ct = resp.headers.get('content-type') || '';
      const ok = resp.ok && !ct.includes('text/html');
      this.builtinProbeCache[trackId] = ok;
      return ok ? candidate : null;
    } catch {
      this.builtinProbeCache[trackId] = false;
      return null;
    }
  }

  async _activateAudioForCurrentTrack() {
    const requestedId = this.trackId;
    const url = await this._resolveRealAudioUrl(requestedId);
    if (!this.isPlaying || this.trackId !== requestedId) return;

    if (url && this.audioEl) {
      // Switch cleanly to real human-vocal audio file!
      this.usingRealAudio = true;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      if (this.audioEl.src !== url) {
        this.audioEl.src = url;
      }
      this.audioEl.currentTime = 0;
      this.audioEl.play().catch(() => {});
    } else {
      // Seamlessly fall back to built-in Web Audio synthesizer!
      this.usingRealAudio = false;
      if (this.audioEl && !this.audioEl.paused) {
        this.audioEl.pause();
      }
      if (!this.timerId && this.isPlaying) {
        this.nextBeatTime = this.ctx.currentTime + 0.06;
        this._scheduleTick();
        this.timerId = setInterval(() => this._scheduleTick(), 70);
      }
    }
  }

  // Expressive Formant-Filtered Diva Soprano Voice
  _playSopranoNote(freq, startTime, duration, vowelKey = 'ah', dyn = 0.85, vibratoDepth = 0.015) {
    const ctx = this.ctx;
    const formants = VOWELS[vowelKey] || VOWELS.ah;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const airOsc = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    airOsc.type = 'sine';

    osc1.frequency.setValueAtTime(freq * 0.985, startTime);
    osc1.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.12, duration * 0.25));
    osc2.frequency.setValueAtTime(freq * 1.003, startTime);
    airOsc.frequency.setValueAtTime(freq * 2.0, startTime);

    const vibOsc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vibOsc.frequency.value = 5.6;
    vibGain.gain.setValueAtTime(0, startTime);
    vibGain.gain.linearRampToValueAtTime(freq * vibratoDepth, startTime + Math.min(0.35, duration * 0.4));
    vibOsc.connect(vibGain);
    vibGain.connect(osc1.frequency);
    vibGain.connect(osc2.frequency);
    vibGain.connect(airOsc.frequency);

    const srcMix = ctx.createGain();
    const airGain = ctx.createGain();
    airGain.gain.value = 0.2;
    osc1.connect(srcMix);
    osc2.connect(srcMix);
    airOsc.connect(airGain);
    airGain.connect(srcMix);

    const voiceEnv = ctx.createGain();
    const peak = 0.25 * dyn;
    voiceEnv.gain.setValueAtTime(0.0001, startTime);
    voiceEnv.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.12, duration * 0.2));
    voiceEnv.gain.setValueAtTime(peak * 0.9, startTime + Math.max(0.12, duration - 0.18));
    voiceEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.15);

    const fgVals = [1.0, 0.72, 0.34];
    const qs = [5.2, 7.5, 9.0];
    formants.forEach((fHz, idx) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fHz, startTime);
      bp.Q.value = qs[idx];
      const fg = ctx.createGain();
      fg.gain.value = fgVals[idx];
      srcMix.connect(bp);
      bp.connect(fg);
      fg.connect(voiceEnv);
    });

    const warmLp = ctx.createBiquadFilter();
    warmLp.type = 'lowpass';
    warmLp.frequency.value = freq * 1.45;
    const warmGain = ctx.createGain();
    warmGain.gain.value = 0.26;
    osc2.connect(warmLp);
    warmLp.connect(warmGain);
    warmGain.connect(voiceEnv);

    voiceEnv.connect(this.masterGain);
    voiceEnv.connect(this.reverbNode);

    const end = startTime + duration + 0.2;
    osc1.start(startTime);
    osc2.start(startTime);
    airOsc.start(startTime);
    vibOsc.start(startTime);
    osc1.stop(end);
    osc2.stop(end);
    airOsc.stop(end);
    vibOsc.stop(end);
  }

  // Punchy Disco Kick / Chinese Taiko Drum
  _playDrumKick(startTime, startFreq = 135, endFreq = 42, dur = 0.24, vol = 0.35) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + dur * 0.6);

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(g);
    g.connect(this.masterGain);
    if (startFreq < 110) g.connect(this.reverbNode); // Resonant Taiko hall boom!
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  // Crisp Hi-Hat / Swing Brushed Ride Cymbal / Disco Clap
  _playHiHat(startTime, freq = 7500, dur = 0.07, vol = 0.09) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(startTime);
    src.stop(startTime + dur + 0.02);
  }

  // Synth Bass / Walking Upright Jazz Bass
  _playBass(freq, startTime, dur, type = 'sawtooth', cutoff = 420, vol = 0.16) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, startTime);
    lp.frequency.exponentialRampToValueAtTime(160, startTime + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);
  }

  // Strings Pad / Rhodes Jazz Electric Piano / Disco Synth Chord Stab
  _playChord(tones, startTime, dur, style = 'strings') {
    const ctx = this.ctx;
    const cg = ctx.createGain();
    const peak = style === 'stab' ? 0.09 : style === 'rhodes' ? 0.075 : 0.06;
    cg.gain.setValueAtTime(0.0001, startTime);
    cg.gain.linearRampToValueAtTime(peak, startTime + (style === 'strings' ? 0.45 : 0.02));
    if (style === 'strings') {
      cg.gain.setValueAtTime(peak * 0.85, startTime + Math.max(0.5, dur - 0.4));
    }
    cg.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + 0.25);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = style === 'stab' ? 2400 : style === 'rhodes' ? 1800 : 1400;
    cg.connect(lp);
    lp.connect(this.masterGain);
    lp.connect(this.reverbNode);

    for (const f of tones) {
      const osc = ctx.createOscillator();
      osc.type = style === 'rhodes' ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(f, startTime);
      osc.detune.value = (Math.random() - 0.5) * 9;
      osc.connect(cg);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.3);
    }
  }

  // Harp / Guzheng Plucked String Arpeggio
  _playPluck(freq, startTime, bright = false) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = bright ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    // Subtle Guzheng string bend flourish!
    if (bright) {
      osc.frequency.setValueAtTime(freq * 0.97, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.06);
    }
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(bright ? 3600 : 2200, startTime);
    lp.frequency.exponentialRampToValueAtTime(600, startTime + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(bright ? 0.085 : 0.072, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.15);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    g.connect(this.reverbNode);
    osc.start(startTime);
    osc.stop(startTime + 1.2);
  }

  _scheduleTick() {
    if (!this.isPlaying || !this.ctx) return;
    const beatSec = 60 / this.bpm;
    const lookAhead = 0.25;

    while (this.nextBeatTime < this.ctx.currentTime + lookAhead) {
      const t = this.nextBeatTime;
      const b = this.currentBeat;

      if (this.trackId === 'opera') {
        const beatInLoop = b % 64;
        const bar = Math.floor(beatInLoop / 4) % OPERA_CHORDS.length;
        const bib = beatInLoop % 4;
        const chord = OPERA_CHORDS[bar];

        if (bib === 0) this._playChord([chord.root, ...chord.tones], t, beatSec * 4.1, 'strings');
        const hIdx = Math.floor(bib * 2) % chord.tones.length;
        this._playPluck(chord.tones[hIdx] * (bib >= 2 ? 2 : 1), t, false);

        for (const m of OPERA_MELODY) {
          if (Math.abs(m.beat - beatInLoop) < 0.01) {
            this._playSopranoNote(m.freq, t, m.dur * beatSec, m.vowel, m.dyn, 0.016);
            this.targetVocalEnergy = m.dyn;
          }
        }
      } else if (this.trackId === 'disco') {
        const beatInLoop = b % 32;
        const bar = Math.floor(beatInLoop / 4) % DISCO_CHORDS.length;
        const bib = beatInLoop % 4;
        const chord = DISCO_CHORDS[bar];

        // Four-on-the-floor Disco Kick + Off-beat Crisp Hi-Hats + Clap on 2 & 4!
        if (bib % 1 === 0) {
          this._playDrumKick(t, 148, 44, 0.22, 0.36);
          if (bib === 1 || bib === 3) this._playHiHat(t, 1600, 0.14, 0.14); // Club snare/clap
        } else {
          this._playHiHat(t, 7800, 0.075, 0.11); // Off-beat disco sizzle!
        }

        // Funky pumping octave Disco bassline
        const bassOct = bib % 1 === 0 ? 1 : 2;
        this._playBass(chord.root * bassOct, t, beatSec * 0.45, 'sawtooth', 760, 0.18);

        // Funky syncopated Disco Synth Stabs
        if (bib === 0 || bib === 1.5 || bib === 3) {
          this._playChord(chord.tones, t, beatSec * 0.42, 'stab');
        }

        for (const m of DISCO_MELODY) {
          if (Math.abs(m.beat - beatInLoop) < 0.01) {
            this._playSopranoNote(m.freq, t, m.dur * beatSec, m.vowel, m.dyn, 0.009);
            this.targetVocalEnergy = m.dyn;
          }
        }
      } else if (this.trackId === 'jazz') {
        const beatInLoop = b % 32;
        const bar = Math.floor(beatInLoop / 4) % JAZZ_CHORDS.length;
        const bib = beatInLoop % 4;
        const chord = JAZZ_CHORDS[bar];

        // Walking Upright Jazz Bass on every quarter beat!
        if (bib % 1 === 0) {
          const walkNote = chord.walk[Math.floor(bib) % 4];
          this._playBass(walkNote, t, beatSec * 0.85, 'triangle', 340, 0.22);
          // Warm jazz ride cymbal pulse
          this._playHiHat(t, 5200, 0.12, bib === 1 || bib === 3 ? 0.11 : 0.06);
        } else if (bib === 1.5 || bib === 3.5) {
          // Swung skip-beat ride "a-ting!"
          this._playHiHat(t + beatSec * 0.12, 5800, 0.07, 0.065);
        }

        // Sultry Rhodes Electric Piano comping chords
        if (bib === 0 || bib === 2.5) {
          this._playChord(chord.tones, t, beatSec * 1.4, 'rhodes');
        }

        for (const m of JAZZ_MELODY) {
          if (Math.abs(m.beat - beatInLoop) < 0.01) {
            this._playSopranoNote(m.freq, t, m.dur * beatSec, m.vowel, m.dyn, 0.013);
            this.targetVocalEnergy = m.dyn;
          }
        }
      } else if (this.trackId === 'guofeng') {
        const beatInLoop = b % 32;
        const bar = Math.floor(beatInLoop / 4) % GUOFENG_CHORDS.length;
        const bib = beatInLoop % 4;
        const chord = GUOFENG_CHORDS[bar];

        // Resonant Chinese Taiko / Tanggu ceremonial drum pattern + electronic sub pulse
        if (bib === 0 || bib === 2.5) {
          this._playDrumKick(t, 98, 36, 0.36, 0.42);
        } else if (bib === 1 || bib === 3) {
          this._playHiHat(t, 2800, 0.06, 0.09); // Woodblock / rim click accent
        }

        // Deep modern Guofeng sub-bass + atmospheric pad on downbeat
        if (bib === 0) {
          this._playChord(chord.tones, t, beatSec * 3.8, 'strings');
          this._playBass(chord.root, t, beatSec * 1.8, 'sine', 240, 0.24);
        }

        // Flowing cascading Guzheng (古筝) pentatonic plucks on every half-beat!
        const gzIdx = (bar * 2 + Math.floor(bib * 2)) % GUOFENG_SCALE.length;
        this._playPluck(GUOFENG_SCALE[gzIdx], t, true);

        for (const m of GUOFENG_MELODY) {
          if (Math.abs(m.beat - beatInLoop) < 0.01) {
            this._playSopranoNote(m.freq, t, m.dur * beatSec, m.vowel, m.dyn, 0.014);
            this.targetVocalEnergy = m.dyn;
          }
        }
      }

      this.currentBeat += 0.5;
      this.nextBeatTime += beatSec * 0.5;
    }
  }

  start(existingCtx = null) {
    this._ensureContext(existingCtx);
    if (!this.ctx || this.isPlaying) return;
    this.isPlaying = true;
    this.currentBeat = 0;
    this.beatClock = 0;
    this.nextBeatTime = this.ctx.currentTime + 0.08;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.44, this.ctx.currentTime, 0.12);
    this._activateAudioForCurrentTrack();
  }

  stop() {
    this.isPlaying = false;
    this.usingRealAudio = false;
    this.targetVocalEnergy = 0;
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.masterGain && this.ctx && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.44, this.ctx.currentTime, 0.08);
    }
  }

  updateSpatial(dt, distanceToDiva) {
    if (!this.isPlaying) {
      this.vocalEnergy = Math.max(0, this.vocalEnergy - dt * 2.5);
      this.bassEnergy = Math.max(0, this.bassEnergy - dt * 3.0);
      return {
        vocalEnergy: this.vocalEnergy,
        bassEnergy: this.bassEnergy,
        beatPhase: 0,
        beatCount: 0,
        trackId: this.trackId
      };
    }

    this.beatClock += dt * (this.bpm / 60);

    if (this.masterGain && this.ctx && !this.muted) {
      const distGain = 0.3 + 0.36 * Math.exp(-distanceToDiva / 580);
      this.masterGain.gain.setTargetAtTime(distGain, this.ctx.currentTime, 0.15);
    }

    if (this.usingRealAudio && this.analyser && this.fftData) {
      // Live FFT extraction: low-end bass punch (bins 0..7) + mid/high vocal energy (bins 8..46)!
      this.analyser.getByteFrequencyData(this.fftData);
      let bassSum = 0;
      for (let i = 0; i < 8; i++) bassSum += this.fftData[i];
      const rawBass = Math.min(1, (bassSum / (8 * 200)) * 1.35);

      let midSum = 0;
      for (let i = 8; i < 46; i++) midSum += this.fftData[i];
      const rawVocal = Math.min(1, (midSum / (38 * 155)) * 1.45);

      this.bassEnergy += (Math.max(0.18, rawBass) - this.bassEnergy) * Math.min(1, dt * 16);
      this.vocalEnergy += (Math.max(0.25, rawVocal) - this.vocalEnergy) * Math.min(1, dt * 12);
    } else {
      this.targetVocalEnergy = Math.max(0.32, this.targetVocalEnergy - dt * 0.24);
      this.vocalEnergy += (this.targetVocalEnergy - this.vocalEnergy) * Math.min(1, dt * 7);
      const pulse = Math.pow(1 - (this.beatClock % 1), 2.5);
      this.bassEnergy += (pulse * 0.85 - this.bassEnergy) * Math.min(1, dt * 10);
    }

    return {
      vocalEnergy: this.vocalEnergy,
      bassEnergy: this.bassEnergy,
      beatPhase: this.beatClock % 1,
      beatCount: this.beatClock,
      trackId: this.trackId
    };
  }
}
