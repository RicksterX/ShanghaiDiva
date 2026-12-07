// =========================================================================
// NEURAL AI VOICE PACK PLAYER WITH OPTIONAL LUXURY SPA REVERB
// Plays pre-generated Microsoft Neural MP3 clips from ./voices/<key>.mp3
// via Web Audio API (with soft room reverb for indoor spa acoustic realism)
// and falls back cleanly to Web Speech API if any clip is unavailable.
// =========================================================================

const bufferCache = new Map();
const pendingFetches = new Map();
let activeSource = null;
let reverbNode = null;
let reverbWetGain = null;
let dryGain = null;
let reverbCtx = null;

function ensureAudioRouting(soundEngine) {
  const ctx = soundEngine?.ctx;
  if (!ctx) return null;
  if (reverbCtx === ctx && dryGain) return ctx;

  reverbCtx = ctx;
  dryGain = ctx.createGain();
  dryGain.gain.value = 1.0;
  dryGain.connect(soundEngine.masterGain || ctx.destination);

  // Lightweight procedural luxury marble bathhouse / spa room impulse response (0.65s warm tail)
  const sampleRate = ctx.sampleRate;
  const len = Math.floor(sampleRate * 0.65);
  const impulse = ctx.createBuffer(2, len, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2.8);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  reverbNode = ctx.createConvolver();
  reverbNode.buffer = impulse;
  reverbWetGain = ctx.createGain();
  reverbWetGain.gain.value = 0.22;
  reverbNode.connect(reverbWetGain);
  reverbWetGain.connect(soundEngine.masterGain || ctx.destination);
  return ctx;
}

async function loadVoiceBuffer(ctx, key) {
  if (bufferCache.has(key)) return bufferCache.get(key);
  if (pendingFetches.has(key)) return pendingFetches.get(key);

  const p = fetch(`./voices/${key}.mp3`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((ab) => ctx.decodeAudioData(ab))
    .then((buf) => {
      bufferCache.set(key, buf);
      pendingFetches.delete(key);
      return buf;
    })
    .catch(() => {
      pendingFetches.delete(key);
      return null;
    });

  pendingFetches.set(key, p);
  return p;
}

export function stopActiveVoice() {
  if (activeSource) {
    try {
      activeSource.stop();
    } catch {
      // already stopped
    }
    activeSource = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export async function playNeuralVoice(soundEngine, key, fallbackText = '', { reverb = true, volume = 1.0, fallbackPitch = 1.0 } = {}) {
  if (!soundEngine?.enabled) return;
  soundEngine.init?.();
  const ctx = ensureAudioRouting(soundEngine);

  stopActiveVoice();

  if (ctx) {
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }
    const buf = await loadVoiceBuffer(ctx, key);
    if (buf) {
      stopActiveVoice();
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(dryGain);
      if (reverb && reverbNode) {
        gain.connect(reverbNode);
      }
      src.onended = () => {
        if (activeSource === src) activeSource = null;
      };
      activeSource = src;
      src.start(0);
      return;
    }
  }

  // Graceful fallback to browser speechSynthesis if clip isn't available
  if (fallbackText && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance(fallbackText);
      u.lang = 'zh-CN';
      u.rate = 1.04;
      u.pitch = fallbackPitch;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }
}
