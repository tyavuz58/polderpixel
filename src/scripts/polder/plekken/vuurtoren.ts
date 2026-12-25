/** Galeglass: een donkere zee vol rotsen. Een schip dat jouw licht vangt, weet weer waar de haven is. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { sound } from '../sound';
import { Pool, Vox } from '../voxels';
import { clamp, dice, one, tiles, type Kit, type Plek } from './plek';

const LAMP = new Vector3(-13, 19.6, 13);
const PORT = { x: 14, z: 25 };
const ROCKS = [[-26, -6, 3.4], [-6, -16, 3], [12, -8, 3.6], [28, -20, 3.2], [2, 3, 2.4], [30, 6, 3], [-30, -28, 3.6], [8, -32, 3]] as const;
const REACH = 62;
const HALF = 0.2;

function ship(lit: boolean, hull: number): Mesh {
  const v = new Vox(0.02);
  const f = lit ? 1 : 0.42;
  const dim = (c: number): number => (Math.round(((c >> 16) & 255) * f) << 16) | (Math.round(((c >> 8) & 255) * f) << 8) | Math.round((c & 255) * f);
  v.free([0, 0.6, 0], [7, 1.8, 2.8], dim(hull)).free([4, 0.9, 0], [1.6, 1.5, 1.8], dim(hull)).free([0, 1.7, 0], [7.4, 0.4, 3], dim(0xeaf4f4));
  v.free([-1.8, 2.8, 0], [2.4, 2.2, 2], dim(0xeaf4f4)).free([-1.8, 4.4, 0], [1, 1.6, 1], dim(0xd8402f)).free([1.4, 2.4, 0], [2.6, 1.2, 2], dim(0xb8893b));
  const c = lit ? 0xffdf9a : 0xff5a48;
  v.free([-0.5, 2.9, 0], [0.3, 0.8, 1.2], c, { glow: 1 }).free([2.8, 3.4, 0], [0.7, 0.7, 0.7], c, { glow: 1 }).free([2.8, 2.6, 0], [0.2, 2, 0.2], dim(0x8fa3ad));
  return v.mesh();
}

/** Lichtbundel: een platte waaier die naar het eind toe uitdooft, in een paar lagen onder elkaar. */
function beam(): Mesh {
  const pos: number[] = [];
  const col: number[] = [];
  const put = (d: number, a: number, y: number, s: number): void => {
    pos.push(Math.cos(a) * d, y, -Math.sin(a) * d);
    col.push(1 * s, 0.8 * s, 0.45 * s);
  };
  const M = 10;
  const ring = [0, 0.08, 0.3, 0.6, 1];
  for (const drop of [1, 0.8, 0.6])
    for (let i = 0; i < M; i++)
      for (let j = 0; j < ring.length - 1; j++) {
        const quad = ([[j, i], [j + 1, i], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j, i + 1]] as const).map(([d, a]) => {
          const e = (a / M) * 2 - 1;
          const q = ring[d] ?? 0;
          return [q * REACH, e * HALF, -q * (LAMP.y - 0.6) * drop * 1.02, 0.4 * (1 - e * e) * (1 - q) ** 0.8] as const;
        });
        for (const [d, a, y, s] of quad) put(d, a, y, s);
      }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }));
  m.frustumCulled = false;
  m.renderOrder = 2;
  return m;
}

export function vuurtoren({ root, scene, sparks }: Kit, spot: readonly [number, number, number]): Plek {
  const at = new Vector3(...spot);
  const g = new Group();
  const v = new Vox(0.04);
  const r = dice(33);
  const quay = (x: number, z: number): boolean => z > 30 || Math.hypot(x - LAMP.x, (z - LAMP.z) * 1.1) < 8;
  tiles(v, -44, 44, -46, 40, (x, z) => (quay(x, z) ? null : one([0x16384f, 0x1a4059, 0x133148], r())), -1.4, 0.5);
  for (let i = 0; i < 70; i++) v.free([r() * 86 - 43, -0.8, r() * 72 - 44], [2.4 + r() * 2, 0.14, 0.3], 0x4d7c94, { wave: 0.5 });
  tiles(v, -44, 44, 30, 40, () => one([0x4a4038, 0x53483e, 0x443a33], r()), -0.6);
  for (let x = -42; x < 44; x += 6) if (Math.abs(x - PORT.x) > 6) v.free([x, 1, 31], [0.8, 1.6, 0.8], 0x1f1711);
  // Rots onder de toren.
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 7.4;
    v.free([LAMP.x + Math.cos(a) * d, -1 + (7.4 - d) * 0.22, LAMP.z + Math.sin(a) * d], [3.2, 2.2, 3.2], one([0x3a4650, 0x44525c, 0x333e47], r()));
  }
  // De toren in rood en wit, met de lantaarn.
  for (let y = 0; y < 16; y++) {
    const w = 5.4 - y * 0.12;
    v.free([LAMP.x, 1.2 + y, LAMP.z], [w, 1.02, w * 0.72], Math.floor(y / 4) % 2 ? 0xeaf4f4 : 0xd8402f).free([LAMP.x, 1.2 + y, LAMP.z], [w * 0.72, 1.02, w], Math.floor(y / 4) % 2 ? 0xeaf4f4 : 0xd8402f);
  }
  v.free([LAMP.x, 17.4, LAMP.z], [6, 0.7, 6], 0x1f1711).free([LAMP.x, LAMP.y, LAMP.z], [2.6, 3, 2.6], 0xffe9b0, { glow: 1 }).free([LAMP.x, 21.6, LAMP.z], [4.4, 0.9, 4.4], 0xb8893b, { glow: 0.3 }).free([LAMP.x, 22.6, LAMP.z], [2.6, 1.2, 2.6], 0xd8402f).free([LAMP.x, 24, LAMP.z], [0.4, 2, 0.4], 0xb8893b);
  for (const a of [-1.6, 1.6]) for (const b of [-1.6, 1.6]) v.free([LAMP.x + a, LAMP.y, LAMP.z + b], [0.3, 3.2, 0.3], 0xb8893b);
  v.free([LAMP.x, 2.4, LAMP.z + 2.8], [1.4, 2.6, 0.3], 0x1f1711).free([LAMP.x, 9, LAMP.z + 2.5], [0.9, 1.3, 0.3], 0xffdf9a, { glow: 1 });
  // Rotsen met een schuimrand.
  for (const [x, z, s] of ROCKS) {
    for (let i = 0; i < 9; i++) v.free([x + (r() - 0.5) * s * 1.5, -0.4 + r() * 1.6, z + (r() - 0.5) * s * 1.5], [s * 0.7, s * 0.8, s * 0.7], one([0x3a4650, 0x4a5965, 0x333e47], r()));
    for (let a = 0; a < 12; a++) v.free([x + Math.cos((a * Math.PI) / 6) * s * 1.35, -0.75, z + Math.sin((a * Math.PI) / 6) * s * 1.35], [1.3, 0.3, 1], 0x7fa9b8, { wave: 0.4 });
  }
  // De haven: twee hoofden met een rood en een groen licht, en huisjes met lampen aan.
  for (const [s, c] of [[-1, 0xff5a48], [1, 0x3ddc97]] as const) {
    v.free([PORT.x + s * 6, 0, 27], [2, 2, 8], 0x5a4c40).free([PORT.x + s * 6, 3, 23.6], [0.6, 5, 0.6], 0x1f1711).free([PORT.x + s * 6, 5.8, 23.6], [1.3, 1.3, 1.3], c, { glow: 1 });
  }
  for (const [x, c] of [[-34, 0x6b4a3a], [-25, 0x4a5a63], [30, 0x5b4331], [38, 0x6b4a3a]] as const) {
    v.free([x, 2.4, 36], [6, 5.4, 5], c).free([x, 5.6, 36], [6.6, 1.2, 4], 0x1f1711).free([x, 6.6, 36], [6.6, 1, 2], 0x1f1711);
    for (const a of [-1.5, 1.5]) v.free([x + a, 2.6, 33.4], [1.1, 1.3, 0.2], 0xffd98a, { glow: 1 });
  }
  g.add(v.mesh());
  g.position.copy(at);
  root.add(g);

  const light = beam();
  light.position.copy(at).add(LAMP);
  scene.add(light);

  interface Ship { g: Group; dark: Mesh; lit: Mesh; x: number; z: number; course: number; knows: number; gone: number }
  /** Hier komen ze uit het donker. */
  const START = [[-34, -36], [22, -40], [38, -10], [-10, -38], [-38, -14], [36, -34]] as const;
  const ships: Ship[] = START.slice(0, 5).map(([x, z], i) => {
    const s = new Group();
    const hull = one([0xd8402f, 0x2f6f9a, 0x3f8f6b, 0xb8893b], i / 4);
    const dark = ship(false, hull);
    const lit = ship(true, hull);
    s.add(dark, lit);
    scene.add(s);
    // In het begin zijn ze al een stuk onderweg.
    return { g: s, dark, lit, x: x * (0.55 + i * 0.09), z: z * (0.4 + i * 0.12), course: i, knows: 0, gone: 0 };
  });
  const rain = new Pool(60);
  const drops = Array.from({ length: rain.n }, () => [r() * 80 - 40, r() * 34, r() * 70 - 34]);
  for (let i = 0; i < rain.n; i++) rain.paint(i, 0x9fc3d3, 0.3);
  scene.add(rain.mesh);

  let angle = 0.9;
  /** Zolang jij stuurt, wijst het licht naar één punt; daarna draait de lamp vanzelf verder. */
  let hold = 0;
  let aim = 0;
  let home = 0;
  let turns = 0;
  let next = 0;
  let flash = 0;
  let calm = 4;
  const bearing = (x: number, z: number): number => Math.atan2(-(z - LAMP.z), x - LAMP.x);
  const act = (p?: Vector3): void => {
    turns++;
    hold = 2.6;
    // Zonder plek: naar het schip dat al het langst de weg kwijt is.
    const s = ships.filter((q) => q.gone <= 0).sort((a, b) => a.knows - b.knows)[0];
    aim = p && p.z - at.z < 26 ? bearing(p.x - at.x, p.z - at.z) : s ? bearing(s.x, s.z) : aim + 1;
    sound.tone(260, 390, 0.25, 0.12, 'sine');
  };
  const step = (dt: number, time: number): void => {
    hold -= dt;
    if (hold > 0) angle += Math.atan2(Math.sin(aim - angle), Math.cos(aim - angle)) * (1 - Math.exp(-dt * 7));
    else {
      // Vanzelf strijkt het licht heen en weer over de zee.
      const rest = 1.15 + 1.35 * Math.sin(time * 0.5);
      angle += Math.atan2(Math.sin(rest - angle), Math.cos(rest - angle)) * (1 - Math.exp(-dt * 2.2));
    }
    light.rotation.y = angle;
    calm -= dt;
    flash = Math.max(0, flash - dt * 2.4);
    if (calm <= 0) { calm = 6 + Math.random() * 5; flash = 1; sound.tone(90, 34, 1.1, 0.2, 'sawtooth'); }
    for (const [i, s] of ships.entries()) {
      if (s.gone > 0) {
        s.gone -= dt;
        s.g.visible = false;
        if (s.gone <= 0) { const p = START[next++ % START.length] ?? START[0]; s.x = p[0]; s.z = p[1]; s.knows = 0; }
        continue;
      }
      s.g.visible = true;
      const d = Math.hypot(s.x - LAMP.x, s.z - LAMP.z);
      const off = Math.atan2(Math.sin(bearing(s.x, s.z) - angle), Math.cos(bearing(s.x, s.z) - angle));
      if (Math.abs(off) < HALF * 0.9 && d < REACH * 0.9) {
        if (s.knows <= 0) sound.tone(520, 780, 0.16, 0.08, 'sine');
        s.knows = 5;
      } else s.knows = Math.max(0, s.knows - dt);
      // Wie het licht zag, vaart naar de haven; de rest dobbert maar wat.
      let want = s.knows > 0 ? Math.atan2(PORT.z - s.z, PORT.x - s.x) : s.course + Math.sin(time * 0.5 + i * 2) * 0.8;
      for (const [x, z, w] of [...ROCKS, [LAMP.x, LAMP.z, 7] as const]) {
        const dx = s.x - x;
        const dz = s.z - z;
        const near = Math.hypot(dx, dz);
        // Om de rots heen, aan de kant waar je al vaart.
        if (near < w + 6) want = Math.atan2(dz, dx) + (Math.sin(want - Math.atan2(dz, dx)) >= 0 ? 1 : -1) * (0.4 + (near - w) * 0.14);
      }
      if (Math.abs(s.x) > 40 || s.z < -43 || (s.z > 22 && Math.abs(s.x - PORT.x) > 5)) want = Math.atan2(-6 - s.z, -s.x);
      s.course += Math.atan2(Math.sin(want - s.course), Math.cos(want - s.course)) * (1 - Math.exp(-dt * 1.7));
      const v = s.knows > 0 ? 6.2 : 1.6;
      s.x += Math.cos(s.course) * v * dt;
      s.z += Math.sin(s.course) * v * dt;
      s.dark.visible = s.knows <= 0;
      s.lit.visible = s.knows > 0;
      s.g.position.set(at.x + s.x, -0.6 + Math.sin(time * 1.6 + i * 2) * 0.35, at.z + s.z);
      s.g.rotation.set(Math.sin(time * 1.3 + i) * 0.1, -s.course, Math.sin(time * 1.7 + i) * 0.07, 'YXZ');
      if (Math.abs(s.x - PORT.x) < 5 && s.z > 22) {
        home++;
        s.gone = 1.4 + Math.random() * 2;
        sound.tone(196, 247, 0.5, 0.18, 'triangle');
        for (let n = 0; n < 14; n++) sparks.emit([at.x + PORT.x, 2, at.z + 25], [(Math.random() - 0.5) * 8, 6 + Math.random() * 6, (Math.random() - 0.5) * 4], { c: n % 2 ? 0xffc857 : 0xffe9b0, glow: 1, g: 14, life: 0.9, s: [0.5, 0.5, 0.5] });
      }
    }
    drops.forEach((d, i) => {
      d[1] = (d[1] ?? 0) - dt * 30;
      d[0] = (d[0] ?? 0) + dt * 14;
      if ((d[1] ?? 0) < 0) { d[1] = 34; d[0] = Math.random() * 90 - 54; }
      rain.put(i, at.x + (d[0] ?? 0), d[1] ?? 0, at.z + (d[2] ?? 0), 0.08, 1.2, 0.08);
    });
    rain.flush();
  };
  return {
    act,
    step,
    show: (x) => { light.visible = rain.mesh.visible = x; for (const s of ships) s.g.visible = x && s.gone <= 0; },
    state: () => ({ turns, home, lit: ships.filter((s) => s.knows > 0 && s.gone <= 0).length, flash: clamp(flash) }),
  };
}
