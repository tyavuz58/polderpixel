/** Smashstead: een grijze toren, een gele kraan en een zware kogel. Na het puin komt er iets vrolijks. */
import { Group, Vector3 } from 'three';
import { sound } from '../sound';
import { Pool, Vox } from '../voxels';
import { ball, clamp, dice, mix, one, tiles, type Kit, type Plek } from './plek';

/** Midden van het gebouw, vanaf de plek. */
const B = { x: 7, z: -2 };
const HOOK = { x: -7, y: 23.5, z: -2 };
const CABLE = 17;
/** Wat er na het slopen verrijst: muur, dak, deur. */
const HOUSES = [
  [0xffd98a, 0xe2573b, 0x1f8a70],
  [0x7ec8f0, 0xffc629, 0xe2573b],
  [0xf7a8c0, 0x7a4bb0, 0xfff8ea],
] as const;

function house([wall, roof, door]: (typeof HOUSES)[number], shape: number): Group {
  const g = new Group();
  const v = new Vox(0.03);
  const h = 7 + shape * 2;
  v.free([0, h / 2, 0], [11, h, 9], wall).free([0, 0.4, 0], [11.6, 0.8, 9.6], 0xfff8ea).free([0, 2.2, 4.6], [2.4, 4.4, 0.4], door);
  if (shape === 1) {
    // Een bakkerij: plat dak met een rand, en een luifel in strepen.
    v.free([0, h + 0.5, 0], [12, 1, 10], roof);
    for (let i = 0; i < 6; i++) v.free([-5 + i * 2, 5.2, 5.6], [2, 0.5, 2.4], i % 2 ? 0xfff8ea : 0xe2573b);
  } else for (let i = 0; i < 5; i++) v.free([0, h + 0.5 + i, 0], [12.4, 1, 10.4 - i * 2.2], roof);
  for (const x of [-3.6, 3.6]) for (let y = 2.6; y < h - 1; y += 4) v.free([x, y, 4.55], [2, 2, 0.3], 0xfffbe0, { glow: 0.5 }).free([x, y - 1.2, 4.8], [2.4, 0.4, 0.7], 0xfff8ea);
  for (const x of [-4.4, -3.2, 3.2, 4.4]) v.free([x, 0.9, 6], [0.8, 1.1, 0.8], one([0xff5d73, 0xffc629, 0xb07bff], (x + 5) / 10));
  g.add(v.mesh());
  return g;
}

export function bouwplaats({ root, scene, sparks }: Kit, spot: readonly [number, number, number]): Plek {
  const at = new Vector3(...spot);
  const g = new Group();
  const v = new Vox(0.04);
  const r = dice(91);
  const lot = (x: number, z: number): boolean => Math.abs(x) < 20 && z > -14 && z < 12;
  tiles(v, -40, 40, -34, 44, (x, z) => (z > 18 && z < 28 ? 0x3f4a63 : z > 14 && z < 32 ? 0xd9d3c4 : lot(x, z) ? one([0xd9c08c, 0xcfb581, 0xe0c997], r()) : one([0x5dbb63, 0x66c46c, 0x56b05c], r())));
  for (let x = -36; x < 40; x += 7) v.free([x, -0.45, 23], [3.4, 0.12, 0.5], 0xfff8ea);
  for (let i = 0; i < 5; i++) v.free([-27 + i * 1.6, -0.45, 23], [0.8, 0.12, 8], 0xfff8ea);
  // Hekken met roodwitte planken rond de kavel.
  const board = (x: number, z: number, along: boolean): void => {
    v.free([x, 0.6, z], along ? [3.4, 0.8, 0.3] : [0.3, 0.8, 3.4], 0xfff8ea).free([x, 0.6, z], along ? [1.2, 0.82, 0.34] : [0.34, 0.82, 1.2], 0xe2573b);
    v.free([x - (along ? 1.9 : 0), 0.5, z - (along ? 0 : 1.9)], [0.4, 2, 0.4], 0x1d2a44);
  };
  for (let x = -17; x < 20; x += 4) if (Math.abs(x + 1) > 3) board(x, 12.4, true);
  for (let z = -11; z < 12; z += 4) { board(-20.4, z, false); board(20.4, z, false); }
  // De bakker ernaast: die moet blijven staan.
  v.free([-29, 3.5, -4], [10, 8, 9], 0xfff1d6).free([-26, 2, 0.6], [2.2, 4.6, 0.3], 0x1f6fb5).free([-31, 2.6, 0.6], [4, 2.6, 0.3], 0xbfe9ff, { glow: 0.4 });
  for (let i = 0; i < 5; i++) v.free([-29, 8 + i, -4], [12 - i * 0.2, 1, 11 - i * 2.2], i % 2 ? 0xd94c32 : 0xe2573b);
  for (let i = 0; i < 5; i++) v.free([-33 + i * 1.6, 4.9, 1.6], [1.6, 0.4, 2.2], i % 2 ? 0xfff8ea : 0xe2573b);
  // De mast van de kraan, met kruisen, en de lange arm.
  const Y = 0xffc629;
  const M = { x: 25, z: -12 };
  for (const a of [-1.1, 1.1]) for (const b of [-1.1, 1.1]) v.free([M.x + a, 12, M.z + b], [0.5, 26, 0.5], Y);
  for (let y = 1; y < 24; y += 2.4) v.free([M.x, y, M.z + 1.1], [2.4, 0.35, 0.4], y % 4.8 < 2.4 ? 0xe0a91a : Y).free([M.x + 1.1, y + 1.2, M.z], [0.4, 0.35, 2.4], 0xe0a91a);
  v.free([M.x, 0, M.z], [6, 1.4, 6], 0x8c8f94).free([M.x, 25.4, M.z], [3.4, 3, 3.4], 0x1d2a44).free([M.x - 0.8, 25.8, M.z + 1.8], [1.4, 1.4, 0.3], 0xbfe9ff, { glow: 0.6 });
  // De arm loopt schuin naar de haak toe, in korte stukken.
  for (let i = -3; i <= 16; i++) {
    const k = i / 16;
    const x = mix(M.x, HOOK.x - 4, k);
    const z = mix(M.z, HOOK.z, k);
    v.free([x, 27.4, z], [2.3, 0.4, 0.5], Y).free([x, 25.6, z], [2.3, 0.4, 1.2], i % 2 ? 0xe0a91a : Y).free([x, 26.5, z], [0.35, 1.8, 0.4], Y);
  }
  v.free([M.x + 6, 25, M.z - 2], [3, 3, 3], 0x8c8f94);
  // De loopkat waar de kabel aan hangt.
  v.free([HOOK.x, 25, HOOK.z], [2.6, 1.2, 1.8], 0x1d2a44).free([HOOK.x, 24, HOOK.z], [0.3, 1.6, 0.3], 0x1d2a44);
  for (const [x, z, s] of [[-34, 11, 1], [-14, -24, 1.2], [4, -26, 1], [33, 8, 1.1], [36, -26, 1.2], [-32, -22, 1.1], [15, 38, 1], [-20, 38, 1.1]] as const) ball(v, x, z, s);
  // Pallets, een kruiwagen en een stapel stenen.
  for (let i = 0; i < 3; i++) v.free([-14, i * 0.9, 6], [4 - i * 0.4, 0.8, 2.6], 0xb5573a);
  v.free([15, 0.4, 7], [3.4, 1.4, 2], 0x1f8a70).free([17.4, -0.1, 7], [0.9, 0.9, 0.5], 0x1d2a44);
  g.add(v.mesh());
  g.position.copy(at);
  root.add(g);

  // De kogel aan zijn kabel: draait om de haak.
  const rig = new Group();
  rig.add(
    new Vox(0.01)
      .free([0, -CABLE / 2, 0], [0.28, CABLE, 0.28], 0x1d2a44).free([0, 0.8, 0], [2.2, 1.4, 1.6], 0x1d2a44)
      .free([0, -CABLE, 0], [3.4, 5, 3.4], 0x2a2f3d).free([0, -CABLE, 0], [5, 3.4, 3.4], 0x2a2f3d).free([0, -CABLE, 0], [3.4, 3.4, 5], 0x2a2f3d).free([0, -CABLE, 0], [4.5, 4.5, 4.5], 0x232836)
      .free([0, -CABLE, 0], [5.15, 0.9, 3.6], Y).free([0, -CABLE, 0], [3.6, 0.9, 5.15], Y).free([-1, -CABLE + 1.6, 2.1], [1, 0.8, 0.5], 0x7f88a3)
      .mesh(),
  );
  rig.position.copy(at).add(new Vector3(HOOK.x, HOOK.y, HOOK.z));
  scene.add(rig);

  // De grijze toren: losse blokken van 2, hol van binnen.
  interface Brick { x: number; y: number; z: number; hx: number; hy: number; hz: number; vx: number; vy: number; vz: number; wait: number; s: number }
  const bricks: Brick[] = [];
  const pool = new Pool(5 * 4 * 9 + 12);
  for (let y = 0; y < 9; y++)
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 5; k++) {
        if (i > 0 && i < 5 && k > 0 && k < 4) continue;
        const hx = B.x + (i - 2.5) * 2;
        const hz = B.z + (k - 2) * 2;
        const n = bricks.length;
        if (n >= pool.n) continue;
        const pane = y % 3 === 1 && k === 4 && (i === 1 || i === 4);
        pool.paint(n, pane ? 0x4c5563 : one([0x8c8f94, 0x9a9da2, 0x7f8389], r()), 0);
        bricks.push({ x: hx, y: y * 2 + 0.5, z: hz, hx, hy: y * 2 + 0.5, hz, vx: 0, vy: 0, vz: 0, wait: 0, s: 1 });
      }
  scene.add(pool.mesh);
  const houses = HOUSES.map((c, i) => {
    const m = house(c, i);
    m.position.copy(at).add(new Vector3(B.x, -0.5, B.z));
    m.visible = false;
    scene.add(m);
    return m;
  });

  let angle = 0.1;
  let speed = 0;
  let idle = 2.4;
  let wrecked = 0;
  /** staat: 0 grijs, 1 stort in, 2 nieuw huis, 3 maakt plaats voor de volgende toren. */
  let phase = 0;
  let clock = 0;
  let on = true;
  const kick = (): void => {
    idle = 0;
    if (phase === 2) { phase = 3; clock = 0; }
    speed = 2.3;
    sound.tone(120, 210, 0.3, 0.18);
  };
  const crash = (y: number): void => {
    phase = 1;
    clock = 0;
    wrecked++;
    sound.tone(150, 38, 0.6, 0.5, 'sawtooth');
    for (const b of bricks) {
      const d = Math.hypot(b.y - y, (b.x - (B.x - 5)) * 0.7);
      const near = Math.max(0, 1 - d / 7);
      // Wat hoger zit, valt verder: zo kantelt de toren om.
      b.vx = 1 + b.hy * 0.55 + near * 13 + Math.random() * 2;
      b.vy = near * 5 + Math.random() * 1.5;
      b.vz = (Math.random() - 0.5) * (3 + near * 10);
      b.wait = Math.max(0, (b.hx - B.x + 5) * 0.012 + (b.hy < y ? 0.22 : 0));
    }
    for (let i = 0; i < 34; i++) sparks.emit([at.x + B.x - 5, y, at.z + B.z + (Math.random() - 0.5) * 8], [(Math.random() - 0.3) * 12, Math.random() * 7, (Math.random() - 0.5) * 12], { c: one([0xe9dcc0, 0xcfc4ac, 0xb9b3a6], Math.random()), g: 4, life: 1.1 + Math.random() * 0.6, s: [1, 1, 1], floor: 0 });
  };

  const step = (dt: number): void => {
    idle += dt;
    clock += dt;
    if (idle > 4.6) kick();
    // Slinger: zwaartekracht en een beetje wrijving. Na de klap remt de kraan hem af, zodat het nieuwe huis heel blijft.
    const drag = phase === 1 || phase === 2 ? 1.5 : 0.22;
    const n = Math.max(1, Math.ceil(dt / 0.02));
    for (let i = 0; i < n; i++) {
      speed += (-3.4 * Math.sin(angle) - speed * drag) * (dt / n);
      angle += speed * (dt / n);
    }
    rig.rotation.z = angle;
    const bx = HOOK.x + Math.sin(angle) * CABLE;
    const by = HOOK.y - Math.cos(angle) * CABLE;
    if (phase === 0 && speed > 0.4 && bx + 2.5 > B.x - 6) { crash(by); speed *= 0.45; }
    if (phase === 1 && clock > 3.1) { phase = 2; clock = 0; sound.tone(392, 784, 0.35, 0.2, 'sine'); }
    if (phase === 3 && clock > 0.5) {
      phase = 0;
      clock = 0;
      for (const b of bricks) Object.assign(b, { x: b.hx, y: b.hy, z: b.hz, vx: 0, vy: 0, vz: 0, wait: 0 });
    }
    bricks.forEach((b, i) => {
      if (phase === 1) {
        if (b.wait > 0) b.wait -= dt;
        else {
          b.vy -= 30 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          const floor = 0.5 + ((i * 7) % 5) * 0.32;
          if (b.y < floor) {
            b.y = floor;
            b.vy *= -0.22;
            b.vx *= 0.5;
            b.vz *= 0.5;
          }
        }
        b.s = 1 - clamp((clock - 2.4) / 0.6);
      } else if (phase === 0) b.s = clamp(clock * 2.6 - b.hy * 0.06);
      else b.s = 0;
      const s = 1.96 * b.s;
      pool.put(i, at.x + b.x, at.y + b.y, at.z + b.z, s, s, s);
    });
    pool.flush();
    const now = houses[(wrecked + 2) % houses.length];
    houses.forEach((h) => {
      const up = h === now && phase === 2 ? clamp(clock / 0.7) : h === now && phase === 3 ? 1 - clamp(clock / 0.4) : 0;
      h.visible = on && up > 0;
      const e = phase === 2 ? 1 - Math.pow(1 - up, 3) * Math.cos(up * 7) : up;
      h.scale.set(1, Math.max(0.01, e), 1);
    });
    if (phase === 2 && clock < 0.6 && Math.random() < dt * 40) sparks.emit([at.x + B.x + (Math.random() - 0.5) * 12, 9, at.z + B.z + 5], [(Math.random() - 0.5) * 6, 5 + Math.random() * 5, 2], { c: one([0xffc629, 0xe2573b, 0x5dbb63, 0x8fd3ff], Math.random()), glow: 0.6, g: 14, life: 1, s: [0.5, 0.5, 0.5] });
  };
  return {
    act: kick,
    step,
    show: (x) => { on = x; rig.visible = pool.mesh.visible = x; if (!x) for (const h of houses) h.visible = false; },
    state: () => ({ wrecked }),
  };
}
