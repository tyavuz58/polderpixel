/** Shore Up, schuin van boven: een zandkasteel achter een dam, en golven die steeds het strand op komen. */
import { Group, Vector3 } from 'three';
import { sound } from '../sound';
import { Pool, Vox } from '../voxels';
import { clamp, dice, mix, one, tiles, type Kit, type Plek } from './plek';

/** Waar de zee ophoudt als het stil is. */
const SHORE = -20;
const C = { x: 0, z: 17 };
/** De dam: een boog voor het kasteel. */
const DAM = 18;
const damZ = (x: number): number => C.z + 2 - Math.sqrt(Math.max(0, DAM * DAM - x * x)) * 1.12;

export function strand({ root, scene, sparks }: Kit, spot: readonly [number, number, number]): Plek {
  const at = new Vector3(...spot);
  const g = new Group();
  const v = new Vox(0.03);
  const r = dice(57);
  const sand = [0xe6cc98, 0xe1c48d, 0xe9d1a2];
  tiles(v, -40, 40, SHORE, 44, (x, z) => (Math.sin(x * 0.35 + Math.sin(z * 0.6) * 1.2 + z * 0.9) > 0.72 ? 0xd6b67c : one(sand, r())));
  // Voorbij de laatste kavels van de polder loopt het strand gewoon door.
  for (let x = -72; x < 72; x += 8) for (let z = 44; z < 124; z += 8) v.free([x + 4, -1, z + 4], [8, 1, 8], one(sand, r()));
  tiles(v, -40, 40, -44, SHORE, (_, z) => (z > -26 ? 0x5fc9c0 : z > -34 ? 0x3aaeb0 : one([0x1f8ea0, 0x1a8598], r())), -1.2, 0.35);
  // De dam: twee lagen nat zand, met de geul erachter.
  for (let x = -DAM + 1; x < DAM; x += 1) {
    const z = damZ(x);
    const n = damZ(Math.min(DAM - 0.5, x + 1));
    const d = Math.max(2.6, Math.abs(n - z) + 1.4);
    v.free([x, -0.1, z], [1.05, 1.1, d + 2], 0xb58a59).free([x, 0.7, z], [1.05, 0.7, d + 0.4], 0xbe9463).free([x, 1.25, z], [1.05, 0.5, Math.max(1.2, d - 1.6)], one([0xc79d6b, 0xc29765], r()));
    // De uitgegraven geul: donker, nat zand.
    v.free([x, -0.48, z + d / 2 + 2.6], [1.05, 0.1, 4.2], 0x9c7547);
  }
  // Het kasteel: vier torens, muren, een burcht en een rode vlag.
  const S = [0xcaa268, 0xd6b078];
  const tower = (x: number, z: number, h: number, w = 3.4): void => {
    v.free([x, h / 2 - 0.5, z], [w, h, w], S[0] as number).free([x, h, z], [w + 0.7, 1, w + 0.7], S[1] as number);
    for (const a of [-1, 1]) for (const b of [-1, 1]) v.free([x + (a * w) / 2.4, h + 1, z + (b * w) / 2.4], [1, 1, 1], S[1] as number);
  };
  for (const x of [-6.5, 6.5]) for (const z of [-5, 6]) tower(C.x + x, C.z + z, 5.6);
  tower(C.x, C.z, 8, 5);
  for (const z of [-5, 6]) v.free([C.x, 1.2, C.z + z], [10, 3.6, 1.8], S[0] as number);
  for (const x of [-6.5, 6.5]) v.free([C.x + x, 1.2, C.z + 0.5], [1.8, 3.6, 8], S[0] as number);
  v.free([C.x, 0.7, C.z + 7], [2.4, 2.6, 0.4], 0x8a5a3c).free([C.x, 11, C.z], [0.3, 6, 0.3], 0x8a5a3c).free([C.x + 1.7, 13, C.z], [3.2, 1.8, 0.25], 0xf0503c, { sway: 0.5 });
  for (const x of [-1.2, 1.2]) v.free([C.x + x, 5, C.z + 2.6], [0.8, 1.4, 0.2], 0x6b4a34);
  // Emmer en schep, strandhuisje, parasol en palen in zee.
  v.free([-20, 1, 22], [3.4, 3.2, 3.4], 0xf0503c).free([-20, 2.7, 22], [3.9, 0.5, 3.9], 0xfdfbf4).free([-20, 2.9, 22], [2.8, 0.3, 2.8], 0xe0c48c);
  v.free([-15, 0, 26], [6, 0.4, 0.5], 0xffd04a).free([-11.2, 0, 26], [2.2, 0.5, 1.8], 0xf0503c);
  for (let i = 0; i < 6; i++) v.free([24 + i * 1.6, 3, 28], [1.6, 7, 8], i % 2 ? 0xfdfbf4 : 0x0e6e8c);
  for (let i = 0; i < 4; i++) v.free([28, 7 + i, 28], [11 - i * 2.4, 1, 9], 0xf0503c);
  v.free([28, 2, 32.2], [3, 5, 0.4], 0xffd04a);
  v.free([-28, 3.5, 6], [0.5, 8, 0.5], 0xe9e4d8);
  for (let i = -2; i <= 2; i++) v.free([-28 + i * 2, 7.6 - Math.abs(i) * 0.5, 6], [2, 0.7, 9 - Math.abs(i)], i % 2 ? 0xfdfbf4 : 0x5fc9c0);
  v.free([-28, -0.3, 12], [4, 0.3, 7], 0xffd04a).free([-28, -0.25, 12], [1.2, 0.32, 7.05], 0xf0503c);
  for (let i = 0; i < 9; i++) v.free([33 + (i % 2) * 0.5, 0.6, -42 + i * 3.4], [1.3, 5 - i * 0.24, 1.3], 0x5a3f30);
  for (const [x, z, c] of [[-10, 32, 0xff8f6b], [12, 34, 0xfdfbf4], [18, 20, 0xf7b7a8], [-32, 30, 0xf7b7a8], [6, 38, 0xff8f6b]] as const) v.free([x, -0.3, z], [1.4, 0.5, 1], c).free([x, -0.05, z], [0.8, 0.4, 0.6], c);
  g.add(v.mesh());
  g.position.copy(at);
  root.add(g);

  const duck = new Group();
  duck.add(new Vox(0).free([0, 0.8, 0], [3, 1.6, 2.2], 0xffd21f, { glow: 0.3 }).free([1.1, 2.3, 0], [1.7, 1.6, 1.7], 0xffd21f, { glow: 0.3 }).free([2.3, 2.1, 0], [0.9, 0.5, 1], 0xf28c28).free([-1.6, 1.6, 0], [0.7, 0.8, 1.2], 0xffd21f, { glow: 0.3 }).free([1.5, 2.6, 0.9], [0.35, 0.4, 0.1], 0x15172b).mesh());
  scene.add(duck);
  const crab = new Group();
  crab.add(new Vox(0).free([0, 0.6, 0], [2, 1, 1.4], 0xe2442f).free([-1.4, 1, 0.6], [0.8, 0.8, 0.8], 0xe2442f).free([1.4, 1, 0.6], [0.8, 0.8, 0.8], 0xe2442f).free([-0.4, 1.4, 0.5], [0.3, 0.6, 0.3], 0xfdfbf4).free([0.4, 1.4, 0.5], [0.3, 0.6, 0.3], 0xfdfbf4).mesh());
  scene.add(crab);

  // De golf: per baan van 2 breed één plak water, een schuimrand, en nat zand dat langzaam opdroogt.
  const N = 40;
  const water = new Pool(N);
  const foam = new Pool(N * 2);
  const wet = new Pool(N);
  const moat = new Pool(34);
  for (let i = 0; i < N; i++) { water.paint(i, i % 3 ? 0x5fc9c0 : 0x6bd1c8, 0.1); wet.paint(i, 0xb98f5e, 0); }
  for (let i = 0; i < N * 2; i++) foam.paint(i, i < N ? 0xfdfbf4 : 0xc9f0ea, 0.4);
  for (let i = 0; i < moat.n; i++) moat.paint(i, i % 3 ? 0x3aaeb0 : 0x5fc9c0, 0.15);
  const pools = [water, foam, wet, moat];
  for (const p of pools) scene.add(p.mesh);
  const damp = new Float32Array(N).fill(SHORE);
  let k = 1;
  let height = 0;
  let idle = 1.2;
  let waves = 0;
  let filled = 0.2;
  const send = (): void => {
    // Loopt er al een golf, dan duwt de volgende hem nog een stuk verder.
    k = k < 0.45 ? k * 0.6 : 0;
    height = Math.min(1, 0.72 + (waves % 3) * 0.14);
    waves++;
    idle = 0;
    sound.tone(420, 90, 0.9, 0.16, 'sine');
  };
  const step = (dt: number, time: number): void => {
    idle += dt;
    if (idle > 5) send();
    const was = k;
    k = Math.min(1, k + dt / 3.4);
    // Snel omhoog, rustig terug.
    const run = k < 0.4 ? Math.sin((k / 0.4) * Math.PI * 0.5) : Math.cos(((k - 0.4) / 0.6) * Math.PI * 0.5);
    let duckZ = SHORE;
    let hit = false;
    for (let i = 0; i < N; i++) {
      const x = (i - (N - 1) / 2) * 2;
      let edge = SHORE + 1 + Math.sin(time * 1.4 + x * 0.3) * 0.8 + run * height * (42 + Math.sin(x * 0.42 + waves) * 2.6 + Math.sin(x * 0.17 + waves * 2) * 3);
      if (Math.abs(x) < DAM && edge > damZ(x) - 2.6) { edge = damZ(x) - 2.6; hit = true; }
      damp[i] = Math.max(edge, mix(damp[i] ?? SHORE, SHORE, 1 - Math.exp(-dt * 0.22)));
      const px = at.x + x;
      water.put(i, px, -0.42, at.z + (SHORE + edge) / 2, 2, 0.4, Math.max(0.1, edge - SHORE));
      foam.put(i, px, -0.3, at.z + edge, 2, 0.6, 1.1 + 0.5 * Math.sin(time * 3 + i * 1.7));
      foam.put(N + i, px, -0.2, at.z + mix(SHORE, edge, 0.5 + 0.12 * Math.sin(i * 0.9 + time)), 1.7, 0.12, 0.35);
      const d = damp[i] ?? SHORE;
      wet.put(i, px, -0.52, at.z + (SHORE + d) / 2, 2, 0.2, Math.max(0.1, d - SHORE));
      if (i === 32) duckZ = edge;
    }
    // Slaat de golf op de dam, dan spat hij op en loopt de geul erachter een stukje vol.
    if (hit && was < 0.4) {
      filled = Math.min(1, filled + dt * 1.1);
      if (Math.random() < dt * 60) {
        const x = (Math.random() - 0.5) * DAM * 1.7;
        sparks.emit([at.x + x, 1, at.z + damZ(x) - 1.5], [(Math.random() - 0.5) * 3, 5 + Math.random() * 5, 2], { c: 0xfdfbf4, glow: 0.4, g: 18, life: 0.7, s: [0.5, 0.5, 0.5] });
      }
    } else filled = Math.max(0.12, filled - dt * 0.035);
    for (let i = 0; i < moat.n; i++) {
      const x = (i - (moat.n - 1) / 2) * 1;
      const full = Math.max(0, filled * 1.15 - Math.abs(x) / 24);
      moat.put(i, at.x + x, -0.38, at.z + damZ(x) + Math.max(2.6, Math.abs(damZ(Math.min(DAM - 0.5, Math.abs(x) + 1)) - damZ(x)) + 1.4) / 2 + 2.6, 1.02, 0.3, full > 0 ? 1 + full * 2.8 : 0);
    }
    for (const p of pools) p.flush();
    duck.position.set(at.x + 25 + Math.sin(time * 0.4), -0.6 + Math.sin(time * 2.2) * 0.25, at.z + Math.max(SHORE - 4, duckZ - 5));
    duck.rotation.set(Math.sin(time * 1.9) * 0.1, Math.PI * 0.85 + Math.sin(time * 0.6) * 0.5, Math.sin(time * 2.4) * 0.08);
    crab.position.set(at.x - 8 + Math.sin(time * 0.5) * 9, -0.5 + Math.abs(Math.sin(time * 9)) * 0.15, at.z + 29);
  };
  return {
    act: send,
    step,
    show: (x) => { duck.visible = crab.visible = x; for (const p of pools) p.mesh.visible = x; },
    state: () => ({ waves, moat: filled, tide: clamp(1 - k) }),
  };
}
