/** Het landschap: één polder met veertien plekken. Alles is hier zelf gebouwd, blokje voor blokje. */
import { Group, type Mesh } from 'three';
import { pixelWord } from '../../lib/pixels';
import { Vox } from './voxels';

export const SPOT = {
  mill: [0, 0, 0],
  canal: [110, 0, 30],
  street: [205, 0, -40],
  dike: [110, 0, -150],
  gate: [22, 0, -95],
  sea: [-178, 0, -170],
  belfry: [-122, 0, -40],
  bulbs: [-100, 0, 85],
  yard: [20, 0, 110],
  beach: [-70, 0, 196],
  light: [-228, 0, 40],
  house: [150, 0, 140],
  city: [250, 0, 75],
  mist: [-50, 0, -105],
} as const;
/** Grond die een plek zelf legt: x van, x tot, z van, z tot. */
const LAND: Record<keyof typeof SPOT, [number, number, number, number]> = {
  mill: [-30, 30, -30, 30],
  canal: [-44, 44, -20, 34],
  street: [-40, 40, -14, 48],
  dike: [-44, 44, -10, 34],
  gate: [-30, 30, -30, 48],
  sea: [-46, 46, -40, 62],
  belfry: [-30, 30, -26, 40],
  bulbs: [-40, 40, -34, 46],
  yard: [-40, 40, -34, 44],
  beach: [-40, 40, -44, 44],
  light: [-44, 44, -46, 40],
  house: [-40, 40, -34, 44],
  city: [-40, 40, -34, 44],
  mist: [-34, 34, -30, 46],
};

const GRASS = [0x5fae3f, 0x6dbe45, 0x58a23b];
const rnd = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const pick = <T>(a: readonly T[], r: number): T => a[Math.floor(Math.abs(r) * a.length) % a.length] as T;

function tree(v: Vox, x: number, y: number, z: number, c = 0x2f6b3c, h = 3): void {
  v.box(x, y, z, 1, h, 1, 0x5b4331);
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 4; j++)
      for (let k = -2; k <= 2; k++)
        if (Math.abs(i) + Math.abs(k) + Math.abs(j - 1.5) < 4.2) v.set(x + i, y + h + j, z + k, c, { sway: 0.05 });
}

/** Fiets op zijn standaard, van opzij gezien. */
function bicycle(v: Vox, x: number, y: number, z: number, c: number): void {
  for (const cx of [-1.3, 1.3]) for (let a = 0; a < 14; a++) v.free([x + cx + Math.cos((a * Math.PI) / 7) * 0.85, y + 0.95 + Math.sin((a * Math.PI) / 7) * 0.85, z], [0.4, 0.4, 0.2], 0x14161f);
  v.free([x, y + 1.7, z], [2.2, 0.24, 0.24], c).free([x - 0.4, y + 1.1, z], [1.7, 0.24, 0.24], c).free([x - 0.7, y + 1.7, z], [0.24, 1.4, 0.24], c).free([x + 1.15, y + 1.8, z], [0.24, 1.6, 0.24], c);
  v.free([x - 0.7, y + 2.5, z], [0.9, 0.26, 0.4], 0x2e1c14).free([x + 1.1, y + 2.6, z], [0.3, 0.24, 1.3], 0x14161f);
}
function lamp(v: Vox, x: number, y: number, z: number, h = 8): void {
  v.free([x, y + h / 2, z], [0.5, h, 0.5], 0x2e2a30).free([x, y + 0.4, z], [1, 0.8, 1], 0x2e2a30).free([x, y + h + 0.6, z], [1.4, 1.5, 1.4], 0xffdf9a, { glow: 1 }).free([x, y + h + 1.6, z], [1.9, 0.5, 1.9], 0x2e2a30);
}
function tulips(v: Vox, x: number, y: number, z: number, c: number): void {
  v.free([x, y + 0.5, z], [2.6, 1, 1.4], 0x6b4f3a);
  for (let i = 0; i < 6; i++) v.free([x - 1 + (i % 3), y + 1.5, z - 0.3 + (i > 2 ? 0.6 : 0)], [0.18, 1.1, 0.18], 0x3e8e41, { sway: 0.25 }).free([x - 1 + (i % 3), y + 2.2, z - 0.3 + (i > 2 ? 0.6 : 0)], [0.6, 0.7, 0.6], c, { sway: 0.25, glow: 0.15 });
}
function cow(v: Vox, x: number, y: number, z: number, d = 1): void {
  v.free([x, y + 1.9, z], [3.4, 1.7, 1.5], 0xf4f1ea).free([x - 0.6, y + 2.1, z], [1.1, 1.4, 1.56], 0x2a2524).free([x + 1.1 * d, y + 2.4, z], [0.7, 0.8, 1.56], 0x2a2524);
  v.free([x + 2.1 * d, y + 2.6, z], [1.2, 1.1, 1], 0x2a2524).free([x + 2.8 * d, y + 2.4, z], [0.4, 0.6, 0.8], 0xf0b8a8);
  for (const a of [-1.3, 1.3]) for (const b of [-0.5, 0.5]) v.free([x + a, y + 0.55, z + b], [0.4, 1.1, 0.4], 0xf4f1ea);
}
function sheep(v: Vox, x: number, y: number, z: number): void {
  v.free([x, y + 0.9, z], [1.9, 1.2, 1.2], 0xf4f1ea).free([x + 1.2, y + 1.3, z], [0.6, 0.7, 0.7], 0x3a2f2c).free([x, y + 0.2, z], [1.3, 0.5, 0.8], 0x3a2f2c);
}
function fence(v: Vox, x: number, y: number, z: number, n: number): void {
  for (let i = 0; i <= n; i++) v.free([x + i * 3, y + 0.8, z], [0.35, 1.7, 0.35], 0x8a6a4c);
  for (const h of [0.6, 1.2]) v.free([x + n * 1.5, y + h, z], [n * 3, 0.22, 0.2], 0xa58058);
}

export interface MillHead {
  root: Group;
  /** Draait met de wind. */
  sails: Group;
  /** De vier wieken; schaal 0 → 1 maakt van het logo een molen. */
  blades: Group[];
  pixels: Mesh[];
  pol: Mesh;
}

/** Het logo als molenkop: Pol in het midden, vier gele pixels, en daaruit de wieken. */
function millHead(size: number, bladeLength: number): MillHead {
  const root = new Group();
  const sails = new Group();
  const u = size / 30;
  const blades: Group[] = [];
  const pixels: Mesh[] = [];
  // Zelfde plekken als in het logo (y loopt daar naar beneden).
  for (const [i, [x, y]] of ([[-1, -49], [19, -1], [-29, 19], [-49, -29]] as const).entries()) {
    const cx = (x + 15) * u;
    const cy = -(y + 15) * u;
    const px = new Vox(0).free([0, 0, 0], [size, size, size * 0.6], 0xffc21a, { glow: 0.75 }).mesh();
    px.position.set(cx, cy, 0);
    pixels.push(px);
    sails.add(px);
    const arm = new Group();
    const v = new Vox(0.03);
    const l = bladeLength;
    v.free([0, l / 2, -0.1], [size * 0.16, l, size * 0.16], 0x6b4f3a);
    for (let k = 0; k < 7; k++) v.free([size * 0.42, (k + 1.4) * (l / 8), -0.1], [size * 0.86, size * 0.09, size * 0.1], 0x6b4f3a);
    v.free([size * 0.46, l * 0.55, -0.22], [size * 0.7, l * 0.78, size * 0.05], 0xf4f1ea);
    arm.add(v.mesh());
    const out = [0, -Math.PI / 2, Math.PI, Math.PI / 2][[0, 1, 2, 3].indexOf(i)] ?? 0;
    // Volgorde in het logo: boven, rechts, onder, links.
    arm.rotation.z = [0, -Math.PI / 2, Math.PI, Math.PI / 2][i] ?? out;
    arm.position.set(cx * (i % 2 ? 1 : 0.2), cy * (i % 2 ? 0.2 : 1), 0);
    blades.push(arm);
    sails.add(arm);
  }
  root.add(sails);
  const pol = cube(size);
  pol.position.z = size * 0.12;
  root.add(pol);
  return { root, sails, blades, pixels, pol };
}

/** Pol: een wit blokje met twee ogen. */
export function cube(size: number): Mesh {
  return new Vox(0)
    .free([0, 0, 0], [size, size, size], 0xf4f1ea, { glow: 0.7 })
    .free([-0.18 * size, 0.05 * size, 0.5 * size], [size / 6, size * 0.3, size * 0.04], 0x15172b)
    .free([0.18 * size, 0.05 * size, 0.5 * size], [size / 6, size * 0.3, size * 0.04], 0x15172b)
    .mesh();
}

function grassPatch(v: Vox, half: number, seed: number, skip: (x: number, z: number) => boolean): void {
  const r = rnd(seed);
  for (let x = -half; x < half; x++)
    for (let z = -half; z < half; z++) {
      if (skip(x, z)) continue;
      v.set(x, -1, z, GRASS[(((x >> 3) + (z >> 2)) % 3 + 3) % 3] as number);
      if (r() < 0.12) v.free([x + r() - 0.5, -0.1, z + r() - 0.5], [0.16, 0.7 + r() * 0.7, 0.16], pick([0x86cf55, 0x4c9437], r()), { sway: 0.5 });
    }
}

export interface World {
  root: Group;
  mill: MillHead;
  clouds: Mesh[];
  bike: Group;
  coins: Mesh[];
  bar: Mesh;
  people: Mesh[];
  basket: Group;
  slime: () => Group;
  tower: () => { root: Group; sails: Group };
  /** Held in het midden van de ruïne, met zwaarden om zich heen. */
  hero: Group;
  blades: Group;
  monster: (kind: number) => Group;
  /** Onderzeeër en duikklok van Fathomglow; beide in wereldmaten. */
  sub: Group;
  bell: Group;
  swimmer: (kind: number) => Group;
  /** De klokkentoren van Bellfall en zijn knikkers. */
  belfry: Belfry;
  marble: () => Mesh;
  /** Bootje van Tulip Tide met een lading in één kleur; de boeg wijst naar +x. */
  boat: (color: number) => Group;
  balloon: Group;
}
export interface Belfry {
  /** Klokken en pinnen in het vlak van de toren: x en y in maten van de plek zelf. */
  bells: { g: Group; x: number; y: number }[];
  pegs: readonly (readonly [number, number])[];
  hopper: Group;
}

function buildMill(root: Group): MillHead {
  const g = new Group();
  const v = new Vox();
  const ditch = (x: number, z: number): boolean => (z > 9 && z < 13) || (x > 15 && x < 18 && z <= 9);
  grassPatch(v, 30, 11, ditch);
  for (let x = -30; x < 30; x++)
    for (let z = -30; z < 30; z++)
      if (ditch(x, z)) v.set(x, -2, z, pick([0x2a8fa3, 0x2f9bb0], ((x * 7 + z * 13) % 5) / 5 + 0.01), { wave: 0.8 });
  // Tulpenvelden in banen.
  [0xe5484d, 0xffc21a, 0xf28cb1, 0xf28c28, 0xf4f1ea].forEach((c, i) => {
    for (let x = -29; x < 29; x++) {
      const z = 15 + i * 2;
      v.set(x, -1, z, 0x6b4f3a);
      v.free([x, 0, z], [0.18, 1.1, 0.18], 0x3e8e41, { sway: 0.35 });
      v.free([x, 0.72, z], [0.55, 0.55, 0.55], c, { sway: 0.35 });
    }
  });
  // Molen: taps, met een omloop.
  for (let y = 0; y < 17; y++) {
    const r = 5.4 - y * 0.15;
    for (let x = -6; x <= 6; x++)
      for (let z = -6; z <= 6; z++)
        if (Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.72) <= r)
          v.set(x, y, z, y > 13 ? 0x4a3a33 : y === 6 ? 0xf4f1ea : (x + y + z) % 5 === 0 ? 0x8f4a30 : 0x9c5437);
  }
  for (let x = -8; x <= 8; x++)
    for (let z = -8; z <= 8; z++) {
      const d = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.72);
      if (d > 5 && d <= 7) v.set(x, 5, z, 0x7a5a3e);
      if (d > 6.2 && d <= 7 && (x + z) % 2 === 0) v.set(x, 6, z, 0xf4f1ea);
    }
  for (let y = 17; y < 20; y++) for (let x = -4 + (y - 17); x <= 4 - (y - 17); x++) for (let z = -5; z <= 5; z++) v.set(x, y, z, 0x3a2f2c);
  v.box(-1, 0, 5, 3, 4, 1, 0x2f6b3c).box(-1, 8, 5, 2, 2, 1, 0xffd98a, { glow: 1 });
  v.box(3, 9, 4, 1, 2, 1, 0xffd98a, { glow: 1 }).box(-4, 9, 4, 1, 2, 1, 0xffd98a, { glow: 1 });
  // Boerderij en bomen.
  v.box(-24, 0, -12, 10, 4, 7, 0xb5573a).box(-22, 1, -5, 1, 2, 1, 0xffd98a, { glow: 1 }).box(-18, 1, -5, 1, 2, 1, 0xffd98a, { glow: 1 });
  for (let i = 0; i < 5; i++) v.box(-25 + i, 4 + i, -13 + i, 12 - i * 2, 1, 9 - i * 2, 0x4a3a33);
  for (const [x, z] of [[-27, 2], [22, -9], [26, 3], [-12, -20], [10, -22], [20, -20]] as const) tree(v, x, 0, z);
  for (const [x, z] of [[-14, 3], [-19, 5], [-11, -5], [11, 4], [24, -2]] as const) {
    v.free([x, 0.9, z], [1.9, 1.2, 1.2], 0xf4f1ea).free([x + 1.2, 1.3, z], [0.6, 0.7, 0.7], 0x3a2f2c);
    for (const [a, b] of [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]] as const) v.free([x + a, 0, z + b], [0.25, 0.8, 0.25], 0x3a2f2c);
  }
  g.add(v.mesh());
  const head = millHead(2.6, 11);
  // De as steekt uit, zodat de wieken vóór de omloop langs draaien (die komt tot z = 7,5).
  head.root.position.set(0, 16, 8.6);
  g.add(new Vox(0).free([0, 16, 6.4], [1.6, 1.6, 4], 0x3a2f2c).mesh());
  g.add(head.root);
  root.add(g);
  return head;
}

function buildCanal(root: Group): Pick<World, 'bike' | 'coins'> {
  const g = new Group();
  const v = new Vox();
  const r = rnd(77);
  const L = 44;
  for (let x = -L; x < L; x++) {
    for (let z = -8; z < 8; z++) v.set(x, -2, z, pick([0x2f5a8c, 0x2b5080, 0x39689b, 0x2f5a8c, 0x66608a, 0x274a78, 0x32619a], ((((x * 5 + z * 11) % 23) + 23) % 23) / 23), { wave: 0.9 });
    for (const z of [-9, 8]) for (let y = -3; y < 0; y++) v.set(x, y, z, 0x6d5a60);
    for (let z = -13; z < -9; z++) v.set(x, -1, z, 0x7a6a72);
    for (let z = 9; z < 34; z++) v.set(x, -1, z, z === 9 ? 0x8b8496 : (((x + z * 3) % 7) + 7) % 7 ? 0x565069 : 0x625c78);
  }
  // Grachtenpanden, elk met een eigen gevel.
  const walls = [0x8f3f3a, 0x6b4668, 0x4f6f66, 0xa1603c, 0x51507e, 0x94504a, 0x3f6668, 0x7d5a3c, 0x6b3f5c, 0x8a4a30, 0x4d5c7a];
  let x = -L;
  for (let i = 0; x < L - 6; i++) {
    const w = 7 + (i % 3 === 1 ? 1 : 0);
    const h = 11 + Math.floor(r() * 5);
    const c = walls[i % walls.length] as number;
    v.box(x, 0, -20, w, h, 7, c);
    const style = i % 3;
    for (let k = 0; k < 4; k++) {
      const inset = style === 0 ? k : style === 1 ? Math.min(3, k + (k > 1 ? 1 : 0)) : k === 0 ? 1 : 2;
      if (w - inset * 2 > 0) v.box(x + inset, h + k, -15, w - inset * 2, 1, 2, k === 3 ? 0xf4e6d0 : c);
    }
    for (let k = 0; k < 2; k++) v.box(x + k, h + k, -20 + k, w - k * 2, 1, 5, 0x3a3148);
    for (let y = 4; y < h - 1; y += 4)
      for (let a = 1; a < w - 1; a += 2) {
        const lit = r() < 0.62;
        v.box(x + a, y, -13, 1, 2, 1, lit ? 0xffd98a : 0x2b2748, lit ? { glow: 0.95 } : {});
      }
    v.box(x + 1, 0, -13, 1, 3, 1, 0x2e2030).box(x + 3, 0, -13, w - 4, 2, 1, 0xffcf7a, { glow: 0.85 });
    x += w;
  }
  for (let a = -L + 6; a < L; a += 13) tree(v, a, 0, -11, 0x2d5c45, 2);
  // Lichtjessnoer.
  for (let a = -L; a < L; a += 1.6) {
    const y = 19 + Math.abs(((a / 16) % 1) - 0.5) * 5;
    v.free([a, y, -6], [0.5, 0.5, 0.5], 0xffe2a0, { glow: 1 }).free([a + 0.8, y + 0.2, -6], [1.7, 0.1, 0.1], 0x14161f);
  }
  // Ophaalbrug met roodwitte slagboom.
  v.box(22, -1, -9, 5, 1, 18, 0x8a6a4c).box(21, 0, 8, 1, 7, 1, 0xf4f1ea).box(27, 0, 8, 1, 7, 1, 0xf4f1ea).box(21, 7, 8, 7, 1, 1, 0xf4f1ea);
  for (let k = 0; k < 9; k++) v.free([20 - k * 0.45, 1 + k * 0.95, 9.5], [0.7, 1, 0.7], k % 2 ? 0xf4f1ea : 0xd7262e);
  v.free([20.4, 0.6, 9.5], [1.4, 1.4, 1.4], 0x14161f).free([20.4, 1.7, 9.5], [0.7, 0.7, 0.7], 0xff4030, { glow: 1 });
  // De kade aan onze kant: fietsen, lantaarns, tulpen en een zandkleurig fietspad.
  for (let a = -L; a < L; a++) for (let z = 21; z < 27; z++) v.set(a, -1, z, z === 21 || z === 26 ? 0x8b8496 : (a + 60) % 9 < 4 && z === 23 ? 0xf4e6d0 : 0x9a4f4a);
  // Midden vrij: daar vliegt de fiets.
  for (const a of [-40, -30, -19, 31, 41]) lamp(v, a, -0.5, 11.5, 6);
  [0xe2473b, 0x1fb5a8, 0xffc21a, 0x51507e, 0xf4f1ea].forEach((c, i) => { bicycle(v, -33 + i * 4.2, -0.5, 13, c); bicycle(v, 6 + i * 4.2, -0.5, 18.6, c); });
  [0xe5484d, 0xffc21a, 0xf28cb1, 0xf28c28].forEach((c, i) => { tulips(v, -10 + i * 3.4, -0.5, 13.4, c); tulips(v, -24 + i * 3.4, -0.5, 18.6, c); });
  for (const a of [-14, 12, 34]) v.free([a, 0.7, 30], [5, 0.4, 1.6], 0x8a6a4c).free([a, 1.6, 30.8], [5, 1.2, 0.3], 0x8a6a4c).free([a - 2, 0, 30], [0.4, 1.2, 1.4], 0x2e2a30).free([a + 2, 0, 30], [0.4, 1.2, 1.4], 0x2e2a30);
  // Bootjes en een brug van licht op het water.
  v.box(4, -2, 2, 7, 1, 3, 0xe2473b).box(5, -1, 3, 5, 1, 1, 0x3b2a55).box(-16, -2, 3, 6, 1, 3, 0xf4e6d0).box(-15, -1, 4, 4, 1, 1, 0x4a3a33);
  // Woonboot.
  v.box(-34, -2, -5, 13, 2, 5, 0x2e2a3c).box(-32, 0, -4, 9, 3, 3, 0x1fb5a8).box(-30, 1, -1, 1, 1, 1, 0xffd98a, { glow: 1 }).box(-27, 1, -1, 1, 1, 1, 0xffd98a, { glow: 1 });
  g.add(v.mesh());

  // De bakfiets met raket.
  const bike = new Group();
  const b = new Vox(0.02);
  const s = 0.38;
  const at = (px: number, py: number, w: number, h: number, c: number, z = 0, d = 1, glow = 0): void => {
    b.free([(px + w / 2) * s, (py + h / 2) * s, z * s], [w * s, h * s, d * s], c, { glow });
  };
  for (const cx of [-4, 5]) for (const [a, c] of [[-1, 1.5], [0, 2], [1, 1.5], [0, -2], [-1, -1.5], [1, -1.5], [-2, 0], [2, 0], [1.6, 1], [-1.6, 1], [1.6, -1], [-1.6, -1]] as const) at(cx + a, c, 1, 1, 0x14161f);
  at(-4, 0.4, 5, 0.8, 0xe2473b);
  at(-1, 0, 0.8, 5, 0xe2473b);
  at(1, 0.6, 7.5, 0.7, 0xe2473b);
  at(1.4, 1.4, 6.6, 3.6, 0xa8703f, 0, 4.4);
  at(1.4, 4.6, 6.6, 0.7, 0xc78f58, 0, 4.8);
  at(2, 5, 1.4, 1.4, 0xff6b2c, 0.8, 1.2);
  at(4.6, 5, 1.4, 1.4, 0xffc21a, -0.8, 1.2);
  // Fietser met sjaal.
  at(-1.6, 4.6, 2.2, 4, 0x26304f, 0, 2.2);
  at(-1.4, 8.6, 2, 2, 0xf2c9a0, 0, 2);
  at(-1.7, 10.2, 2.6, 1, 0x1fb5a8, 0, 2.4);
  at(-1.7, 8, 2.6, 0.9, 0xff6b2c, 0, 2.5);
  at(-4.4, 8.1, 3, 0.7, 0xff6b2c);
  at(0.2, 6.4, 2.6, 0.9, 0x26304f, 0, 2.6);
  at(-1.2, 1.4, 1, 3.4, 0x26304f, 1);
  // Raket.
  at(-8, 4, 5.6, 2.6, 0xfff4e0, 0, 2.6);
  at(-6.4, 3.9, 1.2, 2.8, 0xe2473b, 0, 2.8);
  at(-8.8, 3.6, 1, 3.4, 0x14161f, 0, 3.4);
  bike.add(b.mesh());
  g.add(bike);
  const coins: Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const m = new Vox(0).free([0, 0, 0], [0.9, 0.9, 0.25], 0xf5c542, { glow: 0.9 }).mesh();
    m.position.set(-8 + i * 2.2, 7.5 + Math.sin((i / 8) * Math.PI) * 3, 2);
    coins.push(m);
    g.add(m);
  }
  g.position.set(...SPOT.canal);
  root.add(g);
  return { bike, coins };
}

function person(coat: number, hair: number): Mesh {
  return new Vox(0.02)
    .free([-0.35, 0.8, 0], [0.55, 1.6, 0.6], 0x2e3a55)
    .free([0.35, 0.8, 0], [0.55, 1.6, 0.6], 0x2e3a55)
    .free([0, 2.5, 0], [1.6, 2, 1], coat)
    .free([0, 4.2, 0], [1.2, 1.3, 1.1], 0xf0c49a)
    .free([0, 4.95, 0], [1.35, 0.5, 1.25], hair)
    .free([-0.95, 2.6, 0.1], [0.35, 1.5, 0.5], coat)
    .free([0.95, 2.6, 0.1], [0.35, 1.5, 0.5], coat)
    .mesh();
}

function buildStreet(root: Group): Pick<World, 'people' | 'basket'> {
  const g = new Group();
  const v = new Vox();
  for (let x = -40; x < 40; x++)
    for (let z = -4; z < 48; z++) {
      const kerb = z === 4;
      const c = z < 4 ? ((x + z) % 2 ? 0x8d7a74 : 0x9a8780) : kerb ? 0xb9aaa0 : (x * 3 + (z >> 1)) % 4 ? 0x5a4648 : 0x674f50;
      v.set(x, z < 5 ? -1 : -2, z, c);
    }
  // Buurpanden.
  const row = [[-40, 9, 13, 0x5c3a52], [-31, 8, 11, 0x40544f], [-23, 9, 15, 0x6e3f38], [14, 9, 14, 0x474468], [23, 8, 11, 0x704832], [31, 9, 13, 0x3f5560]] as const;
  const r = rnd(5);
  for (const [x, w, h, c] of row) {
    v.box(x, 0, -14, w, h, 9, c);
    for (let k = 0; k < 4; k++) if (w - k * 2 > 0) v.box(x + k, h + k, -13, w - k * 2, 1, 8, k ? 0x33283c : c);
    for (let y = 3; y < h - 1; y += 4) for (let a = 1; a < w - 1; a += 3) {
      const lit = r() < 0.5;
      v.box(x + a, y, -5, 2, 2, 1, lit ? 0xffcf7a : 0x2a2338, lit ? { glow: 0.9 } : {});
    }
  }
  // De snackbar: open pui, tegelwand, luifel.
  const W = 14;
  v.box(-W, 0, -14, W * 2, 1, 10, 0x6b5a52);
  for (let x = -W; x < W; x++) for (let y = 1; y < 11; y++) v.set(x, y, -14, y < 8 && (x + y) % 2 ? 0xe9efe8 : y === 7 ? 0x7ed3b2 : 0xf4f6f2, { glow: 0.42 });
  for (const x of [-W, W - 1]) v.box(x, 0, -14, 1, 11, 11, 0xa8432f);
  v.box(-W, 10, -14, W * 2, 2, 11, 0x7d2f24);
  for (let x = -W; x < W; x++) {
    const c = (x >> 1) % 2 ? 0xfff3d1 : 0xd93a2b;
    v.set(x, 10, -3, c, { glow: 0.35 }).set(x, 9, -2, c, { glow: 0.35 }).set(x, 8, -1, c, { glow: 0.35 });
  }
  // Toonbank en apparaten.
  v.box(-W + 1, 0, -5, W * 2 - 6, 3, 2, 0xd9ddd6, { glow: 0.2 }).box(-W + 1, 3, -5, W * 2 - 6, 1, 2, 0xa45a2a, { glow: 0.2 });
  v.box(-W + 1, 1, -4, W * 2 - 6, 1, 1, 0x7ed3b2, { glow: 0.3 });
  v.box(-W + 2, 0, -13, 20, 3, 3, 0xaab2b4, { glow: 0.25 });
  // Menubord.
  v.box(-11, 5, -13, 9, 4, 1, 0x2e1c14);
  for (let i = 0; i < 3; i++) v.free([-8.5, 5.9 + i, -12.4], [5 - i, 0.35, 0.2], 0xffc83d, { glow: 0.9 });
  v.box(3, 9, -9, 1, 1, 1, 0xffe9b0, { glow: 1 }).box(-6, 9, -9, 1, 1, 1, 0xffe9b0, { glow: 1 });
  // Neonletters op het dak, in de letters van de studio.
  const w = pixelWord('SNACKBAR');
  const u = 0.62;
  for (const [x, y] of w.cells) v.free([(x - w.width / 2 + 0.5) * u, 16.2 - y * u, -3.2], [u * 0.92, u * 0.92, 0.6], x < 24 ? 0xffc83d : 0xff4fa3, { glow: 1 });
  v.box(-12, 12, -5, 1, 5, 1, 0x2e1c14).box(11, 12, -5, 1, 5, 1, 0x2e1c14);
  // De tram met zijn rails, een plein met terras, en fietsen.
  for (const z of [13, 17]) v.free([0, -1.42, z], [80, 0.14, 0.35], 0xb9b4b8);
  for (let a = -40; a < 40; a += 2) v.free([a, -1.46, 15], [0.9, 0.1, 5.4], 0x3f3236);
  for (let a = -34; a < -14; a++) for (let y = 0; y < 6; y++) for (let z = 13; z < 18; z++) if (y === 5 || y === 0 || z === 13 || z === 17 || a === -34 || a === -15) {
    const win = y > 1 && y < 4 && (a + 34) % 4 !== 0;
    v.set(a, y - 1, z, y === 5 ? 0xf4f1ea : win ? 0xffe2a0 : y === 1 ? 0xf4f1ea : 0x2f5fa8, win ? { glow: 0.9 } : {});
  }
  v.box(-29, -2, 13, 3, 1, 5, 0x14161f).box(-21, -2, 13, 3, 1, 5, 0x14161f).box(-25, 5, 15, 1, 2, 1, 0x2e2a30);
  for (let x = -40; x < 40; x++) for (let z = 21; z < 48; z++) v.set(x, -2, z, z === 21 ? 0xb9aaa0 : ((x >> 1) + (z >> 1)) % 2 ? 0x7d625c : 0x8c6f66);
  for (const [x, z] of [[-26, 26], [-31, 35], [21, 26], [31, 31], [-21, 38], [22, 40]] as const) {
    v.free([x, 0, z], [0.4, 3, 0.4], 0x2e2a30).free([x, 1.5, z], [3.2, 0.35, 3.2], 0xa45a2a).free([x + 0.5, 2.1, z], [0.6, 0.9, 0.6], 0xffcf7a, { glow: 1 });
    v.free([x, 4.4, z], [0.3, 6, 0.3], 0xf4f1ea);
    for (let k = -2; k <= 2; k++) v.free([x + k * 1.3, 7.2 - Math.abs(k) * 0.35, z], [1.3, 0.5, 6], k % 2 ? 0xfff3d1 : 0xd93a2b, { glow: 0.12 });
    for (const a of [-2.8, 2.8]) v.free([x + a, -0.6, z], [1.4, 1.8, 1.4], 0x7ed3b2).free([x + a * 1.2, 0.7, z], [0.3, 1.6, 1.4], 0x7ed3b2);
  }
  [0x1fb5a8, 0xe2473b, 0xffc21a, 0x8f6fd0].forEach((c, i) => { bicycle(v, 21 + i * 4, -0.5, 2, c); bicycle(v, -37 + i * 4, -1.5, 23, c); });
  // Voor de snackbar alles laag, anders staat het voor de camera.
  [0xe5484d, 0xffc21a, 0xf28cb1, 0xf28c28, 0xf4f1ea].forEach((c, i) => { tulips(v, -12 + i * 5, -1.5, 22.6, c); tulips(v, -10 + i * 5, -1.5, 33, c); });
  for (const [x, z] of [[-9, 27.5], [-2, 29], [6, 27], [1, 38], [-8, 40], [9, 37]] as const) v.free([x, -0.9, z], [0.5, 0.45, 0.9], 0x8d93a6).free([x + 0.1, -0.55, z + 0.4], [0.35, 0.4, 0.35], 0x5c6c74);
  for (const x of [-32, 33]) lamp(v, x, -1.5, 21.5, 9);
  tree(v, 34, -1, 40, 0x2c5a3e, 4);
  tree(v, -34, -1, 34, 0x2c5a3e, 4);
  // Lantaarn, plant en prullenbak.
  v.box(18, 0, 3, 1, 11, 1, 0x2e2a30).box(17, 11, 2, 3, 2, 3, 0xffdf9a, { glow: 1 });
  v.box(-19, 0, 2, 2, 3, 2, 0x3e5a4a);
  tree(v, -22, 0, 1, 0x2c5a3e, 3);
  g.add(v.mesh());
  const basket = new Group();
  const f = new Vox(0.08).free([0, 0, 0], [3.4, 1.5, 2.2], 0xc3c9ca, { glow: 0.3 }).free([0, 0.75, 0], [3, 0.2, 1.8], 0xe0a030, { glow: 0.7 });
  const q = rnd(9);
  for (let i = 0; i < 26; i++) f.free([(q() - 0.5) * 2.7, 0.9 + q() * 0.6, (q() - 0.5) * 1.5], [0.24, 1 + q() * 0.7, 0.24], pick([0xffd45a, 0xf7bd3c, 0xffe07d], q()), { glow: 0.75 });
  basket.add(f.mesh());
  basket.position.set(1, 4.7, -4);
  g.add(basket);
  const people = [person(0xd93a2b, 0x4a2c1c), person(0x2f6b5e, 0xe0b050), person(0x7d5ba6, 0x1f1a22), person(0xf4f1ea, 0xf4f1ea)];
  people.forEach((p, i) => {
    if (i < 3) p.position.set(-9 + i * 3.4, 0, 1 + (i % 2));
    else p.position.set(-4, 0.6, -8);
    p.rotation.y = i < 3 ? Math.PI : 0;
    p.scale.setScalar(1.12);
    g.add(p);
  });
  g.position.set(...SPOT.street);
  root.add(g);
  return { people, basket };
}

function buildDike(root: Group): void {
  const g = new Group();
  const v = new Vox();
  for (let x = -44; x < 44; x++) {
    for (let k = 0; k < 5; k++) {
      const z0 = -10 + k;
      const z1 = 5 - k;
      for (let z = z0; z <= z1; z++) if (z === z0 || z === z1 || k === 4) v.set(x, k, z, k === 4 && z > -5 && z < 0 ? ((x + z) % 3 ? 0xe9d8a6 : 0xdcc88f) : z < -2 ? 0x7d8a86 : pick([0x6dbe45, 0x63b03f], ((x * 3 + z) % 5) / 5 + 0.01));
    }
    for (let z = 6; z < 34; z++) v.set(x, -1, z, (x + 60) % 14 === 0 ? 0x1e8c93 : GRASS[((x >> 3) + (z >> 2) + 60) % 3] as number, (x + 60) % 14 === 0 ? { wave: 0.4 } : {});
  }
  for (const side of [-1, 1]) for (let k = 0; k < 5; k++) v.free([side * 144, k, -2.5], [200, 1, 16 - k * 2], k === 4 ? 0xdcc88f : 0x66b642);
  // De zee in deinende blokken: dichtbij klein, verderop groot.
  const sea = (x: number, z: number, d: number): void => {
    v.free([x, -1.4, z], [d, 3, d], (((x * 3 + z * 7) % 11) + 11) % 11 === 0 ? 0xd8efe9 : pick([0x1e7f8a, 0x1a7280, 0x23909a], ((((x * 13 + z * 5) % 17) + 17) % 17) / 17), { wave: d > 2 ? 2.4 : 1.9 });
  };
  for (let x = -60; x < 60; x += 2) for (let z = -46; z < -9; z += 2) sea(x, z, 2);
  for (let x = -238; x < 240; x += 6) for (let z = -130; z < -9; z += 6) if (z < -46 || Math.abs(x) > 60) sea(x, z, 6);
  for (let x = -42; x < 44; x += 4) v.free([x, 1.5, -11], [0.7, 5, 0.7], 0x6b4f3a);
  // Dorpje achter de dijk.
  for (const [x, z, c] of [[-31, 9, 0xb5573a], [-40, 12, 0x9c4a34], [27, 9, 0xb5573a], [36, 12, 0x8f4a30]] as const) {
    v.box(x, 0, z, 6, 4, 5, c);
    for (let k = 0; k < 4; k++) if (6 - k * 2 + 2 > 0) v.box(x - 1 + k, 4 + k, z - 1, 8 - k * 2, 1, 7, 0x4a3a33);
    v.box(x + 1, 1, z + 4, 1, 2, 1, 0xffd23f, { glow: 1 }).box(x + 4, 1, z + 4, 1, 2, 1, 0xffd23f, { glow: 1 });
  }
  for (const [x, z] of [[-36, 24], [24, 26], [-20, 11], [40, 24]] as const) tree(v, x, 0, z, 0x3e8e41);
  // Achter de torens: koeien, zandzakken, een hek en een zandpad.
  for (let x = -44; x < 44; x++) for (let z = 20; z < 23; z++) if ((x + 60) % 14 !== 0) v.set(x, -1, z, (x * 5 + z) % 4 ? 0xe9d8a6 : 0xd8c48c);
  for (let x = -46; x < 44; x += 14) v.free([x, -0.4, 21], [1.8, 0.4, 3.4], 0x8a6a4c);
  cow(v, -12, -0.5, 27);
  cow(v, -5, -0.5, 30, -1);
  cow(v, 10, -0.5, 28);
  cow(v, 32, -0.5, 30, -1);
  for (const [x, z] of [[-29, 28], [-25, 31], [17, 31], [2, 25]] as const) sheep(v, x, -0.5, z);
  fence(v, -17, -0.5, 24.4, 4);
  fence(v, 6, -0.5, 24.4, 3);
  for (const x of [-15, 19]) for (let i = 0; i < 6; i++) v.free([x + (i < 3 ? i * 1.5 : i < 5 ? (i - 2.5) * 1.5 : 1.5), i < 3 ? 0 : i < 5 ? 0.9 : 1.8, 7.6], [1.4, 0.85, 1], i % 2 ? 0xd8c48c : 0xe9d8a6);
  g.add(v.mesh());
  g.position.set(...SPOT.dike);
  root.add(g);
}

function slime(): Group {
  const g = new Group();
  g.add(
    new Vox(0.03)
      .free([0, 0.9, 0], [3, 1.8, 2.8], 0x8fbf4a)
      .free([0, 1.9, 0], [2.3, 0.9, 2.1], 0xa6d35c)
      .free([-0.6, 2.2, 1], [0.8, 0.9, 0.5], 0xffffff, { glow: 0.3 })
      .free([0.6, 2.2, 1], [0.8, 0.9, 0.5], 0xffffff, { glow: 0.3 })
      .free([-0.5, 2.1, 1.28], [0.35, 0.45, 0.1], 0x12384a)
      .free([0.7, 2.1, 1.28], [0.35, 0.45, 0.1], 0x12384a)
      .free([0, 0.9, 1.45], [1.2, 0.3, 0.1], 0x3f5a24)
      .mesh(),
  );
  return g;
}

function tower(): World['tower'] extends () => infer R ? R : never {
  const g = new Group();
  const v = new Vox();
  for (let y = 0; y < 7; y++) {
    const r = y < 3 ? 2 : 1;
    v.box(-r, y, -r, r * 2 + 1, 1, r * 2 + 1, y === 2 ? 0xf4f1ea : 0xc8423b);
  }
  v.box(-1, 7, -1, 3, 1, 3, 0x4a3a33).set(0, 8, 0, 0x4a3a33).set(0, 4, 1, 0xffd23f, { glow: 1 });
  g.add(v.mesh());
  const head = millHead(0.9, 3.6);
  // Vóór de brede voet langs (die komt tot z = 2,5).
  head.root.position.set(0, 6.4, 3.1);
  g.add(new Vox(0).free([0, 6.4, 2], [0.7, 0.7, 2.2], 0x3a2f2c).mesh());
  g.add(head.root);
  return { root: g, sails: head.sails };
}

/** Breaklight: een ruïne in het bos, met een poort waar groen licht door de barst schijnt. */
function buildGate(root: Group): Pick<World, 'hero' | 'blades'> {
  const g = new Group();
  const v = new Vox();
  const r = rnd(31);
  for (let x = -30; x < 30; x++)
    for (let z = -30; z < 48; z++) {
      const slab = Math.hypot(x, z - 4) < 13 && (x * 7 + z * 3) % 5 !== 0;
      v.set(x, -1, z, slab ? pick([0x4a4468, 0x544d74, 0x413b5e], r()) : pick([0x24402c, 0x2b4a30, 0x1f3828, 0x33552f], r()));
    }
  const stone = [0x6a6390, 0x5c557f, 0x767099, 0x524b74];
  // De poort: twee pilaren met een boog, en licht dat naar buiten breekt.
  for (let x = -9; x <= 9; x++)
    for (let y = 0; y < 21; y++) {
      const d = y < 11 ? Math.abs(x) : Math.hypot(x, y - 11);
      if (d > 9.6) continue;
      if (d > 6) for (let z = -16; z < -11; z++) v.set(x, y, z, pick(stone, r()));
      else v.set(x, y, -15, d > 4.6 ? 0x2f7a2c : d > 2.8 ? 0x63b52a : 0x9be82e, { glow: 1 });
    }
  for (const [x, y] of [[0, 20], [0, 19], [1, 18], [2, 18], [1, 17], [0, 16], [-1, 16], [0, 15]] as const) v.set(x, y, -11, 0xb6ff2e, { glow: 1 });
  v.box(-11, 0, -17, 5, 2, 8, 0x4a4468).box(7, 0, -17, 5, 2, 8, 0x4a4468);
  for (let i = 0; i < 4; i++) v.box(-6 + i, -1 + 0, -10 + i, 13 - i * 2, 1, 1, 0x86cf3a, { glow: 0.5 });
  // Ingestorte muren aan weerszijden.
  for (const s of [-1, 1])
    for (let i = 0; i < 18; i++) {
      const h = Math.max(1, Math.round(9 - i * 0.42 + Math.sin(i * 1.9) * 2.4));
      for (let y = 0; y < h; y++) for (let z = -15; z < -12; z++) v.set(s * (12 + i), y, z, y === h - 1 && i % 3 ? 0x3f6b35 : pick(stone, r()));
    }
  for (const [x, z, h] of [[-19, 0, 7], [19, -3, 9], [-24, 12, 4], [23, 11, 5]] as const) {
    v.box(x, 0, z, 3, h, 3, 0x5c557f).box(x - 1, 0, z - 1, 5, 1, 5, 0x4a4468).box(x, h, z, 3, 1, 3, 0x3f6b35);
    v.set(x + 1, Math.floor(h / 2), z + 2, 0xb6ff2e, { glow: 1 });
  }
  for (const [x, z, h] of [[-25, -8, 4], [25, -9, 5], [-14, -23, 6], [15, -24, 7], [-27, 22, 3], [27, 23, 3], [0, -26, 6]] as const) tree(v, x, 0, z, pick([0x2c5a35, 0x24492f, 0x3a6b33], r()), h);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2;
    const d = 14 + r() * 14;
    v.free([Math.cos(a) * d, -0.2, Math.sin(a) * d + 3], [0.8 + r(), 0.6 + r() * 0.6, 0.8 + r()], r() < 0.3 ? 0x5bbf3a : 0x524b74, r() < 0.12 ? { glow: 0.8 } : {});
  }
  // Kampvuur en een kist.
  v.free([-11, 0, 9], [2.6, 0.5, 0.7], 0x6b4f3a).free([-11, 0.1, 9], [0.7, 0.5, 2.6], 0x5b4331).free([-11, 1.1, 9], [1.2, 1.8, 1.2], 0xff9f1c, { glow: 1, sway: 0.3 }).free([-11, 1.9, 9], [0.6, 1.4, 0.6], 0xffe27a, { glow: 1, sway: 0.4 });
  v.free([12, 0.4, 9], [3, 1.8, 2], 0x8a5a34).free([12, 1.5, 9], [3.2, 0.7, 2.2], 0xa8703f).free([12, 1.1, 10.1], [0.6, 0.8, 0.2], 0xb6ff2e, { glow: 1 });
  g.add(v.mesh());

  // Vela: paarse mantel, punthoed en een staf.
  const hero = new Group();
  hero.add(
    new Vox(0.02)
      .free([0, 1.3, 0], [2.6, 2.6, 2], 0x4a2a9c).free([0, 0.3, 0], [3, 0.7, 2.4], 0x3a1f80).free([0, 3.3, 0], [2, 1.7, 1.8], 0xf2d3b0)
      .free([-0.42, 3.3, 0.92], [0.34, 0.5, 0.1], 0x15172b).free([0.42, 3.3, 0.92], [0.34, 0.5, 0.1], 0x15172b)
      .free([0, 4.3, 0], [3.8, 0.5, 3.4], 0x3a1f80).free([0, 4.65, 0], [2.5, 0.35, 2.3], 0x4fd8ff, { glow: 0.8 }).free([0, 5.4, 0], [2.1, 1.3, 1.9], 0x4a2a9c).free([0.2, 6.5, 0], [1.3, 1.1, 1.2], 0x4a2a9c).free([0.5, 7.3, 0], [0.7, 0.8, 0.7], 0x5b35b8)
      .free([1.9, 2.4, 0.5], [0.35, 4.8, 0.35], 0x8a6a4c).free([1.9, 5, 0.5], [0.9, 0.9, 0.9], 0x4fd8ff, { glow: 1 })
      .mesh(),
  );
  hero.position.set(0, -0.5, 4);
  g.add(hero);
  const blades = new Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const m = new Vox(0).free([0, 0, 0], [0.7, 0.4, 3.2], 0xb6ff2e, { glow: 1 }).free([0, 0, 1.9], [0.4, 0.3, 0.8], 0xe9ffb8, { glow: 1 }).mesh();
    m.position.set(Math.cos(a) * 6, 1.8, Math.sin(a) * 6);
    m.rotation.y = -a;
    blades.add(m);
  }
  blades.position.set(0, 0, 4);
  g.add(blades);
  g.position.set(...SPOT.gate);
  root.add(g);
  return { hero, blades };
}

/** De horde: mosmuis, kever, boomstronk en paddenstoel. */
function monster(kind: number): Group {
  const g = new Group();
  const v = new Vox(0.03);
  const eyes = (y: number, z: number): void => {
    for (const x of [-0.5, 0.5]) v.free([x, y, z], [0.65, 0.75, 0.2], 0xffffff, { glow: 0.5 }).free([x + 0.08, y - 0.05, z + 0.12], [0.28, 0.4, 0.1], 0x15172b);
  };
  if (kind === 0) {
    v.free([0, 1, 0], [2.2, 1.9, 2], 0x8fbf5a).free([-0.95, 2.2, 0], [0.9, 0.9, 0.6], 0xa6d36c).free([0.95, 2.2, 0], [0.9, 0.9, 0.6], 0xa6d36c).free([0, 0.7, 1.05], [0.4, 0.3, 0.2], 0xe88a8a);
    eyes(1.25, 1.05);
  } else if (kind === 1) {
    v.free([0, 1, 0], [2.3, 1.7, 2.6], 0x3f7a34).free([0, 1.2, 0], [0.2, 1.6, 2.7], 0x1f3828).free([0, 0.2, 0], [2.9, 0.4, 1.8], 0x1f3828);
    eyes(1.7, 1.35);
  } else if (kind === 2) {
    v.free([0, 1.7, 0], [2.5, 3.4, 2.4], 0x7d5636).free([0, 3.5, 0], [2.9, 0.5, 2.8], 0x5f9f45).free([0, 0.2, 0], [3.1, 0.5, 2.9], 0x6b4a2e);
    eyes(2.2, 1.25);
  } else {
    v.free([0, 1.2, 0], [2.1, 2.1, 2], 0xa964c4).free([0, 2.4, 0], [1.5, 0.5, 1.4], 0xc387da).free([0, 0.8, 1.05], [0.6, 0.6, 0.15], 0x4a2458);
    eyes(1.7, 1.05);
  }
  g.add(v.mesh());
  return g;
}

/** Fathomglow: de zeebodem, met je eigen aquarium onder een glazen koepel en een duikklok erboven. */
function buildSea(root: Group): Pick<World, 'sub' | 'bell'> {
  const g = new Group();
  const v = new Vox();
  const r = rnd(47);
  for (let x = -46; x < 46; x++)
    for (let z = -40; z < 62; z++) {
      const wave = Math.sin(z * 0.55 + Math.sin(x * 0.16) * 2.4) > 0.45;
      v.set(x, -1, z, wave ? pick([0x3f9c98, 0x47a8a2], r()) : pick([0x2b7a7e, 0x2f8286, 0x297478], r()));
    }
  // De koepel: ribben van licht op een gouden ring.
  const R = 9.5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    for (let j = 0; j < 12; j++) {
      const b = ((j + 0.5) / 12) * (Math.PI / 2);
      v.free([Math.cos(a) * Math.cos(b) * R, 0.6 + Math.sin(b) * R * 1.12, Math.sin(a) * Math.cos(b) * R], [0.32, 1.25 * (0.35 + Math.cos(b)), 0.32], 0x5dffd2, { glow: 0.9 });
    }
  }
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    v.free([Math.cos(a) * R, 0.1, Math.sin(a) * R], [1.5, 1, 1.5], i % 4 ? 0xb98a3a : 0xffe3a0, i % 4 ? {} : { glow: 1 });
    if (i % 2) v.free([Math.cos(a) * R * 0.72, 0.6 + R * 0.78, Math.sin(a) * R * 0.72], [1.1, 0.24, 1.1], 0x5dffd2, { glow: 0.7 });
  }
  v.free([0, R * 1.12 + 1.1, 0], [2.2, 0.8, 2.2], 0xb98a3a).free([0, R * 1.12 + 2, 0], [1, 1.2, 1], 0xffd27a, { glow: 0.5 });
  // Erin: een kasteeltje, een boog, koraal en een paar bewoners.
  v.box(-1, 0, -3, 4, 5, 3, 0xe6d4f2).box(-3, 0, -2, 2, 7, 2, 0xd6bfe8).box(3, 0, -2, 2, 6, 2, 0xd6bfe8).box(-3, 7, -2, 2, 1, 2, 0xff8fa8).box(3, 6, -2, 2, 1, 2, 0xff8fa8).box(0, 1, 0, 2, 2, 1, 0xffc56b, { glow: 1 });
  v.box(-6, 0, 2, 1, 4, 1, 0x9fb7b2).box(-3, 0, 2, 1, 4, 1, 0x9fb7b2).box(-6, 4, 2, 4, 1, 1, 0x9fb7b2);
  for (const [x, z, c] of [[5, 3, 0xff7d8f], [3.4, 5, 0xffb259], [-1, 5.4, 0xc58bff], [6.4, 0.4, 0x7dffb0]] as const) v.free([x, 1, z], [0.6, 2.2, 0.6], c, { glow: 0.5 }).free([x + 0.7, 1.4, z], [0.9, 0.5, 0.5], c, { glow: 0.5 }).free([x - 0.6, 1.9, z], [0.8, 0.5, 0.5], c, { glow: 0.5 });
  for (const [x, y, z, c] of [[-3, 8.4, 3, 0xff9ac0], [2.6, 8.8, 2, 0xffe06a], [4.6, 6, 4, 0x7de8ff], [-5, 6.4, 3.4, 0xb79bff], [0.4, 6.6, 4.6, 0x8dffa8]] as const) v.free([x, y, z], [1.3, 0.9, 0.7], c, { glow: 0.8 }).free([x - 0.95, y, z], [0.5, 0.8, 0.3], c, { glow: 0.6 }).free([x + 0.4, y + 0.12, z + 0.38], [0.24, 0.32, 0.1], 0x10222c);
  // Zeewier, keien en lichtgevende planten.
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const d = 17 + r() * 22;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d * 0.9 - 4;
    if (z > 6 && Math.abs(x) < 20) continue;
    const n = 5 + Math.floor(r() * 9);
    for (let y = 0; y < n; y++) v.free([x + Math.sin(y * 0.7 + i) * 0.4, y * 1.7 + 0.8, z], [0.45, 1.8, 0.3], pick([0x1f6b4a, 0x2a8058, 0x18583f], r()), { sway: y * 0.09 }).free([x + (y % 2 ? 0.8 : -0.8), y * 1.7 + 1.2, z], [1.3, 0.35, 0.3], 0x2f8f60, { sway: y * 0.09 });
  }
  for (const [x, z, s] of [[-24, -14, 5], [26, -18, 6], [-31, 8, 4], [30, 10, 5], [18, 22, 2.4], [-17, 25, 2.8], [-14, -26, 5], [13, -28, 6]] as const)
    v.free([x, s * 0.35, z], [s * 1.7, s * 1.1, s * 1.4], 0x2d5f70).free([x + s * 0.2, s * 1.05, z], [s * 1.1, s * 0.6, s], 0x38707f).free([x - s * 0.7, s * 0.2, z + s * 0.4], [s * 0.8, s * 0.7, s * 0.8], 0x27566a);
  for (const [x, z] of [[-12, 17], [14, 14], [-22, 2], [22, -4], [6, 27], [-7, 30]] as const) v.free([x, 0.6, z], [0.3, 1.6, 0.3], 0x2a8058, { sway: 0.1 }).free([x, 1.6, z], [1, 1, 1], 0x8dffa8, { glow: 1, sway: 0.15 }).free([x + 0.9, 1.1, z + 0.2], [0.7, 0.7, 0.7], 0x8dffa8, { glow: 1, sway: 0.1 });
  g.add(v.mesh());
  g.position.set(...SPOT.sea);
  root.add(g);

  // De gele onderzeeër, kijkt naar rechts.
  const sub = new Group();
  sub.add(
    new Vox(0.02)
      .free([0, 0, 0], [4.2, 2.4, 2.4], 0xffc21a, { glow: 0.5 }).free([0, 0, 0], [3.2, 3, 2.2], 0xffcf4a, { glow: 0.5 }).free([-2.5, 0, 0], [1.2, 1.5, 1.5], 0xf2a712, { glow: 0.5 }).free([-0.2, 1.9, 0], [1.5, 1, 1.2], 0xffc21a, { glow: 0.5 }).free([0.3, 2.9, 0], [0.3, 1.2, 0.3], 0xb9772a).free([0.6, 3.4, 0], [0.8, 0.35, 0.35], 0xb9772a)
      .free([0.9, 0.2, 1.25], [1.7, 1.7, 0.3], 0xe8fff8, { glow: 0.7 }).free([1.1, 0.2, 1.42], [0.9, 0.9, 0.14], 0x1d5f6a).free([1.25, 0.4, 1.5], [0.34, 0.34, 0.1], 0xffffff, { glow: 1 })
      .free([-3.3, 0.9, 0], [0.4, 1.3, 0.5], 0xff5d73, { glow: 0.5 }).free([-3.3, -0.9, 0], [0.4, 1.3, 0.5], 0xff5d73, { glow: 0.5 }).free([-1.2, -0.4, 1.4], [1.2, 0.4, 0.8], 0xff5d73, { glow: 0.5 })
      .free([2.4, -0.7, 0], [0.8, 0.8, 0.8], 0xfff3c4, { glow: 1 })
      .mesh(),
  );
  root.add(sub);
  // De duikklok aan zijn kabel.
  const bell = new Group();
  const b = new Vox();
  for (const [y, s, c] of [[0, 5.6, 0xa87a30], [1, 4.8, 0xc7963f], [2, 4.4, 0xc7963f], [3, 4, 0xd3a24a], [4, 3, 0xd3a24a], [5, 1.6, 0xa87a30]] as const) b.free([0, y, 0], [s, 1, s], c);
  for (const x of [-1.2, 0, 1.2]) b.free([x, 2.2, 2.25], [0.7, 0.8, 0.2], 0xfff0b8, { glow: 1 });
  b.free([0, -0.7, 0], [3, 0.5, 3], 0xffe9a8, { glow: 1 }).free([0, 26, 0], [0.25, 42, 0.25], 0x173b44);
  bell.add(b.mesh());
  root.add(bell);
  return { sub, bell };
}

/** Wezens in de slinger: kwal, visje, zeepaardje, inktvis en zeester. */
function swimmer(kind: number): Group {
  const g = new Group();
  const v = new Vox(0.03);
  const eyes = (x: number, y: number, z: number, d = 0.42): void => {
    for (const s of [-d, d]) v.free([x + s, y, z], [0.32, 0.46, 0.14], 0x10222c).free([x + s + 0.06, y + 0.12, z + 0.06], [0.13, 0.15, 0.1], 0xffffff, { glow: 1 });
  };
  if (kind === 0) {
    v.free([0, 0.5, 0], [2.2, 1.1, 2.1], 0x6affd6, { glow: 0.75 }).free([0, 1.2, 0], [1.5, 0.5, 1.4], 0x9dffe6, { glow: 0.75 });
    for (const [x, z] of [[-0.8, 0.5], [0, 0.7], [0.8, 0.5], [-0.4, -0.6], [0.5, -0.6]] as const) v.free([x, -0.9, z], [0.22, 1.8, 0.22], 0x3fd8b4, { glow: 0.6, sway: 0.1 });
    eyes(0, 0.45, 1.06);
  } else if (kind === 1) {
    v.free([0, 0, 0], [2.2, 1.6, 0.9], 0x7de8ff, { glow: 0.65 }).free([-1.5, 0, 0], [0.7, 1.7, 0.4], 0x4fc4ee, { glow: 0.6 }).free([0, 1, 0], [1, 0.5, 0.4], 0x4fc4ee, { glow: 0.6 }).free([0.55, 0.2, 0.48], [0.4, 0.5, 0.1], 0x10222c);
  } else if (kind === 2) {
    v.free([0, 1, 0], [1.2, 1.1, 1], 0xffe06a, { glow: 0.6 }).free([0.9, 0.8, 0], [0.9, 0.5, 0.5], 0xffd040, { glow: 0.6 }).free([-0.1, -0.2, 0], [1.1, 1.5, 0.9], 0xffd040, { glow: 0.55 }).free([-0.1, -1.3, 0], [0.7, 0.9, 0.6], 0xf5b52a, { glow: 0.5 }).free([0.4, -1.8, 0], [0.8, 0.4, 0.5], 0xf5b52a, { glow: 0.5 }).free([-0.8, 0.1, 0], [0.4, 0.9, 0.3], 0xff9a5a, { glow: 0.6 }).free([0.2, 1.2, 0.52], [0.3, 0.4, 0.1], 0x10222c);
  } else if (kind === 3) {
    v.free([0, 0.6, 0], [1.9, 1.8, 1.7], 0xff8fc0, { glow: 0.6 });
    for (const x of [-0.9, -0.3, 0.3, 0.9]) v.free([x, -0.8, 0.2], [0.38, 1.3, 0.5], 0xe870a8, { glow: 0.55, sway: 0.08 });
    eyes(0, 0.7, 0.88);
  } else {
    v.free([0, 0, 0], [1.4, 1.4, 0.7], 0xffa04a, { glow: 0.6 }).free([0, 1, 0], [0.7, 0.9, 0.6], 0xffb868, { glow: 0.6 }).free([-1.1, 0.2, 0], [0.9, 0.7, 0.6], 0xffb868, { glow: 0.6 }).free([1.1, 0.2, 0], [0.9, 0.7, 0.6], 0xffb868, { glow: 0.6 }).free([-0.6, -1, 0], [0.7, 0.8, 0.6], 0xffb868, { glow: 0.6 }).free([0.6, -1, 0], [0.7, 0.8, 0.6], 0xffb868, { glow: 0.6 });
    eyes(0, 0.1, 0.4, 0.3);
  }
  g.add(v.mesh());
  return g;
}

/** Bellfall: een opengewerkte klokkentoren. Knikkers vallen van de trechter langs de klokken naar de bakjes. */
function buildBelfry(root: Group): Belfry {
  const g = new Group();
  const v = new Vox();
  const r = rnd(83);
  // Gras, met een rond pleintje van klinkers voor de toren.
  for (let x = -30; x < 30; x++)
    for (let z = -26; z < 40; z++) {
      const paved = Math.hypot(x, (z - 9) * 0.85) < 15 && (x * 3 + z * 5) % 7 !== 0;
      v.set(x, -1, z, paved ? pick([0x8f755f, 0x806753, 0x9c8169], r()) : pick(GRASS, r()));
    }
  const wood = [0x4e2a1e, 0x5a3324, 0x45241a];
  const wall = [0x12352e, 0x16403a, 0x0f2c26];
  const brass = 0xd9a441;
  v.box(-15, 0, -5, 31, 1, 11, 0x6e6257).box(-14, 1, -5, 29, 1, 9, 0x7a6d60);
  // Achterwand en lijst: de vorm uit het spel, met schuine schouders bovenin.
  for (let y = 2; y < 38; y++) {
    const half = y < 29 ? 11 : Math.round(11 - (y - 29) * 0.85);
    for (let x = -half - 2; x <= half + 2; x++) {
      if (Math.abs(x) > half) {
        for (let z = -4; z < 2; z++) v.set(x, y, z, pick(wood, r()));
        if (Math.abs(x) === half + 1) v.set(x, y, 2, brass, { glow: 0.3 });
      } else {
        v.set(x, y, -3, (x + 44) % 6 === 0 ? 0x0c2520 : pick(wall, r()));
        v.set(x, y, -4, pick(wood, r()));
      }
    }
  }
  // Het dak, met een haan als windwijzer.
  for (let i = 0; i < 6; i++) v.box(-6 + i, 38 + i, -4 + Math.min(i, 2), 13 - i * 2, 1, 6 - Math.min(i, 2), i % 2 ? 0x8e2f24 : 0xa33a2b);
  v.free([0, 46, -2], [0.5, 5, 0.5], brass, { glow: 0.4 }).free([0.3, 48.8, -2], [2.6, 1.6, 0.5], brass, { glow: 0.6 }).free([1.5, 49.9, -2], [0.9, 1.1, 0.5], 0xd9432f, { glow: 0.6 }).free([-1.3, 49.6, -2], [0.8, 1.6, 0.5], brass, { glow: 0.6 });
  // Richels aan de wanden en de bakjes onderin; het middelste telt het zwaarst.
  for (const y of [9.5, 16.5, 23.5]) for (const s of [-1, 1]) v.free([s * 9.9, y, 0], [2.2, 0.4, 1.6], brass, { glow: 0.3 }).free([s * 10.6, y + 0.4, 0], [0.9, 0.4, 1.6], brass, { glow: 0.3 });
  v.free([0, 2.2, -0.4], [22, 0.5, 4], 0x0b1f1b).free([0, 2.5, -0.4], [3.7, 0.3, 4], 0xc8402e, { glow: 0.9 });
  for (const x of [-6, -2, 2, 6]) v.free([x, 3.6, 0], [0.45, 2.6, 2], brass, { glow: 0.35 });
  // Tandwielen op de achterwand, net als in het spel.
  for (const [cx, cy, rad] of [[-5, 13, 5], [6, 21, 4]] as const)
    for (let a = 0; a < 20; a++) {
      const t = (a / 20) * Math.PI * 2;
      v.free([cx + Math.cos(t) * rad, cy + Math.sin(t) * rad, -2.4], [a % 2 ? 1.5 : 1, a % 2 ? 1.5 : 1, 0.3], 0x1d4f44);
    }
  // Buiten: bomen, tulpen, een hek en de koe uit het spel.
  for (const [x, z, h] of [[-24, -6, 5], [24, -8, 6], [-19, -19, 6], [20, -20, 5], [-27, 16, 3], [27, 18, 4], [0, -22, 7]] as const) tree(v, x, 0, z, pick([0x2f6b3c, 0x3a7a40, 0x28603a], r()), h);
  for (const [x, z, c] of [[-17, 14, 0xff5d73], [-13, 20, 0xffc21a], [16, 15, 0xfbf0da], [20, 21, 0xff8a3d]] as const) tulips(v, x, -0.5, z, c);
  fence(v, -27, -0.5, 26, 5);
  fence(v, 13, -0.5, 26, 5);
  cow(v, 18, -0.5, 6, -1);
  lamp(v, -16, -0.5, 4, 7);
  lamp(v, 16, -0.5, 1, 7);
  g.add(v.mesh());

  // Pinnen: vast, van donker hout met een koperen kop.
  const pegs = [[0, 26], [-7.5, 21.5], [7.5, 21.5], [0, 17], [-2.5, 12.5], [7.5, 12.5], [5, 8]] as const;
  const pv = new Vox(0.02);
  for (const [x, y] of pegs) pv.free([x, y, -0.6], [1.2, 1.2, 3], 0x6b3f2a).free([x, y, 1], [0.8, 0.8, 0.3], 0xb9772a, { glow: 0.3 });
  g.add(pv.mesh());
  // Klokken hangen elk aan hun eigen kroon, zodat ze kunnen zwaaien.
  const bells = ([[-5, 26], [5, 26], [-2.5, 21.5], [2.5, 21.5], [-5, 17], [5, 17], [-7.5, 12.5], [2.5, 12.5], [-5, 8]] as const).map(([x, y]) => {
    const b = new Group();
    b.add(
      new Vox(0.02)
        .free([0, 0, 0], [1, 0.7, 1], 0xb9772a, { glow: 0.3 }).free([0, -0.75, 0], [1.7, 0.9, 1.5], brass, { glow: 0.35 }).free([0, -1.55, 0], [2.3, 0.8, 1.8], 0xe2b04e, { glow: 0.35 })
        .free([0, -2.25, 0], [2.9, 0.6, 2.1], 0xf0c35e, { glow: 0.45 }).free([-0.5, -1.2, 0.95], [0.35, 1, 0.1], 0xfff0c0, { glow: 0.8 }).free([0, -2.8, 0], [0.6, 0.6, 0.6], 0x5a3324)
        .mesh(),
    );
    b.position.set(x, y + 1.4, 0.2);
    g.add(b);
    return { g: b, x, y };
  });
  // De koperen trechter bovenin, met het rode oog.
  const hopper = new Group();
  hopper.add(
    new Vox(0.02)
      .free([0, 0.6, 0], [3.4, 1.8, 2.6], brass, { glow: 0.4 }).free([0, 1.7, 0], [4, 0.5, 3], 0xf0c35e, { glow: 0.45 }).free([0, -0.8, 0], [1.9, 1.2, 1.9], 0xb9772a, { glow: 0.3 })
      .free([0, 0.6, 1.35], [1.5, 1.5, 0.2], 0xfbf0da, { glow: 0.6 }).free([0, 0.6, 1.5], [0.8, 0.8, 0.15], 0xd9432f, { glow: 1 })
      .mesh(),
  );
  hopper.position.set(0, 32.2, 0.2);
  g.add(hopper);
  g.position.set(...SPOT.belfry);
  root.add(g);
  return { bells, pegs, hopper };
}

/** Tulip Tide, van boven gezien: een vierkant veld van 12 × 12 tulpen met een sloot eromheen. */
export const FIELD = { n: 12, pitch: 2, /** Midden van het veld, vanaf de plek. */ z: -2, /** Afstand van het midden tot het midden van de sloot. */ ring: 14.2 };

/** Tulip Tide: een bollenveld met een ringsloot, een steiger en de dingen van de bollenkaart. */
function buildBulbs(root: Group): Pick<World, 'boat' | 'balloon'> {
  const g = new Group();
  const v = new Vox();
  const r = rnd(73);
  const half = (FIELD.n * FIELD.pitch) / 2;
  const out = FIELD.ring + (FIELD.ring - half);
  // Lichtgroen gras in schuine banen, net als de achtergrond van het spel.
  // Tegels van 2 × 2: een kwart van de blokjes, en je ziet het verschil niet.
  for (let x = -39; x < 40; x += 2)
    for (let z = -33; z < 46; z += 2) {
      if (Math.max(Math.abs(x), Math.abs(z - FIELD.z)) < out) continue;
      v.free([x, -1, z], [2, 1, 2], ((x + z + 80) >> 3) % 2 ? 0x8fd06a : 0x9dd877);
    }
  v.free([0, -1, FIELD.z], [half * 2 + 0.6, 1, half * 2 + 0.6], 0x2f7d3a);
  for (let i = 0; i < FIELD.n; i++)
    for (let j = 0; j < FIELD.n; j++) {
      const x = (i - (FIELD.n - 1) / 2) * FIELD.pitch;
      const z = FIELD.z + (j - (FIELD.n - 1) / 2) * FIELD.pitch;
      v.free([x, -0.46, z], [1.8, 0.1, 1.8], (i + j) % 2 ? 0x3a8f47 : 0x348541).free([x, 0.1, z], [0.2, 1.1, 0.2], 0x4fae4a);
    }
  // De sloot: blokjes water die deinen, tussen twee houten randen.
  for (let x = -out + 1; x < out; x += 2)
    for (let z = -out + 1; z < out; z += 2) {
      if (Math.max(Math.abs(x), Math.abs(z)) < half + 0.5) continue;
      v.free([x, -1.6, z + FIELD.z], [2, 1, 2], pick([0x3aa0c8, 0x45acd2, 0x3596be], r()), { wave: 0.3 });
      if (r() < 0.13) v.free([x, -1.02, z + FIELD.z], [1.1, 0.1, 0.25], 0xbfe9f5, { wave: 0.3 });
    }
  for (const [a, w] of [[half + 0.2, 0.5], [out + 0.5, 1]] as const) {
    const l = a * 2 + w;
    for (const s of [-1, 1]) v.free([0, -0.75, FIELD.z + s * a], [l, 1.3, w], 0x7a4b32).free([s * a, -0.75, FIELD.z], [w, 1.3, l], 0x7a4b32);
  }
  // De steiger met vijf plekken.
  v.free([0, -0.4, 24], [24, 0.7, 6], 0x8a5a3c).free([0, -0.1, 24], [22.6, 0.3, 4.6], 0x6b4129);
  for (let i = 0; i < 5; i++) v.free([(i - 2) * 4.4, 0.1, 24], [3.6, 0.2, 3.6], 0x5a3524);
  for (const x of [-12, -6, 0, 6, 12]) v.free([x, -0.6, 27.2], [0.7, 2, 0.7], 0x5a3524);
  // Van de bollenkaart: een boerderij, een molentje, koeien en ronde struiken.
  v.box(-33, 0, -26, 11, 4, 7, 0xfff8ea).box(-28, 0, -19, 2, 3, 1, 0x0f6b5c).box(-32, 1, -19, 1, 2, 1, 0xffd98a, { glow: 0.6 }).box(-30, 1, -19, 1, 2, 1, 0xffd98a, { glow: 0.6 }).box(-24, 1, -19, 1, 2, 1, 0xffd98a, { glow: 0.6 });
  for (let k = 0; k < 4; k++) v.box(-34 + k, 4 + k, -27, 13 - k * 2, 1, 9, 0x8a5a3c);
  v.free([28, 3.5, -24], [5, 8, 5], 0x8a5a3c).free([28, 8.4, -24], [3.8, 2.4, 3.8], 0x7a4b32).free([28, 10.2, -24], [4.4, 1.2, 4.6], 0x5a3524).free([28, 1.4, -21.4], [1.2, 2.6, 0.2], 0xfff8ea);
  v.free([28, 9, -21.1], [12, 0.8, 0.25], 0xfff8ea).free([28, 9, -21.1], [0.8, 12, 0.25], 0xfff8ea).free([28, 9, -20.9], [1, 1, 0.3], 0x5a3524);
  const bush = (x: number, z: number, s: number): void => {
    v.free([x, s * 0.45, z], [s * 1.7, s, s * 1.7], 0x3f9a5a).free([x, s * 1.05, z], [s * 1.15, s * 0.6, s * 1.15], 0x4aa866).free([x - s * 0.3, s * 1.2, z + s * 0.3], [s * 0.4, s * 0.25, s * 0.4], 0x6cc47f);
  };
  for (const [x, z, s] of [[-30, 4, 2.6], [-26, 7, 1.8], [30, 6, 2.4], [34, 2, 1.7], [-34, 30, 2.2], [33, 33, 2.6], [29, 36, 1.7], [-20, -29, 2], [16, -30, 2.4], [-36, -8, 1.8]] as const) bush(x, z, s);
  cow(v, -29, -0.6, 17, 1);
  cow(v, 27, -0.6, 21, -1);
  for (const [x, z, c] of [[-24, 34, 0xff8fb8], [-27, 37, 0xf7c331], [22, 40, 0xd62839], [36, 14, 0x7b4bb3]] as const) tulips(v, x, -0.5, z, c);
  fence(v, -38, -0.5, 42, 9);
  g.add(v.mesh());

  // De luchtballon: roze met witte banen.
  const balloon = new Group();
  const b = new Vox(0.01);
  for (let y = 0; y < 9; y++) {
    const w = [3.2, 5.6, 7.4, 8.4, 8.8, 8.4, 7.2, 5.2, 2.8][y] ?? 3;
    for (let k = -2; k <= 2; k++) b.free([(k * w) / 5, y * 1.15, 0], [w / 5 + 0.02, 1.2, w * (1 - Math.abs(k) * 0.16)], k % 2 ? 0xfff8ea : 0xff4f8b, { glow: 0.25 });
  }
  b.free([0, -3.4, 0], [1.8, 1.4, 1.8], 0xb8733f).free([-0.8, -1.8, 0], [0.12, 2.2, 0.12], 0x5a3524).free([0.8, -1.8, 0], [0.12, 2.2, 0.12], 0x5a3524);
  balloon.add(b.mesh());
  balloon.position.set(-24, 17, -18);
  g.add(balloon);
  g.position.set(...SPOT.bulbs);
  root.add(g);

  const boat = (color: number): Group => {
    const s = new Group();
    s.add(
      new Vox(0.02)
        .free([0, 0, 0], [3.6, 0.9, 2], 0x8a5a3c).free([2.1, 0.05, 0], [0.9, 0.8, 1.4], 0x7a4b32).free([2.7, 0.1, 0], [0.5, 0.6, 0.7], 0x7a4b32).free([-1.9, 0.1, 0], [0.4, 1, 1.6], 0x7a4b32)
        .free([0, 0.5, 0], [3.2, 0.3, 1.5], 0x5a3524).free([-0.1, 0.95, 0], [2.5, 0.8, 1.3], color, { glow: 0.3 }).free([-0.1, 1.45, 0], [1.5, 0.45, 0.9], color, { glow: 0.3 })
        .mesh(),
    );
    return s;
  };
  return { boat, balloon };
}

/** Een glazen knikker: mintgroen met een lichtje. */
function marble(): Mesh {
  return new Vox(0).free([0, 0, 0], [1.15, 1.15, 1.15], 0x9fe8d2, { glow: 1 }).free([0.22, 0.26, 0.55], [0.36, 0.36, 0.12], 0xffffff, { glow: 1 }).free([-0.1, -0.2, 0.56], [0.5, 0.18, 0.1], 0xd9432f, { glow: 0.8 }).mesh();
}

function buildMist(root: Group): void {
  const g = new Group();
  const v = new Vox(0.02);
  const C = 0x4a5160;
  for (let x = -34; x < 34; x++) for (let z = -30; z < 46; z++) v.set(x, -1, z, (x * 3 + z * 5) % 9 ? 0x8b9690 : 0x7f8a85);
  // Drie vormen in de steigers. Expres niets wat een spel verraadt.
  for (let y = 0; y < 16; y++) v.box(-24 + (y > 9 ? 1 : 0) + Math.floor(y / 5), y, -14, 8 - (y > 11 ? 2 : 0), 1, 7, C);
  v.box(-20, 16, -12, 2, 4, 2, C).box(-23, 10, -9, 10, 1, 4, C);
  for (let x = -7; x <= 7; x++) for (let y = 0; y < 15; y++) for (let z = -3; z <= 3; z++) if (x * x + (y - 8) * (y - 8) * 1.1 + z * z * 3 < 50) v.set(x, y + 3, z - 18, C);
  v.box(-5, 0, -19, 2, 5, 3, C).box(4, 0, -19, 2, 5, 3, C).box(-3, 17, -18, 1, 4, 1, C).box(3, 17, -18, 1, 4, 1, C);
  v.box(17, 0, -15, 10, 5, 8, C).box(19, 5, -13, 6, 7, 5, C).box(21, 12, -11, 2, 9, 2, C).box(16, 20, -11, 12, 2, 2, C).box(16, 15, -11, 1, 5, 1, C);
  const pole = 0x6b7078;
  for (const [x, z, w, h] of [[-27, -8, 14, 20], [-9, -13, 18, 22], [14, -6, 16, 18]] as const) {
    for (const a of [0, w / 2, w]) v.free([x + a, h / 2, z], [0.4, h, 0.4], pole);
    for (let y = 4; y <= h; y += 6) v.free([x + w / 2, y, z], [w + 1, 0.4, 1.6], pole);
  }
  // De bouwplaats ervoor: planken, kisten, een kruiwagen en een pad van loopplanken.
  for (let i = 0; i < 26; i++) v.free([Math.sin(i * 0.35) * 5, -0.35, 44 - i * 2], [7, 0.3, 1.6], i % 3 ? 0xa58f74 : 0x94806a);
  for (const [x, z] of [[-16, 14], [17, 8], [-19, 32], [20, 27]] as const) {
    for (const [a, y, b] of [[0, 1, 0], [3.2, 1, 0.4], [1.4, 3.6, 0.2]] as const) v.free([x + a, y, z + b], [2.6, 2.6, 2.6], 0x9c8566).free([x + a, y, z + b + 1.32], [2.6, 0.4, 0.1], 0x7a6750).free([x + a, y, z + b + 1.32], [0.4, 2.6, 0.1], 0x7a6750);
  }
  for (const [x, z] of [[-24, 22], [13, 18]] as const) for (let i = 0; i < 4; i++) v.free([x, i * 0.5 - 0.2, z + (i % 2) * 0.4], [9, 0.4, 2.4], i % 2 ? 0xb59c7c : 0xa58f74);
  for (const [x, z] of [[-9, 24], [10, 34], [-11, 38], [9, 12]] as const) v.free([x, 0.1, z], [1.8, 0.3, 1.8], 0x2e2a30).free([x, 0.9, z], [1.1, 1.4, 1.1], 0xf28c28).free([x, 1.1, z], [1.16, 0.4, 1.16], 0xf4f1ea).free([x, 1.9, z], [0.6, 0.7, 0.6], 0xf28c28);
  // Eén bouwlamp per steiger.
  v.free([-20, 11, -7], [1, 1, 1], 0xffc21a, { glow: 1 }).free([0, 17, -12], [1, 1, 1], 0xffc21a, { glow: 1 }).free([22, 11, -5], [1, 1, 1], 0xffc21a, { glow: 1 });
  g.add(v.mesh());
  g.position.set(...SPOT.mist);
  root.add(g);
}

/** De polder tussen de plekken: lange kavels met sloten, molens in de verte en bomen. */
function buildFields(root: Group): void {
  const hits = (x0: number, z0: number, x1: number, z1: number): boolean =>
    (Object.keys(SPOT) as (keyof typeof SPOT)[]).some((k) => {
      const [a, , b] = SPOT[k];
      const [l, rr, f, n] = LAND[k];
      return x1 > a + l - 0.5 && x0 < a + rr - 0.5 && z1 > b + f - 0.5 && z0 < b + n - 0.5;
    });
  const r = rnd(42);
  for (const [cx, cz] of [[-120, -60], [60, -60], [240, -60], [-120, 140], [60, 140], [240, 140]] as const) {
    const v = new Vox(0.04);
    for (let x = cx - 90; x < cx + 90; x += 12)
      for (let z = cz - 100; z < cz + 100; z += 20) {
        const c = r();
        const color = c > 0.9 ? pick([0xe5484d, 0xffc21a, 0xf28cb1], r()) : pick([0x5fae3f, 0x6dbe45, 0x58a23b, 0x7cc24f, 0x4c9437], r());
        if (hits(x, z, x + 12, z + 20)) {
          for (let i = 0; i < 12; i += 2) for (let j = 0; j < 20; j += 2) if (i < 10 && !hits(x + i, z + j, x + i + 2, z + j + 2)) v.free([x + i + 1, -1.1, z + j + 1], [2, 1, 2], color);
          continue;
        }
        v.free([x + 5.4, -1.1, z + 9.6], [10.8, 1, 19.2], color);
        // Vrij uitzicht rond de plekken.
        if (hits(x - 2, z - 2, x + 14, z + 24)) { r(); continue; }
        if (c < 0.1) {
          const tx = x + 5;
          const tz = z + 4 + r() * 10;
          v.free([tx, 0.5, tz], [1, 4, 1], 0x5b4331).free([tx, 4.4, tz], [4.6, 4, 4.6], 0x2f6b3c).free([tx, 6.8, tz], [3, 1.6, 3], 0x397a46);
        } else if (c < 0.15) {
          v.free([x + 5, 1.4, z + 8], [8, 4, 6], 0xb5573a).free([x + 5, 4.2, z + 8], [9, 2, 5], 0x4a3a33).free([x + 5, 5.8, z + 8], [8, 1.4, 2.4], 0x4a3a33).free([x + 3, 1.6, z + 11.1], [1.2, 1.4, 0.2], 0xffd98a, { glow: 1 });
        } else if (c < 0.2) {
          // Een rij knotwilgen langs de sloot.
          for (let k = 0; k < 4; k++) v.free([x + 9.6, 0.9, z + 2 + k * 5], [0.9, 3, 0.9], 0x5b4331).free([x + 9.6, 3.2, z + 2 + k * 5], [2.6, 2, 2.6], 0x4c8a46);
        } else if (c < 0.27) for (let k = 0; k < 3; k++) cow(v, x + 3 + (k % 2) * 4, -0.6, z + 3 + k * 6, k % 2 ? -1 : 1);
        else if (c < 0.34) for (let k = 0; k < 4; k++) sheep(v, x + 2 + r() * 6, -0.6, z + 2 + k * 4.4);
        else if (c < 0.4) for (let k = 0; k < 3; k++) v.free([x + 3 + (k % 2) * 4, 0.5, z + 3 + k * 6], [2.4, 2.2, 3], 0xe0c068).free([x + 3 + (k % 2) * 4, 0.5, z + 3 + k * 6], [2.8, 1.5, 2.9], 0xd4b058);
        else if (c < 0.43) {
          // Een molentje in de verte.
          v.free([x + 5, 2, z + 9], [4, 5, 4], 0x9c5437).free([x + 5, 6, z + 9], [3, 3.4, 3], 0x9c5437).free([x + 5, 8.2, z + 9], [3.4, 1.4, 3.6], 0x3a2f2c);
          v.free([x + 5, 8, z + 11.2], [11, 0.7, 0.25], 0xf4f1ea).free([x + 5, 8, z + 11.2], [0.7, 11, 0.25], 0xf4f1ea);
        } else if (c > 0.9) {
          // Bloemen in rijen: van bovenaf een streep, van dichtbij tulpen.
          for (let i = 0; i < 4; i++) v.free([x + 1.8 + i * 2.4, -0.35, z + 9.6], [1.3, 0.6, 18.4], pick([0xe5484d, 0xffc21a, 0xf28cb1, 0xf4f1ea, 0xf28c28], r()), { sway: 0.06 });
        } else if (c > 0.8) for (let i = 0; i < 5; i++) v.free([x + 1.4 + i * 2, -0.5, z + 9.6], [0.7, 0.3, 18.6], 0x86cf55);
      }
    v.free([cx, -2.2, cz], [184, 1, 204], 0x2a8fa3);
    const m = v.mesh();
    // Midden van de bol op de kavel, zodat verre stukken wegvallen.
    m.geometry.boundingSphere?.center.set(cx, 0, cz);
    if (m.geometry.boundingSphere) m.geometry.boundingSphere.radius = 145;
    root.add(m);
  }
}

function buildClouds(root: Group): Mesh[] {
  const r = rnd(8);
  return Array.from({ length: 12 }, (_, i) => {
    const v = new Vox(0.02);
    for (let k = 0; k < 6; k++) v.free([(k - 2.5) * 5 + r() * 3, r() * 3, r() * 5], [7 + r() * 6, 3 + r() * 3, 6 + r() * 4], 0xffffff);
    const m = v.mesh();
    m.position.set(-140 + ((i * 97) % 400), 46 + r() * 20, -110 + ((i * 61) % 380));
    root.add(m);
    return m;
  });
}

/** Bouwt in stukjes: na elk stuk krijgt de pagina even de beurt (`breathe`). */
export async function buildWorld(breathe: () => Promise<void>): Promise<World> {
  const root = new Group();
  const mill = buildMill(root);
  await breathe();
  buildFields(root);
  await breathe();
  const canal = buildCanal(root);
  await breathe();
  const street = buildStreet(root);
  await breathe();
  buildDike(root);
  await breathe();
  const gate = buildGate(root);
  await breathe();
  const sea = buildSea(root);
  await breathe();
  const belfry = buildBelfry(root);
  await breathe();
  const bulbs = buildBulbs(root);
  await breathe();
  buildMist(root);
  const clouds = buildClouds(root);
  await breathe();
  return { root, mill, clouds, ...canal, bar: mill.pol, ...street, slime, tower, ...gate, monster, ...sea, swimmer, belfry, marble, ...bulbs };
}
