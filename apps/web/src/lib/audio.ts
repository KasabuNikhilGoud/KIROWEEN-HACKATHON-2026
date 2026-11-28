const STORAGE_KEY = "haunt_muted";
const AMBIENCE_FADE = 0.25;

type AudioContextConstructor = new () => AudioContext;
type Ambience = { stop: () => void };

let ctx: AudioContext | null = null;
let muted = readMuted();
let ambienceOn = false;
let ambience: Ambience | null = null;

function readMuted(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function persistMuted(value: boolean): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    return;
  }
}

function audioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  return typeof ctor === "function" ? ctor : null;
}

function getCtx(): AudioContext | null {
  const Ctor = audioContextConstructor();
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  return ctx;
}

function stopAmbience(): void {
  ambience?.stop();
  ambience = null;
  ambienceOn = false;
}

export function isMuted(): boolean {
  return muted;
}

export function isAmbienceOn(): boolean {
  return ambienceOn;
}

export function toggleMute(): boolean {
  muted = !muted;
  persistMuted(muted);
  if (muted) stopAmbience();
  return muted;
}

export function playExorcise(): void {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(60, now + 0.6);

  const bandpass = ac.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 800;
  bandpass.Q.value = 4;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

  osc.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.65);

  const length = Math.floor(ac.sampleRate * 0.15);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

  const noise = ac.createBufferSource();
  noise.buffer = buffer;
  const noiseGain = ac.createGain();
  noiseGain.gain.setValueAtTime(0.18, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  noise.connect(noiseGain);
  noiseGain.connect(ac.destination);
  noise.start(now);
}

export function playSummon(): void {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;

  [880, 1320, 1760].forEach((frequency, index) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency;

    const gain = ac.createGain();
    const delay = index * 0.07;
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(0.18 - index * 0.04, now + delay + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.2);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 1.2);
  });
}

export function playHaunting(): void {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;

  [110, 110 * Math.SQRT2].forEach((frequency) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.3);
    gain.gain.setValueAtTime(0.2, now + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 1.4);
  });
}

export function playSpiritHover(): void {
  if (muted || !ctx) return;
  const ac = ctx;
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1200, now);
  osc.frequency.exponentialRampToValueAtTime(900, now + 0.2);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function toggleAmbience(enable?: boolean): boolean {
  const next = enable ?? !ambienceOn;

  if (!next) {
    stopAmbience();
    return false;
  }
  if (muted || ambienceOn) return ambienceOn;

  const ac = getCtx();
  if (!ac) return false;

  const seconds = 4;
  const length = Math.floor(ac.sampleRate * seconds);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 12;
  }

  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const lowpass = ac.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 400;

  const master = ac.createGain();
  master.gain.value = 0.12;

  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 200;
  lfo.connect(lfoGain);
  lfoGain.connect(lowpass.frequency);

  source.connect(lowpass);
  lowpass.connect(master);
  master.connect(ac.destination);
  source.start();
  lfo.start();

  let stopped = false;
  ambience = {
    stop: () => {
      if (stopped) return;
      stopped = true;
      const now = ac.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + AMBIENCE_FADE);
      setTimeout(() => {
        source.stop();
        lfo.stop();
        source.disconnect();
        lfo.disconnect();
        lfoGain.disconnect();
        lowpass.disconnect();
        master.disconnect();
      }, AMBIENCE_FADE * 1000 + 50);
    },
  };
  ambienceOn = true;
  return true;
}
