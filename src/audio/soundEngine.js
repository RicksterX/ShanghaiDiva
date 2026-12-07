// Procedural Web Audio API Soundscape for Shanghai 3D
// Zero external audio files required — synthesizes urban ambience, river waves,
// electric supercar motor, helicopter rotor chop, speedboat, bike bell & horn!

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.initialized = false;
    this.masterGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.rotorNoiseGain = null;
    this.rotorLfo = null;
    this.windGain = null;
    this.waterGain = null;
    this.cityGain = null;
  }

  init() {
    if (this.initialized) {
      if (this.ctx?.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.enabled ? 0.35 : 0;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Shared white noise buffer
    const bufSize = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const makeNoiseLoop = (filterType, freq, q = 1) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      return { src, filter, gain };
    };

    // 1. Ambient Shanghai city low hum
    const city = makeNoiseLoop('lowpass', 170, 0.8);
    city.gain.gain.value = 0.14;
    this.cityGain = city.gain;

    // 2. Huangpu river waves / water shimmer
    const water = makeNoiseLoop('bandpass', 420, 0.65);
    this.waterGain = water.gain;

    // 3. Wind rush (scales with speed & helicopter altitude)
    const wind = makeNoiseLoop('bandpass', 720, 0.9);
    this.windGain = wind.gain;

    // 4. Vehicle tonal motor (NEV electric whine / boat hum)
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 90;
    const oscFilter = ctx.createBiquadFilter();
    oscFilter.type = 'lowpass';
    oscFilter.frequency.value = 480;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0;
    osc.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(master);
    osc.start();
    this.engineOsc = osc;
    this.engineGain = oscGain;

    // 5. Helicopter rhythmic rotor thump (LFO-modulated lowpass noise)
    const rotor = makeNoiseLoop('lowpass', 240, 1.4);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 12;
    const lfoAmp = ctx.createGain();
    lfoAmp.gain.value = 0.18;
    lfo.connect(lfoAmp);
    lfoAmp.connect(rotor.gain.gain);
    lfo.start();
    this.rotorNoiseGain = rotor.gain;
    this.rotorLfo = lfo;

    this.initialized = true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(on ? 0.35 : 0, this.ctx.currentTime, 0.08);
    }
  }

  update({ mode, speed, altitude, nearWater, indoors = false }) {
    if (!this.initialized || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Smoothly mute all outdoor city/river/wind ambience while inside indoor venues (Qu Shui, Daimaru, Club Gemini)
    const cityTarget = indoors ? 0 : 0.14;
    this.cityGain.gain.setTargetAtTime(cityTarget, now, 0.16);

    // River ambience near Huangpu River or when boating
    const waterTarget = indoors
      ? 0
      : mode === 'boat'
        ? 0.18 + Math.min(0.28, speed * 0.01)
        : nearWater
          ? 0.09
          : 0.02;
    this.waterGain.gain.setTargetAtTime(waterTarget, now, 0.15);

    // Wind rush with speed and altitude
    const windTarget = indoors ? 0 : Math.min(0.26, speed * 0.0035 + Math.min(0.14, altitude * 0.0005));
    this.windGain.gain.setTargetAtTime(windTarget, now, 0.12);

    // Vehicle-specific engine sound
    if (mode === 'car') {
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(110 + speed * 8.5, now, 0.06);
      this.engineGain.gain.setTargetAtTime(0.03 + Math.min(0.14, speed * 0.0025), now, 0.08);
      this.rotorNoiseGain.gain.setTargetAtTime(0, now, 0.08);
    } else if (mode === 'boat') {
      this.engineOsc.type = 'triangle';
      this.engineOsc.frequency.setTargetAtTime(58 + speed * 3.8, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.06 + Math.min(0.16, speed * 0.004), now, 0.1);
      this.rotorNoiseGain.gain.setTargetAtTime(0, now, 0.08);
    } else if (mode === 'heli') {
      this.engineOsc.type = 'sine';
      this.engineOsc.frequency.setTargetAtTime(75 + speed * 1.2, now, 0.1);
      this.engineGain.gain.setTargetAtTime(0.07, now, 0.1);
      this.rotorLfo.frequency.setTargetAtTime(11 + speed * 0.08, now, 0.1);
      this.rotorNoiseGain.gain.setTargetAtTime(0.24, now, 0.12);
    } else {
      // Walk or Bike: subtle quiet exploration
      this.engineGain.gain.setTargetAtTime(0, now, 0.1);
      this.rotorNoiseGain.gain.setTargetAtTime(0, now, 0.1);
    }
  }

  triggerHorn(mode) {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;

    if (mode === 'bike') {
      // Crisp metallic Shanghai shared-bike bell "ding-ding!"
      for (const offset of [0, 0.14]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1920, now + offset);
        gain.gain.setValueAtTime(0.24, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.35);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.36);
      }
    } else if (mode === 'boat') {
      // Deep Huangpu river ferry foghorn
      for (const freq of [130, 164]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.92);
      }
    } else {
      // Dual-tone modern urban car horn
      for (const freq of [415, 520]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.34);
      }
    }
  }

  // Comedic punchy bump/thud sound when knocking down a pedestrian
  triggerImpact(speed = 10) {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const intensity = Math.min(1, 0.35 + speed / 35);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    gain.gain.setValueAtTime(0.32 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }
}
