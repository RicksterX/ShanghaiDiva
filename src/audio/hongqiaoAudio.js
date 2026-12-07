import { playNeuralVoice } from './voicePlayer.js';

const PA_ANNOUNCEMENTS = [
  {
    key: 'hq_pa_0',
    text: '各位旅客请注意，乘坐中国东方航空 MU5101 次航班前往北京首都国际机场的旅客，现在已经开始登机，请前往 G21 号登机口登机。'
  },
  {
    key: 'hq_pa_1',
    text: '各位旅客您好，欢迎来到上海虹桥国际机场二号航站楼。乘坐国泰航空 CX365 次航班前往香港国际机场的旅客，请前往 G22 号登机口候机。'
  },
  {
    key: 'hq_pa_2',
    text: '温馨提示，通过安全检查时，请提前将笔记本电脑、充电宝及雨伞取出单独接受检查，感谢您的配合。'
  },
  {
    key: 'hq_pa_3',
    text: '各位旅客请注意，前往东京羽田国际机场的 JL082 次航班现已开放登机，请前往 G23 号登机口。'
  },
  {
    key: 'hq_pa_4',
    text: '各位到达旅客您好，请前往一楼到达大厅一至四号行李转盘，核对航班信息并提取您的托运行李。'
  }
];

/**
 * Shanghai Hongqiao Airport T2 Audio Engine:
 *   1. Realistic terminal passenger crowd murmur + rolling luggage wheel ambience (Web Audio multi-band formant synthesis)
 *   2. Iconic 4-note airport PA chime ("Ding-Dong-Ding-Dong") + Microsoft Neural AI Chinese PA broadcasts with concourse reverb!
 */
export class HongqiaoAudioEngine {
  constructor(soundEngine) {
    this.soundEngine = soundEngine;
    this.initialized = false;
    this.masterGain = null;
    this.wasInside = false;
    this.paTimer = 2.6;
    this.paIdx = 0;
  }

  _initGraph() {
    if (this.initialized || !this.soundEngine?.ctx) return;
    const ctx = this.soundEngine.ctx;
    this.initialized = true;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.soundEngine.masterGain || ctx.destination);

    // 4-second looping pink-noise buffer for warm organic crowd chatter & suitcase roll!
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }

    // Multi-band vocal-formant crowd murmur layers (340Hz, 720Hz, 1450Hz) with slow organic LFO swells!
    const bands = [
      { freq: 340, q: 2.2, gain: 0.36, lfoHz: 0.23, lfoDepth: 0.14 },
      { freq: 720, q: 2.8, gain: 0.32, lfoHz: 0.37, lfoDepth: 0.12 },
      { freq: 1450, q: 3.2, gain: 0.18, lfoHz: 0.51, lfoDepth: 0.08 },
      // Soft rolling suitcase wheel rumble on terrazzo floor!
      { freq: 115, q: 1.6, gain: 0.22, lfoHz: 0.17, lfoDepth: 0.12 }
    ];

    for (const b of bands) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = b.freq;
      filter.Q.value = b.q;

      const bandGain = ctx.createGain();
      bandGain.gain.value = b.gain;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = b.lfoHz;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = b.lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(bandGain.gain);
      lfo.start();

      src.connect(filter);
      filter.connect(bandGain);
      bandGain.connect(this.masterGain);
      src.start(0, Math.random() * 3.5);
    }
  }

  // Iconic 4-Note Airport PA Chime (C5 -> E5 -> G5 -> C6 resonant bell tones!)
  _playAirportChime() {
    const ctx = this.soundEngine?.ctx;
    if (!ctx || !this.soundEngine.enabled) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t0 = now + i * 0.26;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t0);
      const ovGain = ctx.createGain();
      ovGain.gain.value = 0.14;

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.95);

      osc.connect(g);
      overtone.connect(ovGain);
      ovGain.connect(g);
      g.connect(this.soundEngine.masterGain || ctx.destination);
      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + 1.0);
      overtone.stop(t0 + 1.0);
    });
  }

  _triggerBroadcast(isArrivals) {
    const item = isArrivals && this.paIdx % 2 === 0
      ? PA_ANNOUNCEMENTS[4]
      : PA_ANNOUNCEMENTS[this.paIdx % PA_ANNOUNCEMENTS.length];
    this.paIdx++;

    // Show crisp PA broadcast ticker in HUD toast
    const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
    if (toastEl) {
      toastEl.textContent = `📢【虹桥T2广播】${item.text}`;
      toastEl.classList.add('show');
      clearTimeout(window.__hqPaToastTimer);
      window.__hqPaToastTimer = setTimeout(() => toastEl.classList.remove('show'), 6500);
    }

    if (!this.soundEngine?.enabled) return;
    this._playAirportChime();
    setTimeout(() => {
      if (!this.wasInside || !this.soundEngine?.enabled) return;
      playNeuralVoice(this.soundEngine, item.key, item.text, {
        reverb: true,
        volume: 0.95,
        fallbackPitch: 1.08
      });
    }, 1150);
  }

  update(dt, zone, mutedByDiva = false) {
    const inside = Boolean(zone);
    const ctx = this.soundEngine?.ctx;
    if (inside && ctx && this.soundEngine.enabled) {
      this._initGraph();
    }

    if (this.masterGain && ctx) {
      const target = inside && this.soundEngine.enabled && !mutedByDiva ? 0.34 : 0.0001;
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.45);
    }

    if (inside && !mutedByDiva) {
      if (!this.wasInside) {
        this.paTimer = 2.2; // Greet shortly after stepping into T2 terminal!
      }
      this.paTimer -= dt;
      if (this.paTimer <= 0) {
        this.paTimer = 17.5 + Math.random() * 5.0;
        this._triggerBroadcast(zone.id === 'hq_arrivals');
      }
    }
    this.wasInside = inside;
  }
}
