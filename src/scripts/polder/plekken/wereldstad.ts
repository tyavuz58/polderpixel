/** Slipmile: een rondje door zes wereldsteden. Hang achter een ander, zwenk uit en schiet erlangs. */
import { Group, Vector3, type Mesh } from 'three';
import { sound } from '../sound';
import { Pool, Vox } from '../voxels';
import { clamp, dice, mix, one, tiles, type Kit, type Plek } from './plek';

/** De baan: twee rechte stukken van 2 × L met een halve cirkel (straal R) aan elke kant, rond z = C. */
const L = 15;
const R = 14;
const C = 8;
const ARC = Math.PI * R;
const LAP = 4 * L + 2 * ARC;
/** Halve breedte van de weg, en hoe ver een strook uit het midden ligt. */
const ROAD = 5;
const LANE = 2.3;
/** Plek op de baan: `off` is naar buiten. Geeft de draaiing van de auto terug. */
const along = (s: number, off: number, out: Vector3): number => {
  let d = ((s % LAP) + LAP) % LAP;
  const r = R + off;
  if (d < 2 * L) { out.set(-L + d, 0, C + r); return 0; }
  d -= 2 * L;
  if (d < ARC) { const a = d / R; out.set(L + r * Math.sin(a), 0, C + r * Math.cos(a)); return a; }
  d -= ARC;
  if (d < 2 * L) { out.set(L - d, 0, C - r); return Math.PI; }
  const a = (d - 2 * L) / R;
  out.set(-L - r * Math.sin(a), 0, C - r * Math.cos(a));
  return Math.PI + a;
};

/** Een auto uit blokjes, met de neus naar +x. Eigen vormen, zonder merk. */
function car(body: number, kind: 'coupe' | 'taxi' | 'bus' | 'pickup' | 'van'): Mesh {
  const v = new Vox(0.01);
  const long = { coupe: 6.4, taxi: 6, bus: 9.4, pickup: 7, van: 7 }[kind];
  const wide = kind === 'bus' ? 3.1 : 2.9;
  const glass = 0x1c2536;
  for (const x of [-long * 0.31, long * 0.31]) for (const z of [-wide / 2, wide / 2]) v.free([x, 0.6, z], [1.35, 1.25, 0.5], 0x121318).free([x, 0.6, z * 1.04], [0.6, 0.6, 0.5], 0x9aa2ac);
  if (kind === 'coupe') {
    v.free([0, 0.95, 0], [long, 0.9, wide], body).free([-0.2, 1.5, 0], [5.4, 0.4, wide - 0.2], body).free([-0.5, 2, 0], [3.1, 0.8, 2.4], glass).free([-0.6, 2.5, 0], [2.2, 0.3, 2.2], body);
    v.free([-2.9, 2.35, 0], [0.8, 0.22, 3.1], 0x14161c).free([-2.8, 1.95, -0.9], [0.3, 0.7, 0.2], 0x14161c).free([-2.8, 1.95, 0.9], [0.3, 0.7, 0.2], 0x14161c).free([3.1, 0.6, 0], [0.5, 0.3, 2.6], 0x14161c);
  } else if (kind === 'bus') v.free([0, 2.4, 0], [long, 3.6, wide], body).free([0.1, 3, 0], [long + 0.1, 1.1, wide + 0.1], 0xffe2a6, { glow: 0.55 }).free([0, 4.3, 0], [long - 0.6, 0.4, wide - 0.5], 0xf4f1ea);
  else if (kind === 'van') v.free([-0.4, 2, 0], [long - 0.8, 2.9, wide], body).free([2.9, 1.2, 0], [1.4, 1.3, wide], body).free([2.55, 2.4, 0], [1, 1.1, wide - 0.3], glass);
  else if (kind === 'pickup') v.free([0, 1.15, 0], [long, 1.1, wide], body).free([0.7, 2.1, 0], [2.3, 1.2, 2.5], glass).free([0.7, 2.8, 0], [2.1, 0.3, 2.5], body).free([-2.1, 1.75, 0], [2.3, 0.2, 2.2], 0x2a2d33);
  else v.free([0, 1.1, 0], [long, 1, wide], body).free([-0.3, 2, 0], [3.3, 1, 2.4], glass).free([-0.3, 2.6, 0], [2.8, 0.3, 2.4], body).free([-0.3, 3, 0], [0.8, 0.5, 1.5], 0xfff0b8, { glow: 1 });
  const low = kind === 'bus' || kind === 'van' ? 1.3 : 1.15;
  for (const z of [-wide * 0.32, wide * 0.32]) v.free([-long / 2, low, z], [0.25, 0.4, 0.8], 0xff4a38, { glow: 1 }).free([long / 2, low - 0.1, z], [0.3, 0.45, 0.8], 0xfff3cf, { glow: 1 });
  return v.mesh();
}

/** Ramen op een gevel, met hier en daar licht aan. */
function panes(v: Vox, r: () => number, x: number, z: number, w: number, y0: number, y1: number, step: number, lit: number, dark: number): void {
  const n = Math.max(2, Math.floor((w - 0.8) / 1.9));
  for (let y = y0; y < y1; y += step)
    for (let i = 0; i < n; i++) {
      const on = r() < 0.55;
      v.free([x + (i - (n - 1) / 2) * ((w - 0.6) / n), y, z], [0.95, step * 0.52, 0.2], on ? lit : dark, on ? { glow: 0.95 } : {});
    }
}
function palm(v: Vox, x: number, z: number, h: number): void {
  for (let y = 0; y < h; y++) v.free([x + y * 0.07, y + 0.3, z], [0.6, 1.05, 0.6], 0x8a6a48);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const)
    v.free([x + h * 0.07 + a * 1.1, h + 0.5, z + b * 1.1], [1.1 + Math.abs(a), 0.35, 1.1 + Math.abs(b)], 0x3f9a58, { sway: 0.06 }).free([x + h * 0.07 + a * 2.2, h, z + b * 2.2], [0.8 + Math.abs(a) * 0.6, 0.35, 0.8 + Math.abs(b) * 0.6], 0x2f8049, { sway: 0.1 });
}

/** Zes stukjes straat achter de baan, van links naar rechts. Gewone gevels, geen bestaande gebouwen. */
function skyline(v: Vox, r: () => number): void {
  const Z = -25;
  const face = Z + 4.1;
  // Hongkong: smalle torens met lichtbakken vol verzonnen tekens.
  for (const [x, w, h, c] of [[-36.6, 5, 21, 0x3a3f55], [-31.2, 5, 26, 0x2f3448]] as const) { v.free([x, h / 2, Z], [w, h, 8], c); panes(v, r, x, face, w, 5, h - 1, 1.9, 0xffd08a, 0x20242f); }
  for (const [x, y, c, h] of [[-38, 9, 0xff4f8b, 6], [-33.8, 14, 0x3fe0e8, 7], [-29.4, 8.5, 0xffc247, 5]] as const) {
    v.free([x, y, face + 1.2], [1.5, h, 0.5], 0x14161c);
    for (let i = 0; i < 3; i++) v.free([x - 0.2 + (i % 2) * 0.35, y + (i - 1) * h * 0.3, face + 1.5], [0.9, 0.35, 0.2], c, { glow: 1 }).free([x + 0.1 - (i % 2) * 0.3, y + (i - 1) * h * 0.3 + 0.55, face + 1.5], [0.35, 0.9, 0.2], c, { glow: 1 });
  }
  // Parijs: zandsteen, balkons en een grijs mansardedak.
  v.free([-21.6, 6, Z], [12, 12, 8], 0xe3cda2).free([-21.6, 13.2, Z], [11.4, 2.4, 7], 0x6d7684).free([-21.6, 14.8, Z], [9.4, 1, 5], 0x5d6675);
  panes(v, r, -21.6, face, 12, 4.4, 12, 2.7, 0xffdf9f, 0x59616f);
  for (const y of [5.9, 11.3]) v.free([-21.6, y - 2.9, face + 0.3], [11.6, 0.35, 0.6], 0x2c3038);
  for (const x of [-25.4, -21.6, -17.8]) v.free([x, 13.4, Z + 3.6], [1.2, 1.5, 0.5], 0xffdf9f, { glow: 0.9 });
  for (const [x, c] of [[-24.6, 0xa9322a], [-18.6, 0x2f6b4c]] as const) v.free([x, 2.9, face + 0.8], [4.4, 0.4, 1.6], c).free([x, 1.5, face], [4, 2.2, 0.2], 0xffe2a6, { glow: 0.8 });
  // New York: baksteen met een watertank op het dak.
  for (const [x, w, h, c] of [[-11.4, 6, 19, 0x8a4a38], [-4.9, 6, 24, 0x6f4034]] as const) { v.free([x, h / 2, Z], [w, h, 8], c).free([x, h + 0.2, Z], [w + 0.5, 0.6, 8.4], 0xb9a58e); panes(v, r, x, face, w, 3.6, h - 1, 2.1, 0xffc46b, 0x3a2a28); }
  v.free([-11.4, 21.4, Z], [3, 2.6, 3], 0x8a6a48).free([-11.4, 23.1, Z], [2.2, 0.8, 2.2], 0x4b443d);
  for (const y of [7, 11.2, 15.4]) v.free([-4.9, y, face + 0.5], [3.6, 0.25, 1], 0x23262d);
  // Rio: lichte flats met kleurige balkons en palmen.
  for (const [x, h, c] of [[3.4, 15, 0xefe6d6], [9.2, 11, 0xdfeee8]] as const) { v.free([x, h / 2, Z], [5.4, h, 8], c); for (let y = 3.4; y < h; y += 2.6) v.free([x, y, face + 0.4], [5, 0.7, 0.9], one([0x49b6a8, 0xffb04a, 0xf0795a], r())); panes(v, r, x, face, 5.4, 4.8, h, 2.6, 0xfff0c4, 0x6b8794); }
  palm(v, 6.3, -18.6, 8);
  palm(v, 12.6, -18.4, 7);
  // Marrakech: lage roze muren, een poort en lantaarns.
  v.free([20.4, 4.2, Z], [12, 8.4, 8], 0xd98a68).free([17, 9.4, Z], [4.6, 2.2, 7], 0xc8765a).free([20.4, 2.7, face], [3, 5, 0.3], 0x6b3a2c).free([20.4, 5.5, face], [1.9, 1, 0.3], 0x6b3a2c);
  for (let i = 0; i < 6; i++) v.free([15.4 + i * 2, 8.8, Z + 3.5], [1, 0.9, 1], 0xe7a17d);
  for (const x of [16.6, 24.2]) v.free([x, 5, face + 0.4], [0.9, 1.3, 0.9], 0xffb04a, { glow: 1 }).free([x, 2.4, face], [1.2, 1.7, 0.2], 0x3f8fa0);
  palm(v, 26.4, -18.6, 6);
  // Sydney: een rijtje huizen met witte balkonhekken.
  for (const [x, c] of [[29.6, 0x7fb0c8], [34, 0xf1d9a8], [38.2, 0xb9788a]] as const) {
    v.free([x, 4.8, Z], [4.2, 9.6, 8], c).free([x, 10, Z], [4.3, 0.9, 7], 0x59616f).free([x, 5.2, face + 0.9], [4, 0.3, 1.8], 0xf4f1ea).free([x, 5.9, face + 1.7], [4, 0.9, 0.15], 0xf4f1ea).free([x, 8.9, face + 0.9], [4, 0.3, 1.8], 0xf4f1ea);
    panes(v, r, x, face, 4.2, 3.2, 9, 4, 0xffe2a6, 0x4c5866);
  }
}

export function wereldstad({ root, scene, sparks }: Kit, spot: readonly [number, number, number]): Plek {
  const at = new Vector3(...spot);
  const g = new Group();
  const v = new Vox(0.03);
  const r = dice(61);
  /** Afstand tot de middenstreep van de weg. */
  const gap = (x: number, z: number): number => Math.hypot(Math.max(Math.abs(x) - L, 0), z - C) - R;
  tiles(v, -40, 40, -34, 44, (x, z) => {
    const d = gap(x, z);
    if (Math.abs(d) < ROAD) return one([0x2c2f3a, 0x30343f, 0x292c36], r());
    if (Math.abs(d) < ROAD + 2) return one([0x9a948e, 0xa39d96], r());
    if (d < 0) return one([0x4f8f58, 0x579a60, 0x488552], r());
    return z < -12 ? one([0x857f7c, 0x7d7775], r()) : one([0x4f8f58, 0x579a60, 0x488552], r());
  });
  // Strepen: in het midden om en om, en een zebrapad vooraan.
  const p = new Vector3();
  for (let s = 0; s < LAP; s += 1) {
    if (s % 6 > 2) continue;
    along(s, 0, p);
    v.free([p.x, -0.42, p.z], [1, 0.1, 0.55], 0xf1ead8, { glow: 0.2 });
  }
  for (let i = -4; i <= 4; i += 2) v.free([-9, -0.43, C + R + i], [3, 0.1, 1.1], 0xf1ead8, { glow: 0.15 });
  skyline(v, r);
  // Het park in het midden, met bomen, een kiosk en een garage waar licht brandt.
  for (const [x, z, s] of [[-17, 5, 0.9], [-12, 12, 0.8], [17, 11, 0.9], [20, 5, 0.75], [-20, 11, 0.7]] as const) v.free([x, 1 * s, z], [0.9 * s, 3 * s, 0.9 * s], 0x6b4a34).free([x, 4 * s, z], [4.2 * s, 3 * s, 4.2 * s], 0x3f8a55).free([x, 5.9 * s, z], [2.8 * s, 1.2 * s, 2.8 * s], 0x54a066);
  v.free([2, 2.2, 5], [15, 4.6, 7], 0x3b3f4b).free([2, 4.8, 5], [15.8, 0.6, 7.8], 0xffc247, { glow: 0.5 });
  for (const x of [-2.6, 2, 6.6]) v.free([x, 1.7, 8.6], [3.6, 3.4, 0.2], 0xffe2a6, { glow: 0.95 }).free([x, 2.9, 8.75], [3.6, 0.2, 0.15], 0x14161c);
  for (const [x, c] of [[-2.6, 0x8f3ce0], [6.6, 0x2b63d9]] as const) v.free([x, 0.5, 11.4], [2.6, 0.9, 4.4], c).free([x, 1.2, 11.2], [2.2, 0.7, 2.4], 0x1c2536);
  for (const [x, z] of [[-35, 30], [35, 30], [-36, 2], [36, 2], [-24, 36], [24, 36]] as const) v.free([x, 3.6, z], [0.45, 8, 0.45], 0x23262d).free([x * 0.97, 7.7, z * 0.97], [1.9, 0.5, 1.3], 0xffdf9a, { glow: 1 });
  for (const [x, z, s] of [[-31, 37, 1], [32, 38, 1.1], [-38, 22, 0.9], [38, 18, 0.9]] as const) v.free([x, 1 * s, z], [0.9 * s, 3 * s, 0.9 * s], 0x6b4a34).free([x, 4 * s, z], [4.2 * s, 3 * s, 4.2 * s], 0x3f8a55).free([x, 5.9 * s, z], [2.8 * s, 1.2 * s, 2.8 * s], 0x54a066);
  g.add(v.mesh());
  g.position.copy(at);
  root.add(g);

  const me = new Group();
  me.add(car(0xd9dce2, 'coupe'));
  scene.add(me);
  // Om en om in de andere strook: wie er één inhaalt, zit meteen achter de volgende.
  const traffic = ([[0xc8322b, 'taxi'], [0xf0ece2, 'van'], [0xf2b632, 'taxi'], [0x2f62a8, 'bus'], [0x4c8a6a, 'pickup'], [0xb9bec8, 'van']] as const).map(([c, kind], i) => {
    const m = car(c, kind);
    scene.add(m);
    return { m, s: 12 + (i * LAP) / 6, lane: i % 2 };
  });
  /** Acht lampjes langs het park: je Flow. */
  const lamps = new Pool(8);
  for (let i = 0; i < 8; i++) {
    lamps.paint(i, 0x4a4d57, 0);
    lamps.put(i, at.x - 10.5 + i * 3, 0.3, at.z + 15, 2.2, 0.8, 1);
  }
  lamps.flush();
  scene.add(lamps.mesh);

  const SLOW = 6;
  let s = 0;
  let lane = 0;
  let side = 1;
  let v0 = 13;
  let boost = 0;
  /** Hoe lang je al in de slipstream hangt. */
  let draft = 0;
  /** Jij wilt uitzwenken: zo nodig eerst nog even bijhalen. */
  let want = false;
  let slings = 0;
  let flow = 0;
  let puff = 0;
  const light = (): void => { for (let i = 0; i < 8; i++) lamps.paint(i, i < flow ? 0xffc247 : 0x4a4d57, i < flow ? 1 : 0); };
  const ahead = (): number => Math.min(...traffic.filter((t) => t.lane === lane).map((t) => (((t.s - s) % LAP) + LAP) % LAP));
  const sling = (): void => {
    want = false;
    draft = 0;
    lane = 1 - lane;
    boost = 1;
    slings++;
    flow = flow >= 8 ? 1 : flow + 1;
    light();
    sound.tone(220 + flow * 40, 620 + flow * 60, 0.3, 0.16, 'sawtooth');
    if (flow === 8) for (let i = 0; i < 40; i++) sparks.emit([at.x + (Math.random() - 0.5) * 22, 1, at.z + 15], [(Math.random() - 0.5) * 6, 9 + Math.random() * 9, (Math.random() - 0.5) * 6], { c: i % 3 ? 0xffc247 : 0x74e6ff, glow: 1, g: 14, life: 1.3, s: [0.6, 0.6, 0.6] });
  };
  const act = (): void => {
    want = true;
    if (ahead() > 11) sound.tone(150, 300, 0.25, 0.12, 'sawtooth');
  };
  const step = (dt: number): void => {
    for (const t of traffic) {
      t.s = (t.s + SLOW * dt) % LAP;
      const h = along(t.s, t.lane ? -LANE : LANE, p);
      t.m.position.set(at.x + p.x, -0.45, at.z + p.z);
      t.m.rotation.y = h;
    }
    const d = ahead();
    boost = Math.max(0, boost - dt / 1.1);
    // Dichtbij de voorganger hang je in zijn zog; anders haal je hem bij.
    const close = d < 11 && boost < 0.35;
    const speed = close ? SLOW + (d - 9.2) * 2.5 : mix(want ? 30 : 13, 24, boost);
    v0 += (speed - v0) * (1 - Math.exp(-dt * (close ? 9 : 5)));
    s = (s + v0 * dt) % LAP;
    draft = close ? draft + dt : 0;
    if (close && (want || draft > 2.1)) sling();
    side += ((lane ? -1 : 1) - side) * (1 - Math.exp(-dt * 6));
    const h = along(s, side * LANE, p);
    const turn = (lane ? -1 : 1) - side;
    me.position.set(at.x + p.x, -0.45, at.z + p.z);
    me.rotation.set(turn * 0.05, h - turn * 0.16, 0, 'YXZ');
    puff -= dt;
    if (puff <= 0) {
      puff = 0.045;
      const [dx, dz] = [Math.cos(h), -Math.sin(h)];
      // Windstrepen achter je voorganger, en een lint van licht na een slinger.
      if (close) for (const a of [-1.3, 1.3]) sparks.emit([at.x + p.x + dx * 5 - dz * a, 1 + Math.random() * 1.4, at.z + p.z + dz * 5 + dx * a], [-dx * 9, 0, -dz * 9], { c: draft > 1.1 ? 0xffc247 : 0x9eeaff, glow: 1, life: 0.55, s: [0.9, 0.18, 0.18] });
      if (boost > 0.05) for (const a of [-1, 1]) sparks.emit([at.x + p.x - dx * 3.2 - dz * a, 0.5, at.z + p.z - dz * 3.2 + dx * a], [0, 0, 0], { c: 0xff8a3a, glow: 1, life: 0.9, s: [0.8, 0.3, 0.8] });
    }
  };
  return {
    act,
    step,
    show: (on) => { me.visible = lamps.mesh.visible = on; for (const t of traffic) t.m.visible = on; },
    state: () => ({ slings, flow: clamp(flow, 0, 8) }),
  };
}
