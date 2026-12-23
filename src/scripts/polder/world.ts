/** Het landschap: één polder met vijf plekken. Alles is hier zelf gebouwd, blokje voor blokje. */
import { Group, type Mesh } from 'three';
import { pixelWord } from '../../lib/pixels';
import { Vox } from './voxels';

export const SPOT = {
  mill: [0, 0, 0],
  canal: [110, 0, 30],
  street: [205, 0, -40],
  dike: [110, 0, -150],
  mist: [-50, 0, -105],
} as const;
/** Grond die een plek zelf legt: x van, x tot, z van, z tot. */
const LAND: Record<keyof typeof SPOT, [number, number, number, number]> = {
  mill: [-30, 30, -30, 30],
  canal: [-44, 44, -20, 34],
  street: [-40, 40, -14, 48],
  dike: [-44, 44, -10, 34],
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
      if (d > 5 && d <= 8) v.set(x, 5, z, 0x7a5a3e);
      if (d > 7.2 && d <= 8 && (x + z) % 2 === 0) v.set(x, 6, z, 0xf4f1ea);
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
  head.root.position.set(0, 16, 6.6);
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
  // Lantaarn, fiets, plant en prullenbak.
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
  head.root.position.set(0, 6.4, 2.2);
  g.add(head.root);
  return { root: g, sails: head.sails };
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
        if (hits(x - 6, z - 6, x + 18, z + 34)) continue;
        if (c < 0.1) {
          const tx = x + 5;
          const tz = z + 4 + r() * 10;
          v.free([tx, 0.5, tz], [1, 4, 1], 0x5b4331).free([tx, 4.4, tz], [4.6, 4, 4.6], 0x2f6b3c).free([tx, 6.8, tz], [3, 1.6, 3], 0x397a46);
        } else if (c < 0.13) {
          v.free([x + 5, 1.4, z + 8], [8, 4, 6], 0xb5573a).free([x + 5, 4.2, z + 8], [9, 2, 5], 0x4a3a33).free([x + 5, 5.8, z + 8], [8, 1.4, 2.4], 0x4a3a33).free([x + 3, 1.6, z + 11.1], [1.2, 1.4, 0.2], 0xffd98a, { glow: 1 });
        } else if (c > 0.5 && c < 0.56) for (let k = 0; k < 3; k++) v.free([x + 2 + k * 3, 0.2, z + 5 + r() * 9], [1.8, 1.4, 1.1], k ? 0xf4f1ea : 0x3a2f2c);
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
  buildMist(root);
  const clouds = buildClouds(root);
  await breathe();
  return { root, mill, clouds, ...canal, bar: mill.pol, ...street, slime, tower };
}
