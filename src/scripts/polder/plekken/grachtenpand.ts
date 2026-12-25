/** Delft Slide: stukken schuiven door de deur in hun eigen kleur, en bij elk stuk knapt een grauw grachtenpand een beetje op. */
import { Group, Vector3, type Mesh } from 'three';
import { sound } from '../sound';
import { Vox } from '../voxels';
import { ball, clamp, dice, one, tiles, type Kit, type Plek } from './plek';

/** Eén vakje van het bord; het bord is W × D vakjes. */
const CELL = 4.4;
const W = 6;
const D = 5;
/** Midden van het bord, vanaf de plek. */
const B = { x: 0, z: 15 };
const cx = (x: number): number => B.x + (x - (W - 1) / 2) * CELL;
const cz = (z: number): number => B.z + (z - (D - 1) / 2) * CELL;

/** Per kleur: het stuk en zijn lichte tegel. De tekening erop staat in `sign`. */
const GLAZE = [
  [0xb8362c, 0xf3d5cc],
  [0x2a4fa8, 0xd3dcf2],
  [0x35a3ac, 0xd2ecea],
  [0xc08a17, 0xf5e4bb],
  [0x9a4585, 0xf0d6e6],
  [0x3f9d5c, 0xd6eed6],
] as const;
/** De stukken in de volgorde waarin ze naar buiten gaan: vakjes en route. */
const PIECES: { c: number; cells: [number, number][]; path: [number, number][] }[] = [
  { c: 5, cells: [[1, 3], [2, 3], [3, 3]], path: [[-5, 0]] },
  { c: 2, cells: [[3, 2], [4, 2]], path: [[4, 0]] },
  { c: 3, cells: [[2, 1], [2, 2]], path: [[1, 0], [1, 5]] },
  { c: 0, cells: [[4, 0], [5, 0], [5, 1]], path: [[3, 0]] },
  { c: 4, cells: [[5, 3], [4, 4], [5, 4]], path: [[0, 3]] },
  { c: 1, cells: [[0, 0], [1, 0], [0, 1]], path: [[0, -3]] },
];
/** Deuren in de rand: kleur, kant, eerste vakje, aantal vakjes. */
const DOORS: [number, 'l' | 'r' | 't' | 'b', number, number][] = [[5, 'l', 3, 1], [2, 'r', 2, 1], [3, 'b', 3, 1], [0, 'r', 0, 2], [4, 'b', 4, 2], [1, 't', 0, 2]];

/** De tekening op een tegel, uit een paar blokjes. */
function sign(v: Vox, x: number, y: number, z: number, c: number): void {
  const ink = GLAZE[c]?.[0] ?? 0;
  const b = (dx: number, dz: number, w: number, d: number): void => { v.free([x + dx, y, z + dz], [w, 0.24, d], ink); };
  if (c === 0) { b(0, 0.2, 1.7, 0.9); b(-0.65, -0.55, 0.42, 0.8); b(0, -0.65, 0.42, 0.9); b(0.65, -0.55, 0.42, 0.8); b(0, 1, 0.3, 0.9); }
  else if (c === 1) { for (const i of [-1, -0.55, 0.55, 1]) { b(i, i - 0.35, 0.5, 0.5); b(i, -i - 0.35, 0.5, 0.5); } b(0, -0.35, 0.75, 0.75); b(0, 0.7, 0.8, 1.3); }
  else if (c === 2) { b(0, 0.85, 2.2, 0.55); b(0.1, -0.35, 0.3, 2); b(0.7, -0.1, 0.8, 1); b(-0.5, 0.05, 0.6, 0.7); }
  else if (c === 3) { b(-0.8, -0.35, 0.9, 0.45); b(0.8, -0.35, 0.9, 0.45); b(-0.3, 0.05, 0.6, 0.5); b(0.3, 0.05, 0.6, 0.5); b(0, 0.45, 0.5, 0.5); }
  else if (c === 4) { for (const [dx, dz] of [[0, -0.95], [0.9, -0.25], [0.6, 0.85], [-0.6, 0.85], [-0.9, -0.25]] as const) b(dx, dz, 0.8, 0.75); b(0, 0.05, 0.55, 0.5); }
  else { b(0, 0, 1.3, 1.3); b(0, 0, 0.6, 2.2); b(0, 0, 2.2, 0.6); }
}

function piece(p: (typeof PIECES)[number]): Mesh {
  const v = new Vox(0);
  const [dark, light] = GLAZE[p.c] ?? GLAZE[0];
  const has = (x: number, z: number): boolean => p.cells.some(([a, b]) => a === x && b === z);
  for (const [x, z] of p.cells) {
    v.free([cx(x), 0.9, cz(z)], [CELL - 0.35, 1.5, CELL - 0.35], dark);
    // Buren van hetzelfde stuk zitten aan elkaar vast.
    if (has(x + 1, z)) v.free([cx(x) + CELL / 2, 0.9, cz(z)], [0.6, 1.5, CELL - 0.35], dark);
    if (has(x, z + 1)) v.free([cx(x), 0.9, cz(z) + CELL / 2], [CELL - 0.35, 1.5, 0.6], dark);
    v.free([cx(x), 1.7, cz(z)], [CELL - 1.1, 0.24, CELL - 1.1], light, { glow: 0.12 });
    sign(v, cx(x), 1.86, cz(z), p.c);
  }
  return v.mesh();
}

/** Een grachtenpand in lagen: eerst grauw, en per klus één laag nieuw. */
interface House { old: Mesh[]; fresh: Mesh[]; pop: number[] }
/** Muur, voordeur en gevel van de drie panden. */
const FRONTS = [
  { wall: 0xb5573a, door: 0x2a4fa8, trim: 0xfff8ea, w: 15, h: 15, gable: 'trap' },
  { wall: 0x7d3f3a, door: 0x2f7d5b, trim: 0xfff3d8, w: 14, h: 18, gable: 'hals' },
  { wall: 0xd9a35c, door: 0xb8362c, trim: 0xfff8ea, w: 15, h: 14, gable: 'punt' },
] as const;
/** De klussen op volgorde: ramen, voordeur, muur, bloembakken, gevel, licht. */
const JOBS = 6;

function front(f: (typeof FRONTS)[number], x: number, z: number): { base: Mesh; old: Mesh[]; fresh: Mesh[] } {
  const { w, h } = f;
  const face = z + 5;
  const rows = [h * 0.42, h * 0.74];
  const cols = [-w * 0.3, 0, w * 0.3];
  const make = (draw: (v: Vox) => void): Mesh => {
    const v = new Vox(0.03);
    draw(v);
    return v.mesh();
  };
  const wall = (v: Vox, c: number): void => { v.free([x, h / 2, z], [w, h, 10], c); };
  const gable = (v: Vox, c: number, edge: number): void => {
    if (f.gable === 'trap') for (let i = 0; i < 4; i++) v.free([x, h + 0.9 + i * 1.8, z + 3], [w - 1 - i * 3.6, 1.8, 4], c).free([x, h + 1.9 + i * 1.8, z + 3], [w - 0.6 - i * 3.6, 0.35, 4.3], edge);
    else if (f.gable === 'hals') v.free([x, h + 1, z + 3], [w, 2, 4], c).free([x, h + 4, z + 3], [w * 0.46, 5, 4], c).free([x - w * 0.34, h + 2.8, z + 3], [2, 2.4, 4], edge).free([x + w * 0.34, h + 2.8, z + 3], [2, 2.4, 4], edge).free([x, h + 6.8, z + 3], [w * 0.56, 0.8, 4.4], edge);
    else for (let i = 0; i < 7; i++) v.free([x, h + 0.5 + i, z + 3], [w - 0.6 - i * 2, 1, 4], c).free([x - (w - 0.6 - i * 2) / 2, h + 0.5 + i, z + 3], [0.8, 1.05, 4.3], edge).free([x + (w - 0.6 - i * 2) / 2, h + 0.5 + i, z + 3], [0.8, 1.05, 4.3], edge);
    v.free([x, h + 4.2, face + 0.1], [1.8, 1.8, 0.3], edge);
  };
  const grey = 0x8d8880;
  return {
    // De stoep blijft altijd staan.
    base: make((v) => v.free([x, 0.3, face + 0.9], [4.4, 0.9, 2], 0xb9b4a8).free([x, h - 0.4, z - 2], [w - 1, 3, 5], 0x5a5048)),
    old: [
      make((v) => { for (const y of rows) for (const c of cols) v.free([x + c, y, face + 0.1], [2.6, 3.4, 0.3], 0x3d4048).free([x + c, y, face + 0.3], [3.2, 0.5, 0.2], 0x6e5a48, {}); }),
      make((v) => v.free([x, 2.6, face + 0.1], [3, 4.6, 0.3], 0x4b443d).free([x, 2.8, face + 0.3], [3.6, 0.5, 0.2], 0x6e5a48)),
      make((v) => wall(v, grey)),
      make((v) => v.free([x - w * 0.3, 0.3, face + 1.4], [2.4, 0.8, 1.2], 0x6b665e)),
      make((v) => gable(v, 0x827d76, 0x6b665e)),
      make((v) => v.free([x + w * 0.3, 1.1, face + 1], [0.3, 3, 0.3], 0x5a5048)),
    ],
    fresh: [
      make((v) => { for (const y of rows) for (const c of cols) v.free([x + c, y, face + 0.12], [3.2, 4, 0.3], f.trim).free([x + c, y, face + 0.25], [2.4, 3.2, 0.25], 0xcfeeff, { glow: 0.45 }).free([x + c, y, face + 0.35], [0.3, 3.2, 0.2], f.trim).free([x + c, y + 0.3, face + 0.35], [2.4, 0.3, 0.2], f.trim); }),
      make((v) => v.free([x, 2.9, face + 0.12], [3.8, 5.4, 0.3], f.trim).free([x, 2.6, face + 0.3], [2.8, 4.6, 0.3], f.door).free([x + 0.8, 2.5, face + 0.5], [0.4, 0.4, 0.2], 0xffd36b, { glow: 0.6 })),
      make((v) => wall(v, f.wall)),
      make((v) => { for (const c of cols) { v.free([x + c, rows[0]! - 2.3, face + 0.9], [3.2, 0.7, 1], 0x6b4a34); for (let i = 0; i < 4; i++) v.free([x + c - 1.1 + i * 0.75, rows[0]! - 1.6, face + 0.9], [0.65, 0.8, 0.8], i % 2 ? 0xff5d73 : 0xffd04a, { sway: 0.08 }); } }),
      make((v) => gable(v, f.wall, f.trim)),
      make((v) => v.free([x + w * 0.28, 2.6, face + 1.4], [0.35, 5.6, 0.35], 0x22304f).free([x + w * 0.28, 5.8, face + 1.4], [1.2, 1.4, 1.2], 0xffdf9a, { glow: 1 }).free([x + w * 0.28, 6.7, face + 1.4], [1.5, 0.4, 1.5], 0x22304f)),
    ],
  };
}

export function grachtenpand({ root, scene, sparks }: Kit, spot: readonly [number, number, number]): Plek {
  const at = new Vector3(...spot);
  const g = new Group();
  const v = new Vox(0.03);
  const r = dice(23);
  // Klinkers op de kade, water in de gracht, en gras achter de huizen.
  const quay = [0xc9b08e, 0xc2a682, 0xd0b896];
  tiles(v, -40, 40, -34, 44, (_, z) => (z < -18 ? one([0x5dbb63, 0x66c46c, 0x56b05c], r()) : z > -14 && z < -2 ? null : one(quay, r())));
  tiles(v, -40, 40, -14, -2, (_, z) => (z > -4 ? 0x3f8fb0 : one([0x357fa6, 0x3a88ad], r())), -1.8, 0.25);
  for (let x = -38; x < 40; x += 4) v.free([x, -0.3, -1.7], [3.9, 1, 1], 0xe2d8c4).free([x, -0.6, -14.2], [3.9, 1.4, 1], 0xb9b4a8);
  // De houten vloer waar het bord op ligt.
  const bw = W * CELL;
  const bd = D * CELL;
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) v.free([B.x - 15 + k * 15 + (i % 2 ? 2 : -2) * (k === 1 ? 1 : 0), -0.42, B.z - 14 + i * 3.5], [14.8, 0.5, 3.35], one([0xb98a5c, 0xc4956a, 0xae8052], r()));
  // Het bord: room, met een blauwe bies en deuren in kleur.
  v.free([B.x, -0.15, B.z], [bw + 3.4, 0.7, bd + 3.4], 0x2a4fa8).free([B.x, 0, B.z], [bw + 2.8, 0.7, bd + 2.8], 0xfffbf3);
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) v.free([cx(x), 0.32, cz(z)], [CELL, 0.12, CELL], (x + z) % 2 ? 0xf1e8d8 : 0xe8ddc9);
  for (const [c, side, from, n] of DOORS) {
    const ink = GLAZE[c]?.[0] ?? 0;
    const long = n * CELL - 0.3;
    const mid = from + (n - 1) / 2;
    if (side === 'l' || side === 'r') v.free([B.x + (side === 'l' ? -1 : 1) * (bw / 2 + 0.8), 0.5, cz(mid)], [1.5, 1, long], ink, { glow: 0.15 });
    else v.free([cx(mid), 0.5, B.z + (side === 't' ? -1 : 1) * (bd / 2 + 0.8)], [long, 1, 1.5], ink, { glow: 0.15 });
  }
  // Bomen, lantaarns, een bank en potten met tulpen.
  for (const [x, z, s] of [[-30, 4, 1.2], [31, 5, 1.2], [-34, 27, 1], [35, 30, 1.1], [-33, -24, 1.2], [36, -25, 1.1]] as const) ball(v, x, z, s);
  for (const x of [-22, 22]) v.free([x, 3.6, 1.4], [0.5, 8, 0.5], 0x22304f).free([x, 8.2, 1.4], [1.4, 1.5, 1.4], 0xffdf9a, { glow: 1 }).free([x, 9.2, 1.4], [1.9, 0.5, 1.9], 0x22304f);
  v.free([-27, 1, 17], [2.4, 0.5, 8], 0x8a5a3c).free([-28.2, 2.2, 17], [0.4, 2, 8], 0x8a5a3c);
  for (const [x, z, c] of [[24, 12, 0xff5d73], [24, 17, 0xffd04a], [24, 22, 0xb07bff], [-24, 27, 0xff8f6b]] as const) {
    v.free([x, 0.5, z], [2.4, 2, 2.4], 0xb5573a);
    for (let i = 0; i < 4; i++) v.free([x - 0.6 + (i % 2) * 1.2, 2, z - 0.6 + (i > 1 ? 1.2 : 0)], [0.25, 1.4, 0.25], 0x3e8e41, { sway: 0.15 }).free([x - 0.6 + (i % 2) * 1.2, 2.9, z - 0.6 + (i > 1 ? 1.2 : 0)], [0.85, 0.9, 0.85], c, { sway: 0.15 });
  }
  g.add(v.mesh());

  const houses: House[] = FRONTS.map((f, i) => {
    const { base, old, fresh } = front(f, (i - 1) * 16.5, -23);
    g.add(base, ...old, ...fresh);
    for (const m of fresh) m.visible = false;
    return { old, fresh, pop: fresh.map(() => 1) };
  });
  g.position.copy(at);
  root.add(g);

  const meshes = PIECES.map((p) => {
    const m = piece(p);
    scene.add(m);
    return m;
  });
  // Een bootje in de gracht, en een hond die over de kade scharrelt.
  const boat = new Group();
  boat.add(new Vox(0).free([0, 0, 0], [9, 1.6, 3.6], 0x22304f).free([0, 0.9, 0], [9.4, 0.4, 4], 0xb8362c).free([-0.6, 2, 0], [5, 2, 2.8], 0xfff8ea).free([-0.6, 2.1, 1.42], [4, 1, 0.2], 0xcfeeff, { glow: 0.5 }).free([-0.6, 3.2, 0], [5.8, 0.4, 3.4], 0x8a5a3c).free([-4.2, 2.6, 0], [0.25, 3.4, 0.25], 0x8a5a3c).mesh());
  scene.add(boat);
  const dog = new Group();
  const tail = new Vox(0).free([0, 0.5, 0], [0.35, 1.1, 0.35], 0xb5672f).mesh();
  tail.position.set(-1.3, 1.6, 0);
  dog.add(new Vox(0).free([0, 1.3, 0], [2.6, 1.2, 1.2], 0xfff8ea).free([-0.3, 1.5, 0], [1.1, 0.9, 1.26], 0xb5672f).free([1.5, 2.2, 0], [1.2, 1.2, 1.2], 0xfff8ea).free([1.4, 2.3, 0.6], [0.6, 1, 0.3], 0xb5672f).free([1.4, 2.3, -0.6], [0.6, 1, 0.3], 0xb5672f).free([2.2, 2, 0], [0.5, 0.5, 0.6], 0x22304f).free([-0.9, 0.4, 0.4], [0.4, 0.9, 0.35], 0xfff8ea).free([-0.9, 0.4, -0.4], [0.4, 0.9, 0.35], 0xfff8ea).free([0.9, 0.4, 0.4], [0.4, 0.9, 0.35], 0xfff8ea).free([0.9, 0.4, -0.4], [0.4, 0.9, 0.35], 0xfff8ea).mesh(), tail);
  scene.add(dog);

  /** Hoe ver elk stuk is: 0 op het bord, 1 door de deur. */
  const gone = PIECES.map(() => 0);
  let next = 0;
  /** Zoveel stukken wachten nog op hun beurt na een tik. */
  let queue = 0;
  let idle = 1.6;
  let slides = 0;
  let done = 0;
  /** Het nieuwe bord valt op zijn plek (0 → 1). */
  let deal = 1;
  let rest = 0;
  const act = (): void => { queue = Math.min(3, queue + 1); };
  const job = (): void => {
    const h = houses[Math.floor(done / JOBS)];
    const k = done % JOBS;
    const [a, b] = [h?.old[k], h?.fresh[k]];
    if (h && a && b) {
      a.visible = false;
      b.visible = true;
      h.pop[k] = 0;
      const x = at.x + (Math.floor(done / JOBS) - 1) * 16.5;
      for (let i = 0; i < 14; i++) sparks.emit([x + (Math.random() - 0.5) * 13, 2 + Math.random() * 14, at.z - 17], [(Math.random() - 0.5) * 4, 2 + Math.random() * 4, 3 + Math.random() * 3], { c: i % 3 ? 0xffe9a8 : 0xfffbf3, glow: 0.8, g: 6, life: 0.9, s: [0.45, 0.45, 0.45] });
    }
    done++;
  };
  const again = (): void => {
    done = 0;
    for (const h of houses) {
      for (const m of h.old) m.visible = true;
      for (const m of h.fresh) m.visible = false;
    }
  };
  const step = (dt: number, time: number): void => {
    idle += dt;
    deal = Math.min(1, deal + dt / 0.9);
    // Zonder tik schuift er om de paar tellen vanzelf een stuk weg.
    if (idle > 3.2) act();
    const last = gone[next - 1] ?? 1;
    if (queue > 0 && deal >= 1 && next < PIECES.length && last > 0.45) {
      queue--;
      idle = 0;
      gone[next] = 0.001;
      next++;
      slides++;
      sound.tone(330 + next * 40, 260 + next * 40, 0.16, 0.12, 'sine');
    }
    PIECES.forEach((p, i) => {
      const m = meshes[i] as Mesh;
      let k = gone[i] ?? 0;
      if (k > 0 && k < 1) {
        const was = k;
        k = gone[i] = Math.min(1, k + dt / (0.55 + p.path.length * 0.22));
        if (k >= 1 && was < 1) {
          const e = p.path[p.path.length - 1] ?? [0, 0];
          const c = p.cells[0] ?? [0, 0];
          for (let n = 0; n < 16; n++) sparks.emit([at.x + cx(c[0] + e[0]) + (Math.random() - 0.5) * 4, 1.5, at.z + cz(c[1] + e[1]) + (Math.random() - 0.5) * 4], [(Math.random() - 0.5) * 7, 5 + Math.random() * 5, (Math.random() - 0.5) * 7], { c: GLAZE[p.c]?.[n % 2] ?? 0xffffff, glow: 0.3, g: 16, life: 0.8, s: [0.6, 0.6, 0.6] });
          sound.tone(880 + i * 90, 1320 + i * 90, 0.35, 0.16, 'sine');
          job();
          if (i === PIECES.length - 1) rest = done >= houses.length * JOBS ? 5 : 1.1;
        }
      }
      // Langs de route, hoek voor hoek; voorbij de deur krimpt het stuk weg.
      const e = k * k * (3 - 2 * k) * p.path.length;
      let [x, z] = [0, 0];
      p.path.forEach(([a, b], n) => {
        const f = clamp(e - n);
        const [pa, pb] = p.path[n - 1] ?? [0, 0];
        x += (a - pa) * f;
        z += (b - pb) * f;
      });
      const s = k > 0.78 ? 1 - (k - 0.78) / 0.22 : 1;
      // Een vers bord valt stuk voor stuk op zijn plek.
      const fall = clamp(deal * 1.8 - i * 0.14);
      const mid = p.cells.reduce((q, c) => [q[0] + cx(c[0]) / p.cells.length, q[1] + cz(c[1]) / p.cells.length] as [number, number], [0, 0] as [number, number]);
      m.visible = k < 1 && fall > 0;
      m.scale.setScalar(Math.max(0.001, s));
      m.position.set(at.x + x * CELL + mid[0] * (1 - s), (1 - fall) * (1 - fall) * 14, at.z + z * CELL + mid[1] * (1 - s));
    });
    if (rest > 0) {
      rest -= dt;
      if (rest <= 0) {
        // Zijn alle drie de panden klaar, dan begint de straat opnieuw.
        if (done >= houses.length * JOBS) again();
        gone.fill(0);
        next = 0;
        deal = 0;
        idle = 0;
      }
    }
    for (const h of houses)
      h.pop.forEach((k, i) => {
        if (k >= 1) return;
        const n = (h.pop[i] = Math.min(1, k + dt / 0.45));
        // Kort naar voren springen: zo zie je waar er iets nieuw is.
        (h.fresh[i] as Mesh).position.z = Math.sin(n * Math.PI) * 1.1;
      });
    boat.position.set(at.x + Math.sin(time * 0.11) * 27, -0.9 + Math.sin(time * 1.6) * 0.12, at.z - 8);
    boat.rotation.set(Math.sin(time * 1.2) * 0.03, Math.cos(time * 0.11) > 0 ? 0 : Math.PI, 0);
    const walk = Math.sin(time * 0.35);
    const going = Math.cos(time * 0.35);
    dog.position.set(at.x + walk * 16, -0.5 + Math.abs(Math.sin(time * 8)) * 0.2 * Math.min(1, Math.abs(going) * 3), at.z - 15.7);
    dog.rotation.y = going > 0 ? 0 : Math.PI;
    tail.rotation.x = Math.sin(time * 14) * 0.6;
  };
  return {
    act,
    step,
    show: (on) => { boat.visible = dog.visible = on; meshes.forEach((m, i) => { m.visible = on && (gone[i] ?? 0) < 1; }); },
    state: () => ({ slides, fixed: done }),
  };
}
