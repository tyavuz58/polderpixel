/** Geluid, helemaal uit WebAudio. Staat uit tot iemand het aanzet. */
let ctx: AudioContext | null = null;
let out: GainNode;
let wind: { g: GainNode; f: BiquadFilterNode };
let fire: GainNode;
/** Wanneer de volgende vogel fluit. */
let chirp = 0;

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
      // Een begrenzer erachter: hard genoeg op een telefoon, zonder kraken als alles tegelijk klinkt.
      out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      wind = bed(ctx, 'bandpass', 380);
      fire = bed(ctx, 'lowpass', 900).g;
    }
    // Een iPhone op stil dempt gewoon webgeluid. Wie hier op de knop tikt, wil het horen.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = this.on ? 'playback' : 'auto';
    void ctx.resume();
    out.gain.setTargetAtTime(this.on ? 0.9 : 0, ctx.currentTime, 0.02);
    // Twee tonen als antwoord op de tik.
    if (this.on) { this.tone(523, 523, 0.3, 0.3, 'sine'); this.tone(784, 784, 0.6, 0.3, 'sine', 0.12); chirp = ctx.currentTime + 1.2; }
    return this.on;
  },
  pause(hidden: boolean): void {
    if (ctx) void (hidden ? ctx.suspend() : this.on ? ctx.resume() : undefined);
  },
  /** De wind, de vlam van de raketfiets, en buiten overdag een vogel. */
  air(level: number, thrust: number, birds: boolean): void {
    if (!ctx || !this.on) return;
    wind.g.gain.setTargetAtTime(0.2 + level * 0.5, ctx.currentTime, 0.2);
    wind.f.frequency.setTargetAtTime(300 + level * 700, ctx.currentTime, 0.2);
    fire.gain.setTargetAtTime(thrust * 0.4, ctx.currentTime, 0.04);
    if (birds && ctx.currentTime > chirp) {
      const f = 1900 + Math.random() * 900;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.tone(f, f * (i % 2 ? 0.8 : 1.3), 0.11, 0.09, 'sine', i * 0.13);
      chirp = ctx.currentTime + 2.5 + Math.random() * 4;
    }
  },
  tone(from: number, to: number, dur: number, vol = 0.25, type: OscillatorType = 'triangle', wait = 0): void {
    if (!ctx || !this.on) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + wait;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur);
  },
};
