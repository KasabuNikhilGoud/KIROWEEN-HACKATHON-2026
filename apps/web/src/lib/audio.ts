let ctx: AudioContext | null = null;
let muted = localStorage.getItem("haunt_muted") === "true";
let ambienceOn = false;
let ambienceNodes: { stop: () => void } | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function isMuted(): boolean { return muted; }
export function isAmbienceOn(): boolean { return ambienceOn; }

export function toggleMute(): boolean {
  muted = !muted;
  localStorage.setItem("haunt_muted", String(muted));
  if (muted) toggleAmbience(false);
  return muted;
}

/** Eerie pitch-dropping saw + bandpass + noise burst — for exorcising memories */
export function playExorcise(): void {
  if (muted) return;
  const ac = getCtx();
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(60, now + 0.6);

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 800;
  bp.Q.value = 4;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

  osc.connect(bp);
  bp.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.65);

  // noise burst
  const bufLen = ac.sampleRate * 0.15;
  const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
  const noise = ac.createBufferSource();
  noise.buffer = buf;
  const noiseGain = ac.createGain();
  noiseGain.gain.setValueAtTime(0.18, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  noise.connect(noiseGain);
  noiseGain.connect(ac.destination);
  noise.start(now);
}

/** Ethereal high sine harmonic chime — for Séance summons and new memories */
export function playSummon(): void {
  if (muted) return;
  const ac = getCtx();
  const now = ac.currentTime;
  const freqs = [880, 1320, 1760];

  freqs.forEach((f, i) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;

    const gain = ac.createGain();
    const delay = i * 0.07;
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(0.18 - i * 0.04, now + delay + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.2);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 1.2);
  });
}

/** Low dissonant tritone drone — for viewing or resolving memory conflicts */
export function playHaunting(): void {
  if (muted) return;
  const ac = getCtx();
  const now = ac.currentTime;
  // tritone = root + augmented 4th (×√2)
  const freqs = [110, 110 * Math.SQRT2];

  freqs.forEach((f) => {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;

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

/** Soft 200ms ethereal blip — for card hover */
export function playSpiritHover(): void {
  if (muted) return;
  const ac = getCtx();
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

/** Procedural spooky wind — filtered brown noise + slow LFO sweep */
export function toggleAmbience(enable?: boolean): boolean {
  const ac = getCtx();
  const next = enable ?? !ambienceOn;

  if (!next) {
    ambienceNodes?.stop();
    ambienceNodes = null;
    ambienceOn = false;
    return false;
  }

  if (ambienceOn) return true;

  // brown noise via IIR-style accumulation
  const bufSec = 4;
  const bufLen = ac.sampleRate * bufSec;
  const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bufLen; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 12; // normalise
  }

  const source = ac.createBufferSource();
  source.buffer = buf;
  source.loop = true;

  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 400;

  const masterGain = ac.createGain();
  masterGain.gain.value = 0.12;

  // slow LFO on filter cutoff (0.05 Hz)
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 200;
  lfo.connect(lfoGain);
  lfoGain.connect(lp.frequency);

  source.connect(lp);
  lp.connect(masterGain);
  masterGain.connect(ac.destination);
  source.start();
  lfo.start();

  ambienceNodes = {
    stop: () => {
      source.stop();
      lfo.stop();
    },
  };
  ambienceOn = true;
  return true;
}
