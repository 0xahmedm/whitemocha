let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function out(): { a: AudioContext; to: GainNode } | null {
  if (typeof AudioContext === "undefined") return null;
  if (!ctx || !master) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { a: ctx, to: master };
}

export function setMuted(value: boolean) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(value ? 0 : 0.7, ctx.currentTime, 0.01);
}

type Tone = {
  type?: OscillatorType;
  from: number;
  to?: number;
  dur: number;
  gain: number;
  delay?: number;
};

function tone({ type = "sine", from, to = from, dur, gain, delay = 0 }: Tone) {
  const o = out();
  if (!o) return;
  const t = o.a.currentTime + delay;
  const osc = o.a.createOscillator();
  const g = o.a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(o.to);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

let noiseBuffer: AudioBuffer | null = null;
function noise(dur: number, gain: number, from: number, to: number) {
  const o = out();
  if (!o) return;
  if (!noiseBuffer) {
    noiseBuffer = o.a.createBuffer(1, o.a.sampleRate, o.a.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = o.a.currentTime;
  const src = o.a.createBufferSource();
  src.buffer = noiseBuffer;
  const f = o.a.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = o.a.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(o.to);
  src.start(t, Math.random() * 0.5, dur + 0.02);
}

export function playShot() {
  noise(0.15, 0.4, 4500, 700);
  tone({ from: 190, to: 32, dur: 0.14, gain: 0.6 });
}

export function playHit() {
  tone({ from: 1900, to: 1300, dur: 0.12, gain: 0.2 });
}

/** A saw wave squeezed through two vowel-ish filters is, legally, a duck. */
export function playQuack(pitch = 1) {
  const o = out();
  if (!o) return;
  const t = o.a.currentTime;
  const dur = 0.2 / Math.sqrt(pitch);
  const osc = o.a.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(250 * pitch, t);
  osc.frequency.linearRampToValueAtTime(330 * pitch, t + dur * 0.25);
  osc.frequency.exponentialRampToValueAtTime(170 * pitch, t + dur);
  const env = o.a.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.9, t + 0.015);
  env.gain.setValueAtTime(0.9, t + dur * 0.5);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const [freq, q, level] of [
    [1050, 5, 0.6],
    [2300, 7, 0.35],
  ] as const) {
    const f = o.a.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq * Math.sqrt(pitch);
    f.Q.value = q;
    const g = o.a.createGain();
    g.gain.value = level;
    osc.connect(f).connect(g).connect(env);
  }
  env.connect(o.to);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playJump() {
  tone({ type: "triangle", from: 220, to: 420, dur: 0.12, gain: 0.12 });
}
export function playPad() {
  tone({ type: "triangle", from: 180, to: 1100, dur: 0.35, gain: 0.3 });
}
export function playThud() {
  noise(0.35, 0.6, 500, 60);
  tone({ from: 90, to: 28, dur: 0.35, gain: 0.8 });
}
export function playEmpty() {
  tone({ type: "square", from: 900, to: 700, dur: 0.03, gain: 0.08 });
}
export function playReloaded() {
  tone({ type: "square", from: 500, dur: 0.04, gain: 0.08 });
  tone({ type: "square", from: 820, dur: 0.05, gain: 0.08, delay: 0.07 });
}
export function playUiOpen() {
  tone({ type: "triangle", from: 420, to: 760, dur: 0.12, gain: 0.16 });
}
export function playUiClose() {
  tone({ type: "triangle", from: 700, to: 380, dur: 0.12, gain: 0.14 });
}
export function playAchievement() {
  [523, 659, 784, 1047].forEach((f, i) =>
    tone({ type: "triangle", from: f, dur: 0.2, gain: 0.16, delay: i * 0.08 }),
  );
}
export function playVictory() {
  [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) =>
    tone({ type: "square", from: f, dur: i === 6 ? 0.6 : 0.16, gain: 0.09, delay: i * 0.13 }),
  );
}
