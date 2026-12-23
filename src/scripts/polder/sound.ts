/** Geluid, helemaal uit WebAudio. Staat uit tot iemand het aanzet. */
let ctx: AudioContext | null = null;
let out: GainNode;
let wind: { g: GainNode; f: BiquadFilterNode };
let fire: GainNode;

function noise(c: AudioContext): AudioBufferSourceNode {
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = b;
  s.loop = true;
  s.start();
  return s;
}
function bed(c: AudioContext, type: BiquadFilterType, freq: number): { g: GainNode; f: BiquadFilterNode } {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = 0;
  noise(c).connect(f).connect(g).connect(out);
  return { g, f };
}
export const sound = {
  on: false,
  toggle(): boolean {
    this.on = !this.on;
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.connect(ctx.destination);
      wind = bed(ctx, 'bandpass', 380);
      fire = bed(ctx, 'lowpass', 900).g;
    }
    void ctx.resume();
    out.gain.setTargetAtTime(this.on ? 0.5 : 0, ctx.currentTime, 0.05);
    return this.on;
  },
  pause(hidden: boolean): void {
    if (ctx) void (hidden ? ctx.suspend() : this.on ? ctx.resume() : undefined);
  },
  air(level: number, thrust: number): void {
    if (!ctx || !this.on) return;
    wind.g.gain.setTargetAtTime(0.03 + level * 0.35, ctx.currentTime, 0.2);
    wind.f.frequency.setTargetAtTime(300 + level * 700, ctx.currentTime, 0.2);
    fire.gain.setTargetAtTime(thrust * 0.4, ctx.currentTime, 0.04);
  },
  tone(from: number, to: number, dur: number, vol = 0.25, type: OscillatorType = 'triangle'): void {
    if (!ctx || !this.on) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start();
    o.stop(t + dur);
  },
};
