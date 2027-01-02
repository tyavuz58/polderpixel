/** De vlucht door de polder: camera volgt de scroll, licht volgt de wereld, en alles is speelgoed. */
import {
  CatmullRomCurve3,
  Color,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Group,
} from 'three';
import { bouwplaats } from './plekken/bouwplaats';
import { grachtenpand } from './plekken/grachtenpand';
import type { Plek } from './plekken/plek';
import { strand } from './plekken/strand';
import { vuurtoren } from './plekken/vuurtoren';
import { wereldstad } from './plekken/wereldstad';
import { sound } from './sound';
import { Pool, Sparks, uniforms as U } from './voxels';
import { buildWorld, cube, FIELD, SPOT } from './world';

type V3 = [number, number, number];
interface Look {
  top: number;
  mid: number;
  sun: number;
  amb: number;
  /** Richting van de zon aan de hemel. */
  at: V3;
  /** Grootte van de zon; 0 = geen. */
  disc: number;
  stars: number;
  glow: number;
  fog: number;
  wave: number;
}
const LOOK: Record<string, Look> = {
  night: { top: 0x070a16, mid: 0x1b2342, sun: 0x55649c, amb: 0x2a3158, at: [-0.3, -0.12, -1], disc: 0, stars: 1, glow: 1, fog: 0.0085, wave: 0.6 },
  dawn: { top: 0x1c4a86, mid: 0xffb877, sun: 0xffc48a, amb: 0x8f8fb0, at: [-0.32, 0.13, -1], disc: 1, stars: 0, glow: 0.35, fog: 0.0062, wave: 1 },
  rocketbike: { top: 0x2e2a5c, mid: 0xe79a86, sun: 0xe99a78, amb: 0x857aa8, at: [0.25, 0.2, -1], disc: 1.25, stars: 0.25, glow: 1, fog: 0.0065, wave: 0.8 },
  'snackbar-tycoon': { top: 0x15122c, mid: 0x6a3a55, sun: 0xc48c84, amb: 0x7a6684, at: [-0.5, -0.2, -1], disc: 0, stars: 0.8, glow: 1, fog: 0.0075, wave: 0.6 },
  'polder-guard': { top: 0x12384a, mid: 0x8fb5ac, sun: 0x98a391, amb: 0x6e858c, at: [0, -0.3, -1], disc: 0, stars: 0, glow: 0.6, fog: 0.0085, wave: 1.5 },
  breaklight: { top: 0x120a26, mid: 0x43287c, sun: 0xa79cc4, amb: 0x81789f, at: [0, -0.3, -1], disc: 0, stars: 1, glow: 1, fog: 0.0095, wave: 0.5 },
  fathomglow: { top: 0x2aa39c, mid: 0x0b4c5a, sun: 0xe6dcc0, amb: 0x86a8a8, at: [0, -0.3, -1], disc: 0, stars: 0, glow: 1, fog: 0.0125, wave: 0.5 },
  bellfall: { top: 0x1d5a4c, mid: 0xf2cf8e, sun: 0xffdf9e, amb: 0x9c9a84, at: [-0.34, 0.2, -1], disc: 1.1, stars: 0, glow: 0.85, fog: 0.0068, wave: 0.8 },
  'tulip-tide': { top: 0x7fd3c8, mid: 0xfaf3c8, sun: 0xfff2c8, amb: 0xb6c7ae, at: [0.45, 0.5, -1], disc: 0.9, stars: 0, glow: 0.2, fog: 0.005, wave: 1 },
  smashstead: { top: 0x6fc2f2, mid: 0xe9e2cf, sun: 0xc9bda6, amb: 0x9a9ca8, at: [-0.45, 0.42, -1], disc: 0.9, stars: 0, glow: 0.2, fog: 0.0045, wave: 1 },
  'shore-up': { top: 0x3fa9d0, mid: 0xf6e8c2, sun: 0xc8bca0, amb: 0x9f9e9a, at: [0.4, 0.4, -1], disc: 1, stars: 0, glow: 0.15, fog: 0.0045, wave: 1 },
  galeglass: { top: 0x060d16, mid: 0x0e2233, sun: 0x5d7f98, amb: 0x5a7288, at: [0, -0.3, -1], disc: 0, stars: 0.3, glow: 1, fog: 0.0105, wave: 1.7 },
  'delft-slide': { top: 0x7cb9e6, mid: 0xf3e9d6, sun: 0xb09c7c, amb: 0x8e93a2, at: [-0.4, 0.45, 1], disc: 0, stars: 0, glow: 0.25, fog: 0.0055, wave: 0.8 },
  slipmile: { top: 0x1a1838, mid: 0xb0705c, sun: 0xd0a888, amb: 0x7a80a2, at: [0.35, 0.3, 1], disc: 0, stars: 0.3, glow: 1, fog: 0.0058, wave: 0.6 },
  mist: { top: 0xc3cbd2, mid: 0xdde0de, sun: 0x9aa3a6, amb: 0xb4bcc0, at: [0, -0.3, -1], disc: 0, stars: 0, glow: 0.8, fog: 0.021, wave: 0.4 },
  studio: { top: 0x63b7e6, mid: 0xdff1f0, sun: 0xfff0cc, amb: 0xa9b6c6, at: [0.5, 0.42, -1], disc: 1, stars: 0, glow: 0, fog: 0.0045, wave: 1 },
};
interface Shot {
  world: string;
  spot: readonly [number, number, number];
  pos: V3;
  look: V3;
  /** Verschuiving van het beeld (deel van het scherm): staand en liggend. */
  tall: [number, number];
  wide: [number, number];
  /** Zichtbare breedte in graden bij staand beeld. */
  span: number;
  pol: V3;
}
/** Op deze plekken fluit er af en toe een vogel, als het geluid aanstaat. */
const BIRDS = new Set(['polder-guard', 'bellfall', 'tulip-tide', 'smashstead', 'shore-up', 'delft-slide', 'studio']);
const SHOTS: Shot[] = [
  { world: 'night', spot: SPOT.mill, pos: [6, 9, 48], look: [0, 13, 0], tall: [0, -0.42], wide: [0.46, -0.2], span: 36, pol: [0, 16, 11] },
  { world: 'rocketbike', spot: SPOT.canal, pos: [4, 9, 37], look: [0, 6.5, 0], tall: [0, 0.36], wide: [0.3, 0.04], span: 40, pol: [16, 0.4, 11] },
  { world: 'snackbar-tycoon', spot: SPOT.street, pos: [-3, 8.5, 30], look: [-0.5, 7, -4], tall: [0, 0.36], wide: [-0.34, 0], span: 50, pol: [7.5, 4.6, -4] },
  { world: 'polder-guard', spot: SPOT.dike, pos: [3, 17, 38], look: [0, 3.4, 0], tall: [0, 0.4], wide: [0.3, 0.08], span: 40, pol: [-7, 5, -2] },
  { world: 'breaklight', spot: SPOT.gate, pos: [-3, 17, 46], look: [0, 7.5, 0], tall: [0, 0.38], wide: [-0.34, 0], span: 44, pol: [-6.5, 0.3, 14] },
  { world: 'fathomglow', spot: SPOT.sea, pos: [4, 13, 48], look: [0, 9.5, 0], tall: [0, 0.4], wide: [0.32, 0.02], span: 46, pol: [-11, 0.4, 13] },
  { world: 'bellfall', spot: SPOT.belfry, pos: [-5, 20, 74], look: [0, 22.5, 0], tall: [0, 0.5], wide: [-0.3, 0], span: 60, pol: [10, 0.4, 13] },
  { world: 'tulip-tide', spot: SPOT.bulbs, pos: [3, 47, 52], look: [0, 0, 7], tall: [0, 0.62], wide: [0.37, 0.06], span: 56, pol: [12, 0.6, 31] },
  { world: 'smashstead', spot: SPOT.yard, pos: [-4, 48, 45], look: [1, 6, 1], tall: [0, 0.5], wide: [-0.46, 0.02], span: 50, pol: [-6, 0.4, 9] },
  { world: 'shore-up', spot: SPOT.beach, pos: [2, 50, 50], look: [0, 0, 5], tall: [0, 0.56], wide: [0.36, 0.05], span: 54, pol: [14, 0.6, 28] },
  { world: 'galeglass', spot: SPOT.light, pos: [2, 54, 48], look: [0, 1, 2], tall: [0, 0.5], wide: [-0.34, 0.04], span: 56, pol: [3, 1.2, 33] },
  { world: 'delft-slide', spot: SPOT.house, pos: [2, 56, 47], look: [0, 1, 2], tall: [0, 0.5], wide: [0.36, 0.05], span: 50, pol: [-19, 0.4, 27] },
  { world: 'slipmile', spot: SPOT.city, pos: [-2, 69, 69], look: [0, 1, 0], tall: [0, 0.5], wide: [-0.34, 0.03], span: 51, pol: [0, 0.6, 36] },
  { world: 'mist', spot: SPOT.mist, pos: [0, 10, 44], look: [0, 10, -10], tall: [0, -0.36], wide: [0.12, -0.36], span: 50, pol: [6, 0.6, 8] },
  { world: 'studio', spot: SPOT.mill, pos: [-16, 11, 47], look: [0, 11, 0], tall: [0, -0.46], wide: [0.44, -0.12], span: 42, pol: [-2, 0.5, 14] },
];
const add = (a: readonly number[], b: readonly number[]): Vector3 => new Vector3((a[0] ?? 0) + (b[0] ?? 0), (a[1] ?? 0) + (b[1] ?? 0), (a[2] ?? 0) + (b[2] ?? 0));
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (x: number): number => x * x * (3 - 2 * x);

const SKY = {
  uSunAt: { value: new Vector3() },
  uDisc: { value: 0 },
  uStars: { value: 0 },
  uInv: { value: new Vector3() },
  uShift: { value: new Vector2() },
  uRot: { value: new PerspectiveCamera().matrixWorld },
};
const skyMaterial = new ShaderMaterial({
  uniforms: { ...SKY, uTop: U.uTop, uMid: U.uMid, uTime: U.uTime },
  depthTest: false,
  depthWrite: false,
  vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`,
  fragmentShader: `
    varying vec2 vP; uniform vec3 uTop, uMid, uSunAt, uInv; uniform vec2 uShift; uniform float uDisc, uStars, uTime; uniform mat4 uRot;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec3 d = normalize(mat3(uRot) * vec3((vP + uShift) * uInv.xy, -1.));
      float y = floor(clamp(d.y, 0., .62) * 60.) / 60.;
      vec3 c = mix(uMid, uTop, smoothstep(.02, .52, y));
      vec3 s = normalize(uSunAt); vec3 r = normalize(cross(s, vec3(0.,1.,0.))); vec3 u = cross(r, s);
      vec2 q = vec2(dot(d, r), dot(d, u)) / max(dot(d, s), .001);
      vec2 g = floor(q / .02) + .5; float l = length(g) * .02;
      if (dot(d, s) > 0. && uDisc > 0.) {
        c = mix(c, vec3(1., .86, .6), .28 * step(l, .19 * uDisc));
        c = mix(c, vec3(1., .9, .68), .95 * step(l, .115 * uDisc));
      }
      vec2 a = vec2(atan(d.x, -d.z), d.y) * 90.; vec2 cell = floor(a); float n = h(cell);
      if (n > .988 && d.y > .05) { vec2 f = abs(fract(a) - .5);
        c += uStars * step(max(f.x, f.y), .16 + .1 * fract(n * 991.)) * (.55 + .45 * sin(uTime * 1.5 + n * 900.)) * vec3(.9,.92,1.); }
      gl_FragColor = vec4(c, 1.);
    }`,
});

export async function startPolder(canvas: HTMLCanvasElement, opts: { calm: boolean; force: boolean; freeze: boolean }): Promise<boolean> {
  const { calm } = opts;
  let renderer: WebGLRenderer;
  try {
    // Zonder echte grafische kaart is een stilstaand beeld mooier dan een haperende vlucht.
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opts.force });
  } catch {
    return false;
  }
  // Sommige browsers melden een rekenende processor niet als "traag". Vraag het de grafische kaart.
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (!opts.force && /swiftshader|llvmpipe|software|basic render/i.test(chip)) {
    renderer.dispose();
    renderer.forceContextLoss();
    return false;
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  const breathe = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
  const world = await buildWorld(breathe);
  const scene = new Scene();
  scene.add(world.root);
  const sky = new Mesh(new PlaneGeometry(2, 2), skyMaterial);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);
  const cam = new PerspectiveCamera(40, 1, 0.5, 520);
  const pol = cube(1.3);
  scene.add(pol);
  const sparks = new Sparks(200);
  scene.add(sparks.pool.mesh);

  // ---------------------------------------------------------------- camerabaan
  // Tussen twee plekken klimt de camera, zodat je het land onder je ziet liggen.
  const points: Vector3[] = [];
  const looks: Vector3[] = [];
  SHOTS.forEach((s, i) => {
    const p = add(s.spot, s.pos);
    const l = add(s.spot, s.look);
    points.push(p);
    looks.push(l);
    const n = SHOTS[i + 1];
    if (!n) return;
    const q = add(n.spot, n.pos);
    points.push(p.clone().lerp(q, 0.5).setY(30));
    looks.push(l.clone().lerp(add(n.spot, n.look), 0.6).setY(4));
  });
  const path = new CatmullRomCurve3(points, false, 'centripetal');
  const gaze = new CatmullRomCurve3(looks, false, 'centripetal');

  // ---------------------------------------------------------------- scroll
  const sections = SHOTS.map((s) => document.querySelector<HTMLElement>(`[data-world="${s.world}"]`));
  let tops: number[] = [];
  let heights: number[] = [];
  const measure = (): void => {
    const y = scrollY;
    tops = sections.map((s) => (s ? s.getBoundingClientRect().top + y : 0));
    heights = sections.map((s) => s?.offsetHeight ?? 1);
  };
  /** Plek op de reis: 0 = opening, 1 = Rocketbike, enzovoort. */
  let pinned: number | null = null;
  const place = (): number => {
    if (pinned !== null) return pinned;
    const vh = innerHeight;
    let t = 0;
    for (let i = 1; i < tops.length; i++) {
      // De vlucht loopt terwijl de grens tussen twee secties door het beeld schuift.
      const k = clamp((scrollY + vh * 1.05 - (tops[i] ?? 0)) / (vh * 1.0));
      t += smooth(k);
    }
    return t;
  };

  // ---------------------------------------------------------------- maat
  let dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2);
  let w = 0;
  let h = 0;
  const resize = (): void => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    measure();
  };

  // ---------------------------------------------------------------- wind
  let gust = 0;
  let charge = 0;
  let day = 0;
  let dir = 1;
  let last: [number, number, number] | null = null;
  const blow = (x: number, y: number, now: number): void => {
    if (last && now - last[2] < 120) {
      const dx = x - last[0];
      gust = Math.min(1.4, gust + Math.hypot(dx, y - last[1]) / 1400);
      if (Math.abs(dx) > 2) dir = Math.sign(dx);
    }
    last = [x, y, now];
  };
  addEventListener('pointermove', (e) => blow(e.clientX, e.clientY, e.timeStamp), { passive: true });
  addEventListener('touchmove', (e) => {
    const p = e.touches[0];
    if (p) blow(p.clientX, p.clientY, e.timeStamp);
  }, { passive: true });

  // ---------------------------------------------------------------- speelgoed
  let held = false;
  const bike = { x: -30, y: 1.1, vy: 0, wait: 0 };
  const FRY = add(SPOT.street, [1, 5.8, -4]);
  let hop = 0;
  const fry = (): void => {
    hop = 1;
    sound.tone(900, 240, 0.25, 0.12, 'sawtooth');
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 2 + Math.random() * 5;
      sparks.emit(FRY, [Math.cos(a) * s, 9 + Math.random() * 8, 3 + Math.random() * 6], { c: Math.random() < 0.5 ? 0xffd45a : 0xf7bd3c, glow: 0.8, g: 22, life: 1.8 + Math.random(), s: [0.32, 1.3, 0.32], floor: 0.2, shrink: false });
    }
  };
  interface Tower { root: Group; sails: Group; born: number; cool: number }
  const towers: Tower[] = [];
  const build = (x: number, z: number): void => {
    // Meer dan vijf: de oudste verhuist. Nooit `dispose()`: alle blokjes delen één vorm op de grafische kaart.
    const t = towers.length >= 5 ? (towers.shift() as Tower) : world.tower();
    t.root.position.copy(add(SPOT.dike, [clamp(x, -24, 24), -0.5, clamp(z, 8, 17)]));
    t.root.scale.setScalar(0.01);
    scene.add(t.root);
    towers.push({ root: t.root, sails: t.sails, born: time, cool: 0.7 });
    sound.tone(140, 420, 0.22, 0.25);
    for (let i = 0; i < 14; i++) sparks.emit(t.root.position, [(Math.random() - 0.5) * 9, 3 + Math.random() * 4, (Math.random() - 0.5) * 9], { c: 0xe9d8a6, g: 12, life: 0.7, s: [0.6, 0.6, 0.6] });
  };
  interface Slime { g: Group; x: number; hit: number; off: number }
  const slimes: Slime[] = Array.from({ length: 5 }, (_, i) => {
    const g = world.slime();
    scene.add(g);
    return { g, x: 6 + i * 9, hit: 0, off: i * 1.3 };
  });
  interface Ball { from: Vector3; to: Slime; k: number; m: Mesh }
  const balls: Ball[] = [];
  const spareBalls: Mesh[] = [];
  const ray = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const tapDike = (cx: number, cy: number): void => {
    ray.setFromCamera(new Vector2((cx / w) * 2 - 1, 1 - (cy / h) * 2), cam);
    const p = ray.ray.intersectPlane(ground, new Vector3());
    if (p) build(p.x - SPOT.dike[0], p.z - SPOT.dike[2]);
  };
  let spare = 0;
  // Breaklight: monsters lopen op de held af, de zwaarden draaien vanzelf.
  interface Foe { g: Group; a: number; d: number; v: number; out: number }
  const foes: Foe[] = Array.from({ length: 16 }, (_, i) => {
    const g = world.monster([0, 1, 0, 3, 2][i % 5] ?? 0);
    scene.add(g);
    return { g, a: i * 2.4, d: 9 + ((i * 5) % 17), v: 1.8 + (i % 4) * 0.4, out: 0 };
  });
  const HERO = add(SPOT.gate, [0, 0, 4]);
  let slain = 0;
  let zap = 0;
  const slay = (f: Foe): void => {
    f.out = 0.9 + Math.random();
    slain++;
    for (let c = 0; c < 8; c++) sparks.emit([f.g.position.x, 1.4, f.g.position.z], [(Math.random() - 0.5) * 13, 3 + Math.random() * 8, (Math.random() - 0.5) * 13], { c: c % 3 ? 0xb6ff2e : 0x4fd8ff, glow: 1, g: 20, life: 0.7, s: [0.55, 0.55, 0.55], floor: 0 });
  };
  /** Donderslag: bliksem raakt acht monsters, net als in het spel. `near` = waar je tikt. */
  const thunder = (near: Vector3): void => {
    const hit = foes.filter((f) => f.out <= 0).sort((a, b) => a.g.position.distanceTo(near) - b.g.position.distanceTo(near)).slice(0, 8);
    zap = 1;
    sound.tone(1400, 60, 0.35, 0.3, 'sawtooth');
    let from = new Vector3(HERO.x + 1.9, 4.6, HERO.z + 0.5);
    for (const f of hit) {
      const to = f.g.position.clone().setY(1.6);
      for (let n = 0; n < 9; n++) {
        const p = from.clone().lerp(to, n / 8);
        const j = n % 8 ? 1.1 : 0;
        sparks.emit([p.x + (Math.random() - 0.5) * j, p.y + (Math.random() - 0.5) * j + Math.sin((n / 8) * Math.PI) * 1.2, p.z + (Math.random() - 0.5) * j], [0, 0, 0], { c: 0xc9f4ff, glow: 1, life: 0.4, s: [0.5, 0.5, 0.5], shrink: true });
      }
      from = to;
      slay(f);
    }
  };
  // Fathomglow: de onderzeeër trekt rondjes, met een slinger van wezens achter zich aan.
  interface Swimmer { g: Group; /** 0 = los, 1 = in de slinger. */ k: number; on: boolean; out: number }
  const swimmers: Swimmer[] = Array.from({ length: 12 }, (_, i) => {
    const g = world.swimmer(i % 5);
    scene.add(g);
    return { g, k: i < 6 ? 1 : 0, on: i < 6, out: 0 };
  });
  /** Volgorde in de slinger. */
  const chain: Swimmer[] = swimmers.slice(0, 6);
  const DOME = add(SPOT.sea, [0, 0, 0]);
  const BELL = add(SPOT.sea, [0, 19, 1]);
  let turn = 6;
  let alone = 0;
  let rescued = 0;
  let ring = 0;
  /** De baan om de koepel heen: `u` = hoek. */
  const swim = (u: number, out: Vector3): Vector3 => out.set(DOME.x + Math.sin(u) * 14, 8.5 + Math.sin(u * 2 + 0.6) * 4.2, DOME.z + 5 + Math.cos(u) * 11);
  const glitter = (at: Vector3, n: number, c: number): void => {
    for (let i = 0; i < n; i++) sparks.emit(at, [(Math.random() - 0.5) * 9, (Math.random() - 0.3) * 9, (Math.random() - 0.5) * 9], { c: i % 3 ? c : 0xffffff, glow: 1, life: 0.7, s: [0.4, 0.4, 0.4] });
  };
  /** Lok de losse wezens die het dichtst bij `near` zwemmen. Is iedereen mee, dan gaat de slinger naar huis. */
  const lure = (near: Vector3, n: number): void => {
    const loose = swimmers.filter((s) => !s.on && s.out <= 0).sort((a, b) => a.g.position.distanceTo(near) - b.g.position.distanceTo(near)).slice(0, n);
    loose.forEach((s, i) => {
      s.on = true;
      chain.push(s);
      glitter(s.g.position, 8, 0x5dffd2);
      setTimeout(() => sound.tone(330 * Math.pow(2, (chain.length + i) / 7), 330 * Math.pow(2, (chain.length + i) / 7), 0.4, 0.16, 'sine'), i * 110);
    });
    if (loose.length || chain.length < 9) return;
    // De duikklok brengt ze thuis; twee blijven er bij je.
    ring = 1;
    sound.tone(523, 1046, 0.6, 0.25, 'sine');
    glitter(BELL, 30, 0xffe9a8);
    for (const s of chain.splice(2)) {
      rescued++;
      glitter(s.g.position, 4, 0xffe9a8);
      s.on = false;
      s.k = 0;
      s.out = 0.8 + Math.random() * 1.6;
    }
  };
  // Bellfall: knikkers vallen door de klokkentoren; elke klok die ze raken is een noot.
  interface Marble { m: Mesh; x: number; y: number; vx: number; vy: number; on: boolean; age: number }
  const TOWER = add(SPOT.belfry, [0, 0, 0]);
  const marbles: Marble[] = Array.from({ length: 6 }, () => {
    const m = world.marble();
    m.visible = false;
    scene.add(m);
    return { m, x: 0, y: 0, vx: 0, vy: 0, on: false, age: 0 };
  });
  const swing = world.belfry.bells.map(() => 0);
  const front = new Plane(new Vector3(0, 0, 1), -TOWER.z);
  /** do, re, mi, sol, la: wat je ook raakt, het klinkt als een liedje. */
  const SCALE = [0, 2, 4, 7, 9];
  let dropped = 0;
  let notes = 0;
  let quiet = 2;
  let aim = 0;
  /** Laat een knikker los; `x` is waar je richt, in maten van de toren. */
  const drop = (x: number): void => {
    const b = marbles[dropped % marbles.length] as Marble;
    aim = clamp(x, -7.5, 7.5);
    Object.assign(b, { x: aim * 0.2, y: 31, vx: aim * 0.85 + (Math.random() - 0.5) * 0.6, vy: -3, on: true, age: 0 });
    b.m.visible = true;
    dropped++;
    quiet = 0;
    sound.tone(300, 180, 0.12, 0.1, 'square');
  };
  const nextAim = (): number => [-4.5, 3, -1.5, 6, -6.5, 1][dropped % 6] ?? 0;
  // Tulip Tide: bootjes varen om het veld. Waar ze langskomen, gaan de tulpen van hun kleur open.
  const N = FIELD.n;
  const LAP = FIELD.ring * 8;
  const HUE: Record<string, number> = { Y: 0xf7c331, R: 0xd62839, P: 0x7b4bb3, W: 0xfffdf5, O: 0xf5822a, B: 0x3f7fd1, K: 0xff8fb8, G: 0x3fa64e };
  /** De tekeningen, van achter naar voren. G = blad: dat staat er al. */
  const PICS = [
    'PPPPPPPPPPPP/PYYRYRRYRYYP/PYYRRRRRRYYP/PYYRRRRRRYYP/PYYRRRRRRYYP/PYYYRRRRYYYP/PYYYYGGYYYYP/PYGYYGGYYGYP/PYGGYGGYGGYP/PYYGGGGGGYYP/PYYYYGGYYYYP/PPPPPPPPPPPP',
    'WWWWWWWWWWWW/WWKKWWWWKKWW/WKRRKWWKRRKW/WKRRRKKRRRKW/WKRRRRRRRRKW/WKRRRRRRRRKW/WWKRRRRRRKWW/WWWKRRRRKWWW/WWWWKRRKWWWW/WWWWWKKWWWWW/WWWWWWWWWWWW/WWWWWWWWWWWW',
    'YYYYYYYYYYYY/YYYYYWYYYYYY/YYYYWWYOYYYY/YYYWWWYOOYYY/YYWWWWYOOOYY/YWWWWWYOOOOY/YYYYYYYYYYYY/YPPPPPPPPPPY/YYPPPPPPPPYY/BBBBBBBBBBBB/BBBBBBBBBBBB/BBBBBBBBBBBB',
  ].map((p) => p.split('/'));
  const BED = add(SPOT.bulbs, [0, 0, FIELD.z]);
  const heads = new Pool(N * N);
  scene.add(heads.mesh);
  interface Tulip { c: string; k: number; on: boolean; s: number; x: number; z: number }
  const tulips: Tulip[] = Array.from({ length: N * N }, (_, n) => {
    const x = ((n % N) - (N - 1) / 2) * FIELD.pitch;
    const z = (Math.floor(n / N) - (N - 1) / 2) * FIELD.pitch;
    // Het punt op de route waar een bootje het dichtst langs deze tulp komt.
    const R = FIELD.ring;
    const s = Math.abs(z) >= Math.abs(x) ? (z > 0 ? (x <= 0 ? -x : LAP - x) : 3 * R + x + R) : x < 0 ? R + R - z : 5 * R + z + R;
    return { c: 'Y', k: 0, on: false, s, x, z };
  });
  /** Plek op de vaarroute, met de klok mee vanaf het midden van de voorkant. Geeft de koers terug. */
  const sail = (dist: number, out: Vector3): number => {
    const R = FIELD.ring;
    let d = ((dist % LAP) + LAP) % LAP;
    if (d < R) { out.set(BED.x - d, -1.1, BED.z + R); return Math.PI; }
    d -= R;
    if (d < 2 * R) { out.set(BED.x - R, -1.1, BED.z + R - d); return Math.PI / 2; }
    d -= 2 * R;
    if (d < 2 * R) { out.set(BED.x - R + d, -1.1, BED.z - R); return 0; }
    d -= 2 * R;
    if (d < 2 * R) { out.set(BED.x + R, -1.1, BED.z - R + d); return -Math.PI / 2; }
    out.set(BED.x + R - (d - 2 * R), -1.1, BED.z + R);
    return -Math.PI;
  };
  /** 0 = weg, 1 = wacht op de steiger, 2 = springt in de sloot, 3 = vaart. */
  interface Boat { g: Group; c: string; state: number; s: number; t: number; slot: number; turn: number }
  const boats: Boat[] = Object.keys(HUE).filter((c) => c !== 'G').map((c) => {
    const g = world.boat(HUE[c] ?? 0);
    g.visible = false;
    scene.add(g);
    return { g, c, state: 0, s: 0, t: 0, slot: 0, turn: Math.PI };
  });
  const berth = (slot: number, out: Vector3): Vector3 => out.set(BED.x + (slot - 2) * 4.4, 0.6, BED.z - FIELD.z + 24);
  let pic = 0;
  let fields = 0;
  let idle = 0;
  let party = 0;
  let plucked = 0;
  /** Zet een nieuw veld klaar. `head`: het eerste bootje is al een eind onderweg. */
  const deal = (head = 0): void => {
    const rows = PICS[pic % PICS.length] ?? [];
    const count: Record<string, number> = {};
    tulips.forEach((u, n) => {
      u.c = rows[Math.floor(n / N)]?.[n % N] ?? 'Y';
      u.on = u.c === 'G';
      if (!u.on) count[u.c] = (count[u.c] ?? 0) + 1;
      heads.paint(n, u.on ? (HUE['G'] ?? 0) : 0x8ed26a, 0);
    });
    const order = Object.keys(count).sort((a, b) => (count[b] ?? 0) - (count[a] ?? 0));
    for (const b of boats) {
      b.slot = order.indexOf(b.c);
      b.state = b.slot < 0 ? 0 : 1;
      b.g.visible = b.state > 0;
      b.g.scale.setScalar(1);
      b.g.rotation.set(0, Math.PI, 0);
      berth(b.slot, b.g.position);
    }
    const first = boats.find((b) => b.slot === 0);
    if (head && first) {
      Object.assign(first, { state: 3, s: head * LAP });
      tulips.forEach((u, n) => {
        if (u.c !== first.c || u.s > head * LAP) return;
        u.on = true;
        u.k = 1;
        heads.paint(n, HUE[u.c] ?? 0xffffff, 0.3);
      });
    }
    idle = 0;
  };
  const launch = (): boolean => {
    const b = boats.filter((x) => x.state === 1).sort((x, y) => x.slot - y.slot)[0];
    if (!b) return false;
    b.state = 2;
    b.t = 0;
    idle = 0;
    sound.tone(330, 520, 0.18, 0.16);
    return true;
  };
  deal(0.34);

  const act: Record<string, (down: boolean, e?: PointerEvent) => void> = {
    night: (down) => {
      if (down) gust = Math.min(1.4, gust + 0.75);
    },
    rocketbike: (down) => {
      held = down;
    },
    'snackbar-tycoon': (down) => {
      if (down) fry();
    },
    'polder-guard': (down, e) => {
      if (!down) return;
      if (e) tapDike(e.clientX, e.clientY);
      else build([-8, 6, -17, 15, 0][spare++ % 5] ?? 0, 9 + (spare % 3) * 2);
    },
  };
  act['breaklight'] = (down, e) => {
    if (!down) return;
    if (!e) { thunder(HERO); return; }
    ray.setFromCamera(new Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), cam);
    thunder(ray.ray.intersectPlane(ground, new Vector3()) ?? HERO);
  };
  act['fathomglow'] = (down, e) => {
    if (!down) return;
    if (!e) { lure(world.sub.position, 3); return; }
    ray.setFromCamera(new Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), cam);
    lure(ray.ray.at(46, new Vector3()), 3);
  };
  act['bellfall'] = (down, e) => {
    if (!down) return;
    if (!e) { drop(nextAim()); return; }
    ray.setFromCamera(new Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), cam);
    const at = ray.ray.intersectPlane(front, new Vector3());
    drop(at ? at.x - TOWER.x : nextAim());
  };
  act['tulip-tide'] = (down) => {
    if (!down) return;
    // Is het veld af, dan komt het volgende meteen.
    if (!launch() && party > 0) party = Math.min(party, 0.4);
  };
  // De plekken die zichzelf bouwen en bewegen; het getal is hun plaats in de reis.
  const kit = { root: world.root, scene, sparks };
  const plekken: { world: string; n: number; plek: Plek }[] = [];
  for (const [name, build, spot] of [['smashstead', bouwplaats, SPOT.yard], ['shore-up', strand, SPOT.beach], ['galeglass', vuurtoren, SPOT.light], ['delft-slide', grachtenpand, SPOT.house], ['slipmile', wereldstad, SPOT.city]] as const) {
    const plek = build(kit, spot);
    plek.step(0, 0);
    plekken.push({ world: name, n: SHOTS.findIndex((s) => s.world === name), plek });
    act[name] = (down, e) => {
      if (!down) return;
      if (!e) { plek.act(); return; }
      ray.setFromCamera(new Vector2((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2), cam);
      plek.act(ray.ray.intersectPlane(ground, new Vector3()) ?? undefined);
    };
    await breathe();
  }
  const MIST = SHOTS.findIndex((s) => s.world === 'mist');

  for (const [name, fn] of Object.entries(act)) {
    const s = document.querySelector<HTMLElement>(`[data-world="${name}"]`);
    if (!s) continue;
    let start: [number, number] | null = null;
    const free = (e: Event): boolean => !(e.target as Element).closest('.panel, a, button');
    s.addEventListener('pointerdown', (e) => {
      if (!free(e) || e.button) return;
      start = [e.clientX, e.clientY];
      if (name === 'rocketbike') fn(true, e);
    });
    // Een veeg is scrollen, geen tik.
    s.addEventListener('pointerup', (e) => {
      if (name === 'rocketbike') fn(false);
      else if (name !== 'night' && start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 12) fn(true, e);
      start = null;
    });
    for (const ev of ['pointercancel', 'pointerleave']) s.addEventListener(ev, () => { start = null; if (name === 'rocketbike') fn(false); });
    s.addEventListener('contextmenu', (e) => { if (free(e)) e.preventDefault(); });
    const b = s.querySelector<HTMLButtonElement>('.toy');
    if (!b) continue;
    if (name === 'rocketbike') {
      b.addEventListener('pointerdown', () => fn(true));
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'blur', 'keyup']) b.addEventListener(ev, () => fn(false));
      b.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') { fn(true); if (e.key === ' ') e.preventDefault(); }
      });
      // Schermlezers sturen alleen een klik: dan even gas.
      b.addEventListener('click', (e) => { if (e.detail === 0) { fn(true); setTimeout(() => fn(false), 900); } });
    } else b.addEventListener('click', () => fn(true));
  }

  // ---------------------------------------------------------------- weer
  const rain = new Pool(150);
  const drops = Array.from({ length: rain.n }, () => [Math.random() * 60 - 30, Math.random() * 30, Math.random() * 44 - 14]);
  for (let i = 0; i < rain.n; i++) rain.paint(i, 0xcfe6e4, 0.3);
  scene.add(rain.mesh);
  const streaks = new Pool(16);
  const lines = Array.from({ length: streaks.n }, () => [Math.random() * 90 - 45, 3 + Math.random() * 26, Math.random() * 30 - 5, 0.6 + Math.random()]);
  for (let i = 0; i < streaks.n; i++) streaks.paint(i, 0xf4f1ea, 0.8);
  scene.add(streaks.mesh);

  // ---------------------------------------------------------------- licht
  const c1 = new Color();
  const c2 = new Color();
  const blend = (out: Color, a: number, b: number, k: number): void => {
    out.copy(c1.setHex(a, LinearSRGBColorSpace)).lerp(c2.setHex(b, LinearSRGBColorSpace), k);
  };
  const night = LOOK['night'] as Look;
  const dawn = LOOK['dawn'] as Look;
  const first: Look = { ...night };
  const mixLook = (a: Look, b: Look, k: number): Look => {
    const hex = (x: number, y: number): number => c1.setHex(x, LinearSRGBColorSpace).lerp(c2.setHex(y, LinearSRGBColorSpace), k).getHex(LinearSRGBColorSpace);
    return {
      top: hex(a.top, b.top), mid: hex(a.mid, b.mid), sun: hex(a.sun, b.sun), amb: hex(a.amb, b.amb),
      at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k), mix(a.at[2], b.at[2], k)],
      disc: mix(a.disc, b.disc, k), stars: mix(a.stars, b.stars, k), glow: mix(a.glow, b.glow, k), fog: mix(a.fog, b.fog, k), wave: mix(a.wave, b.wave, k),
    };
  };

  // ---------------------------------------------------------------- één beeld
  let time = 0;
  let born = 0;
  let spin = 0;
  let t = place();
  let shown = -1;
  const p = new Vector3();
  const q = new Vector3();
  const tmp = new Vector3();
  const at = (i: number): Shot => SHOTS[clamp(i, 0, SHOTS.length - 1)] as Shot;

  const frame = (dt: number): void => {
    const slow = calm ? 0.35 : 1;
    time += dt * slow;
    born += dt;
    gust *= Math.exp(-dt * 0.9);
    const want = place();
    if (calm) {
      const n = Math.round(want);
      if (shown !== n) {
        if (shown === -1) t = n;
        else if (!canvas.classList.contains('swap')) {
          canvas.classList.add('swap');
          setTimeout(() => { t = Math.round(place()); shown = t; canvas.classList.remove('swap'); }, 260);
        }
        if (shown === -1) shown = n;
      }
    } else t += (want - t) * (1 - Math.exp(-dt * 7));

    // De zon komt op door jouw wind, of vanzelf als je verder scrolt.
    const scrolled = clamp((scrollY / Math.max(1, (heights[0] ?? 1) - innerHeight * 0.4)) * 1.15);
    charge = clamp(charge + Math.max(0, gust - 0.12) * dt * 0.42);
    const goal = Math.max(charge, scrolled);
    day += (goal - day) * (1 - Math.exp(-dt * 2.2));
    const i = Math.min(SHOTS.length - 2, Math.floor(t));
    const k = clamp(t - i);
    const A = at(i);
    const B = at(i + 1);
    Object.assign(first, mixLook(night, dawn, smooth(day)));
    const la = A.world === 'night' ? first : (LOOK[A.world] as Look);
    const lb = LOOK[B.world] as Look;
    const L = mixLook(la, lb, k);
    blend(U.uTop.value, L.top, L.top, 0);
    blend(U.uMid.value, L.mid, L.mid, 0);
    blend(U.uSunCol.value, L.sun, L.sun, 0);
    blend(U.uAmb.value, L.amb, L.amb, 0);
    U.uGlow.value = L.glow;
    // In de mist blaast de wind het zicht een stukje open.
    const inMist = clamp(1 - Math.abs(t - MIST));
    U.uFog.value = L.fog * (1 - inMist * clamp(gust) * 0.42);
    U.uWave.value = L.wave;
    U.uWind.value += (Math.min(1, gust) * dir - U.uWind.value) * (1 - Math.exp(-dt * 4));
    U.uTime.value = time;
    SKY.uSunAt.value.set(...L.at);
    SKY.uDisc.value = L.disc;
    SKY.uStars.value = L.stars;

    // Camera.
    const u = clamp((t * 2) / (points.length - 1));
    path.getPoint(u, p);
    gaze.getPoint(u, q);
    const intro = calm ? 1 : 1 - Math.pow(1 - clamp((born - 0.9) / 1.9), 3);
    if (t < 1 && intro < 1) {
      tmp.set(0, 16, 26);
      p.lerp(tmp, (1 - intro) * (1 - t));
      tmp.set(0, 16, 6);
      q.lerp(tmp, (1 - intro) * (1 - t));
    }
    if (!calm) {
      p.x += Math.sin(time * 0.23) * 0.5;
      p.y += Math.sin(time * 0.31) * 0.3;
    }
    const tall = clamp((1.15 - w / h) / 0.4);
    const span = mix(A.span, B.span, k);
    const aspect = w / h;
    // Smal scherm: liever een stap achteruit dan een groothoek die alles vervormt.
    const need = Math.tan((span * Math.PI) / 360) / aspect;
    const wide = Math.min(need, 0.72);
    cam.fov = mix(40, Math.max(40, (2 * Math.atan(wide) * 180) / Math.PI), tall);
    cam.aspect = aspect;
    const back = mix(1, need / wide, tall);
    p.sub(q).multiplyScalar(back).add(q);
    U.uFog.value /= Math.pow(back, 1.35);
    cam.position.copy(p);
    cam.lookAt(q);
    cam.updateProjectionMatrix();
    const sx = mix(mix(A.wide[0], B.wide[0], k), mix(A.tall[0], B.tall[0], k), tall);
    const sy = mix(mix(A.wide[1], B.wide[1], k), mix(A.tall[1], B.tall[1], k), tall);
    // Beeld opschuiven, zodat het onderwerp naast of boven de tekst staat.
    cam.projectionMatrix.elements[8] = -sx;
    cam.projectionMatrix.elements[9] = -sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    const e = cam.projectionMatrix.elements;
    SKY.uInv.value.set(1 / (e[0] ?? 1), 1 / (e[5] ?? 1), 0);
    SKY.uShift.value.set(-sx, -sy);
    SKY.uRot.value = cam.matrixWorld;

    // Molen: eerst Pol, dan vier pixels, dan de wieken.
    const m = world.mill;
    const pop = (from: number, dur: number): number => {
      const x = clamp((born - from) / dur);
      return calm ? 1 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 5);
    };
    m.pol.scale.setScalar(Math.max(0.001, pop(0.05, 0.4)));
    m.pixels.forEach((x, n) => x.scale.setScalar(Math.max(0.001, pop(0.35 + n * 0.09, 0.4))));
    m.blades.forEach((x, n) => { x.scale.set(1, Math.max(0.001, pop(1.05 + n * 0.08, 0.9)), 1); });
    spin += dt * slow * (0.22 + Math.abs(U.uWind.value) * 5.5) * (born > 1.6 || calm ? 1 : 0);
    m.sails.rotation.z = -spin;
    m.pol.rotation.z = Math.sin(time * 0.8) * 0.05;

    for (const c of world.clouds) {
      c.position.x += dt * slow * (1.2 + Math.abs(U.uWind.value) * 14);
      if (c.position.x > 330) c.position.x = -170;
      // Hangt de camera op wolkenhoogte, dan lost een wolk die ervoor zou drijven op.
      const free = clamp((Math.hypot(c.position.x - cam.position.x, c.position.z - cam.position.z) - 45) / 30);
      c.scale.setScalar(Math.max(0.001, mix(1, free, clamp((cam.position.y - 24) / 12))));
    }

    // Pol reist mee, met een boogje van plek naar plek.
    tmp.copy(add(A.spot, A.pol)).lerp(add(B.spot, B.pol), smooth(k));
    pol.position.copy(tmp);
    if (k > 0.02 && k < 0.98) {
      tmp.copy(q).sub(p).normalize().multiplyScalar(17).add(p);
      const f = Math.sin(k * Math.PI);
      pol.position.lerp(tmp, smooth(f));
      pol.rotation.set(0, 0, -k * Math.PI * 2);
    } else pol.rotation.set(0, Math.sin(time) * 0.3, 0);
    pol.position.y += Math.abs(Math.sin(time * 2.4)) * 0.35 * slow;
    pol.visible = t > 0.03;

    if (Math.abs(t - 1) < 0.95) rocket(dt);
    else held = false;
    if (Math.abs(t - 2) < 0.95) kitchen(dt);
    if (Math.abs(t - 3) < 0.95) storm(dt);
    if (Math.abs(t - 4) < 0.95) ruin(dt * slow);
    if (Math.abs(t - 5) < 0.95) deep(dt * slow);
    if (Math.abs(t - 6) < 0.95) chime(dt * slow);
    if (Math.abs(t - 7) < 0.95) bloom(dt * slow);
    heads.mesh.visible = Math.abs(t - 7) < 1.6;
    for (const { world: name, n, plek } of plekken) {
      const near = Math.abs(t - n) < 0.95;
      if (near) plek.step(dt * slow, time);
      plek.show(near);
      // Een bliksemflits: de hele zee is even te zien.
      const flash = name === 'galeglass' && near ? plek.state()['flash'] ?? 0 : 0;
      if (flash > 0 && !calm) U.uAmb.value.addScalar(flash * flash * 0.55);
    }
    rain.mesh.visible = Math.abs(t - 3) < 0.8;

    const g = Math.abs(U.uWind.value);
    lines.forEach((l, n) => {
      l[0] = (l[0] ?? 0) + dt * (14 + g * 70) * (l[3] ?? 1) * dir;
      if (Math.abs(l[0]) > 46) l[0] = -45 * dir;
      const s = clamp(g * 2.2 - 0.25);
      streaks.put(n, q.x + (l[0] ?? 0), Math.max(1.5, q.y - 12 + (l[1] ?? 0)), q.z + (l[2] ?? 0), s * 6 * (l[3] ?? 1), s * 0.12, s * 0.12);
    });
    streaks.flush();
    sparks.step(dt);
    sound.air(clamp(g + (Math.abs(t - 3) < 0.6 ? 0.35 : 0)), held ? 1 : 0, BIRDS.has(SHOTS[Math.round(t)]?.world ?? ''));
    renderer.clear();
    renderer.render(scene, cam);
  };

  const rocket = (dt: number): void => {
    const b = bike;
    if (b.wait > 0 && !held) b.wait -= dt;
    else {
      // Wie vasthoudt, wil de fiets zien: dan blijft hij in beeld.
      const speed = held ? 9 : 17;
      b.x += dt * speed;
      if (held && b.x > 12) b.x = 12;
      if (held && b.x < -16) b.x = -16;
    }
    if (b.x > 34) {
      b.x = -34;
      b.wait = 1.4;
      world.coins.forEach((c) => { c.visible = true; });
    }
    // Zonder hulp volgt hij de munten, net als een bot.
    const auto = b.x > -14 && b.x < 6 && b.y < 8.5 + Math.sin(clamp((b.x + 8) / 18) * Math.PI) * 2;
    const gas = held || auto;
    b.vy = clamp(b.vy + dt * (gas ? 26 : -24), -13, 10);
    b.y += b.vy * dt;
    if (b.y < 0.9) { b.y = 0.9; b.vy = 0; }
    if (b.y > 16) { b.y = 16; b.vy = 0; }
    const g = world.bike;
    g.position.set(b.x, b.y, 2.4);
    g.rotation.z = clamp(b.vy * 0.045, -0.35, 0.45);
    g.visible = b.wait <= 0 || held;
    if (g.visible && Math.random() < dt * (gas ? 70 : 26)) {
      tmp.copy(add(SPOT.canal, [b.x - 3.4, b.y + 1.6 + Math.sin(g.rotation.z) * -3, 2.4]));
      const r = Math.random();
      sparks.emit(tmp, [-9 - r * 9, (Math.random() - 0.5) * 3 - (gas ? 3 : 0), (Math.random() - 0.5) * 2], { c: r < 0.35 ? 0xfff0b0 : r < 0.75 ? 0xff9a3c : 0xff4a2c, glow: 1, life: 0.35 + r * 0.4, s: [0.9, 0.9, 0.9] });
    }
    for (const c of world.coins) {
      c.rotation.y = time * 3 + c.position.x;
      if (c.visible && g.visible && Math.hypot(c.position.x - b.x, c.position.y - b.y - 1.4) < 1.9) {
        c.visible = false;
        sound.tone(880 + c.position.x * 30, 1500, 0.12, 0.12);
        for (let n = 0; n < 4; n++) sparks.emit(add(SPOT.canal, c.position.toArray()), [(Math.random() - 0.5) * 6, Math.random() * 6, 1], { c: 0xffe27a, glow: 1, g: 10, life: 0.4, s: [0.3, 0.3, 0.3] });
      }
    }
  };

  const kitchen = (dt: number): void => {
    hop = Math.max(0, hop - dt * 2.2);
    world.basket.position.y = 4.7 + Math.sin(hop * Math.PI) * 1.5;
    world.people.forEach((x, n) => {
      const cheer = hop > 0 ? Math.abs(Math.sin(time * 9 + n)) * 0.9 : Math.max(0, Math.sin(time * 1.6 + n * 2)) * 0.12;
      x.position.y = (n === 3 ? 0.6 : 0) + cheer;
    });
    if (Math.random() < dt * 9) sparks.emit(add(SPOT.street, [1 + (Math.random() - 0.5) * 2, 6.6, -4.5]), [0.3, 1.6, 0], { c: 0xe9e2dc, glow: 0.3, life: 1.3, s: [0.5, 0.5, 0.5] });
  };

  const storm = (dt: number): void => {
    // Eén toren staat er al, dan snap je wat een tik doet.
    if (!towers.length) build(6, 10);
    drops.forEach((d, n) => {
      d[1] = (d[1] ?? 0) - dt * 34;
      d[0] = (d[0] ?? 0) - dt * 13;
      if ((d[1] ?? 0) < 0) { d[1] = 30; d[0] = Math.random() * 70 - 25; }
      rain.put(n, SPOT.dike[0] + (d[0] ?? 0), d[1] ?? 0, SPOT.dike[2] + (d[2] ?? 0), 0.07, 1.1, 0.07);
    });
    rain.flush();
    for (const s of slimes) {
      if (s.hit > 0) {
        s.hit -= dt;
        s.g.visible = false;
        if (s.hit <= 0) s.x = 34 + Math.random() * 10;
        continue;
      }
      s.g.visible = true;
      const beat = (time * 1.5 + s.off) % 1;
      s.x -= dt * (beat < 0.5 ? 6.5 : 0.6);
      if (s.x < -36) s.x = 38;
      const up = Math.max(0, Math.sin(beat * 2 * Math.PI));
      s.g.position.copy(add(SPOT.dike, [s.x, 4.6 + up * 1.6, -1.6]));
      s.g.scale.set(1.15 - up * 0.2, 0.9 + up * 0.35, 1.15 - up * 0.2);
      s.g.rotation.y = -0.45;
    }
    for (const tw of towers) {
      const age = time - tw.born;
      const x = clamp(age / 0.6);
      tw.root.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - x, 3) * Math.cos(x * 7)));
      tw.sails.rotation.z -= dt * 2.6;
      tw.cool -= dt;
      if (tw.cool > 0) continue;
      const near = slimes.filter((s) => s.hit <= 0 && Math.abs(s.x + SPOT.dike[0] - tw.root.position.x) < 17).sort((a, b) => Math.abs(a.x + SPOT.dike[0] - tw.root.position.x) - Math.abs(b.x + SPOT.dike[0] - tw.root.position.x))[0];
      if (!near) continue;
      tw.cool = 1.5;
      const b = spareBalls.pop() ?? cube(0.9);
      scene.add(b);
      balls.push({ from: tw.root.position.clone().setY(6.5), to: near, k: 0, m: b });
      sound.tone(190, 60, 0.18, 0.4);
    }
    for (let n = balls.length - 1; n >= 0; n--) {
      const b = balls[n];
      if (!b) continue;
      b.k += dt * 2;
      b.m.position.lerpVectors(b.from, b.to.g.position, clamp(b.k)).setY(mix(b.from.y, 5.5, clamp(b.k)) + Math.sin(clamp(b.k) * Math.PI) * 4);
      b.m.rotation.x += dt * 9;
      if (b.k < 1) continue;
      scene.remove(b.m);
      spareBalls.push(b.m);
      balls.splice(n, 1);
      if (b.to.hit > 0) continue;
      b.to.hit = 1.6;
      sound.tone(320, 70, 0.25, 0.35, 'sine');
      for (let c = 0; c < 22; c++) sparks.emit(b.to.g.position, [(Math.random() - 0.5) * 16, 4 + Math.random() * 9, (Math.random() - 0.5) * 14], { c: Math.random() < 0.6 ? 0x8fbf4a : 0xa6d35c, g: 20, life: 0.9, s: [0.75, 0.75, 0.75], floor: 0.2 });
    }
  };

  const ruin = (dt: number): void => {
    world.blades.rotation.y -= dt * 2.6;
    zap = Math.max(0, zap - dt * 2.5);
    world.hero.position.y = -0.5 + Math.abs(Math.sin(time * 3)) * 0.25 + zap * 1.2;
    foes.forEach((f, n) => {
      if (f.out > 0) {
        f.out -= dt;
        f.g.visible = false;
        if (f.out <= 0) { f.a = Math.random() * Math.PI * 2; f.d = 20 + Math.random() * 7; }
        return;
      }
      f.g.visible = true;
      f.d -= dt * f.v;
      const x = Math.cos(f.a) * f.d;
      // Achter de held staat de poort: daar komen ze een beetje dichterbij vandaan.
      const z = Math.sin(f.a) * f.d * (Math.sin(f.a) < 0 ? 0.62 : 0.9);
      const up = Math.abs(Math.sin(time * 5 + n));
      f.g.position.set(HERO.x + x, -0.5 + up * 0.5, HERO.z + z);
      f.g.scale.set(1.08 - up * 0.1, 0.94 + up * 0.12, 1.08 - up * 0.1);
      // Naar de held toe, maar het gezicht blijft zichtbaar.
      f.g.rotation.y = Math.max(-0.8, Math.min(0.8, -x * 0.06));
      if (Math.hypot(x, z) < 6.6) { slay(f); sound.tone(520, 180, 0.08, 0.05); }
    });
  };

  const deep = (dt: number): void => {
    turn += dt * 0.42;
    alone += dt;
    // Vanzelf komt er af en toe eentje bij, zodat je ziet wat er gebeurt.
    if (alone > 4.5) { alone = 0; if (chain.length < 8) lure(world.sub.position, 1); }
    const sub = world.sub;
    swim(turn, sub.position);
    swim(turn + 0.06, tmp).sub(sub.position);
    // Draait mee met de bocht, maar het grote oog blijft naar je toe.
    const right = tmp.x >= 0 ? 1 : -1;
    sub.scale.x += (right - sub.scale.x) * (1 - Math.exp(-dt * 6 - 0.02));
    if (Math.abs(sub.scale.x) < 0.05) sub.scale.x = 0.05 * right;
    sub.rotation.z = clamp(tmp.y * 0.7, -0.4, 0.4) * right;
    ring = Math.max(0, ring - dt * 0.8);
    world.bell.position.copy(BELL);
    world.bell.rotation.z = Math.sin(time * (ring > 0 ? 7 : 0.8)) * (0.03 + ring * 0.2);
    swimmers.forEach((s, n) => {
      if (s.out > 0) { s.out -= dt; s.g.visible = false; return; }
      s.g.visible = true;
      s.k += ((s.on ? 1 : 0) - s.k) * (1 - Math.exp(-dt * 3));
      // Los: rustig dobberen op een eigen plek in een wijde kring.
      const a = n * 2.4 + Math.sin(time * 0.2 + n) * 0.25;
      tmp.set(DOME.x + Math.cos(a) * (17 + (n % 3) * 3), 5 + ((n * 3.7) % 13) + Math.sin(time * 0.9 + n) * 0.8, DOME.z + 2 + Math.sin(a) * 9);
      const place = chain.indexOf(s);
      if (place >= 0) tmp.lerp(swim(turn - 0.34 - place * 0.2, p), smooth(clamp(s.k)));
      s.g.position.copy(tmp);
      s.g.position.y += Math.sin(time * 3 + n) * 0.25;
      s.g.rotation.set(0, Math.sin(time * 0.7 + n) * 0.35, Math.sin(time * 2.1 + n) * 0.12);
    });
    if (Math.random() < dt * 5) sparks.emit(sub.position, [(Math.random() - 0.5) * 1.5, 3 + Math.random() * 2, 0.5], { c: 0xc8fff2, glow: 0.8, life: 1.6, s: [0.34, 0.34, 0.34] });
    if (Math.random() < dt * 4) sparks.emit(add(SPOT.sea, [(Math.random() - 0.5) * 50, 1, (Math.random() - 0.5) * 30]), [0, 4, 0], { c: 0x9fe8dc, glow: 0.6, life: 3, s: [0.3, 0.3, 0.3] });
  };

  const chime = (dt: number): void => {
    quiet += dt;
    // Vanzelf valt er af en toe een knikker, zodat je ziet wat er gebeurt.
    if (quiet > 3 && !marbles.some((b) => b.on)) drop(nextAim());
    const { bells, pegs, hopper } = world.belfry;
    hopper.rotation.z += (-aim * 0.05 - hopper.rotation.z) * (1 - Math.exp(-dt * 6));
    bells.forEach((b, n) => {
      const s = (swing[n] = Math.max(0, (swing[n] ?? 0) - dt * 1.3));
      b.g.rotation.z = Math.sin(time * 14 + n) * 0.4 * s;
      b.g.scale.setScalar(1 + s * 0.12);
    });
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const hh = dt / steps;
    for (const b of marbles) {
      if (!b.on) continue;
      b.age += dt;
      /** Stuit tegen een ronde vorm; geeft terug hoe hard de klap was. */
      const bounce = (cx: number, cy: number, r: number): number => {
        const dx = b.x - cx;
        const dy = b.y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= r + 0.58 || d === 0) return 0;
        const nx = dx / d;
        const ny = dy / d;
        b.x = cx + nx * (r + 0.58);
        b.y = cy + ny * (r + 0.58);
        const dot = b.vx * nx + b.vy * ny;
        if (dot >= 0) return 0;
        b.vx -= 1.6 * dot * nx;
        b.vy -= 1.6 * dot * ny;
        // Nooit precies recht omhoog: dan blijft hij op een klok dansen.
        b.vx += (Math.random() - 0.5) * 0.9 + Math.sign(nx || Math.random() - 0.5) * 0.5;
        return -dot;
      };
      for (let s = 0; s < steps && b.on; s++) {
        b.vy -= 36 * hh;
        b.x += b.vx * hh;
        b.y += b.vy * hh;
        if (Math.abs(b.x) > 9.6) {
          b.x = 9.6 * Math.sign(b.x);
          b.vx *= -0.7;
        }
        bells.forEach((bell, n) => {
          if (bounce(bell.x, bell.y - 0.2, 1.6) < 3) return;
          swing[n] = 1;
          notes++;
          const f = 392 * Math.pow(2, ((SCALE[n % 5] ?? 0) + (n > 4 ? 12 : 0)) / 12);
          sound.tone(f, f * 0.996, 0.9, 0.2, 'sine');
          sound.tone(f * 2.76, f * 2.7, 0.25, 0.05, 'sine');
          for (let c = 0; c < 5; c++) sparks.emit([TOWER.x + bell.x, bell.y, TOWER.z + 1.6], [(Math.random() - 0.5) * 7, 2 + Math.random() * 5, 1 + Math.random() * 3], { c: c % 2 ? 0xffe9a8 : 0xfbf0da, glow: 1, g: 14, life: 0.6, s: [0.38, 0.38, 0.38] });
        });
        for (const [px, py] of pegs) bounce(px, py, 0.62);
        if (b.y < 3.6 || b.age > 14) {
          b.on = false;
          b.m.visible = false;
          const mid = Math.abs(b.x) < 2;
          sound.tone(mid ? 523 : 196, mid ? 1046 : 130, 0.35, 0.18);
          for (let c = 0; c < (mid ? 16 : 7); c++) sparks.emit([TOWER.x + b.x, 3.4, TOWER.z + 1.2], [(Math.random() - 0.5) * 6, 5 + Math.random() * 7, Math.random() * 3], { c: mid ? 0xffc21a : 0x9fe8d2, glow: 1, g: 20, life: 0.8, s: [0.4, 0.4, 0.4] });
        }
      }
      b.m.position.set(TOWER.x + b.x, b.y, TOWER.z + 1.1);
      b.m.rotation.z -= b.vx * dt * 0.5;
      if (b.on && Math.random() < dt * 22) sparks.emit(b.m.position, [0, 0, 0], { c: 0x9fe8d2, glow: 1, life: 0.3, s: [0.55, 0.55, 0.3] });
    }
  };

  const bloom = (dt: number): void => {
    idle += dt;
    plucked -= dt;
    const busy = boats.some((b) => b.state > 1);
    if (!busy && idle > 1.3) launch();
    for (const b of boats) {
      if (b.state === 2) {
        // Met een boogje van de steiger in de sloot.
        b.t += dt * 2.2;
        sail(0, p);
        berth(b.slot, tmp).lerp(p, smooth(clamp(b.t)));
        tmp.y += Math.sin(clamp(b.t) * Math.PI) * 3;
        b.g.position.copy(tmp);
        if (b.t >= 1) { b.state = 3; b.s = 0; b.turn = Math.PI; }
      } else if (b.state === 3) {
        b.s += dt * 17;
        const course = sail(b.s, b.g.position);
        // Kortste bocht naar de nieuwe koers.
        b.turn += Math.atan2(Math.sin(course - b.turn), Math.cos(course - b.turn)) * (1 - Math.exp(-dt * 9));
        b.g.rotation.set(Math.sin(time * 3 + b.slot) * 0.04, b.turn, Math.sin(time * 2.3 + b.slot) * 0.05);
        b.g.position.y += Math.sin(time * 2.6 + b.slot) * 0.08;
        if (Math.random() < dt * 9) sparks.emit(b.g.position, [(Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2], { c: 0xdff6ff, glow: 0.5, life: 0.6, s: [0.3, 0.12, 0.3] });
        tulips.forEach((u) => {
          if (u.on || u.c !== b.c || u.s > b.s + 1) return;
          u.on = true;
          if (plucked <= 0) { plucked = 0.07; sound.tone(660 + (u.s / LAP) * 660, 660 + (u.s / LAP) * 660, 0.22, 0.07, 'sine'); }
        });
        if (b.s >= LAP + 1.5) {
          b.state = 0;
          b.g.visible = false;
          for (let k = 0; k < 10; k++) sparks.emit(b.g.position, [(Math.random() - 0.5) * 6, 3 + Math.random() * 4, (Math.random() - 0.5) * 6], { c: HUE[b.c] ?? 0xffffff, glow: 0.8, g: 12, life: 0.7, s: [0.4, 0.4, 0.4] });
        }
      } else if (b.state === 1) {
        berth(b.slot, b.g.position);
        b.g.rotation.set(0, Math.PI, 0);
      }
    }
    let open = 0;
    tulips.forEach((u, n) => {
      const was = u.k;
      u.k = clamp(u.k + (u.on ? dt * 3.2 : -dt * 2.4));
      if (u.on) open++;
      if (u.c === 'G') { heads.put(n, BED.x + u.x, 0.05, BED.z + u.z, 1.7, 0.7, 1.7); return; }
      if (was === 0 && u.k > 0) heads.paint(n, HUE[u.c] ?? 0xffffff, 0.3);
      else if (was > 0 && u.k === 0) heads.paint(n, 0x8ed26a, 0);
      // Een knop springt open met een kleine veer.
      const e = u.k <= 0 ? 0 : 1 - Math.pow(1 - u.k, 3) * Math.cos(u.k * 5);
      const wide = mix(0.6, 1.6, e);
      heads.put(n, BED.x + u.x, mix(0.75, 1.15, e), BED.z + u.z, wide, mix(0.8, 1.1, e), wide);
    });
    heads.flush();
    // Alles in bloei: even feest, dan het volgende veld.
    if (open === N * N && !party) {
      party = 4.2;
      fields++;
      sound.tone(523, 1046, 0.7, 0.2, 'sine');
    }
    if (party > 0) {
      party -= dt;
      if (Math.random() < dt * 26) {
        const u = tulips[Math.floor(Math.random() * tulips.length)];
        if (u) sparks.emit([BED.x + u.x, 1.6, BED.z + u.z], [(Math.random() - 0.5) * 3, 6 + Math.random() * 6, (Math.random() - 0.5) * 3], { c: HUE[u.c] ?? 0xffffff, glow: 0.9, g: 10, life: 1.1, s: [0.45, 0.45, 0.45] });
      }
      if (party <= 0) { party = 0; pic++; deal(); }
    }
    world.balloon.position.y = 17 + Math.sin(time * 0.5) * 1.2;
    world.balloon.rotation.y = Math.sin(time * 0.2) * 0.3;
  };

  // ---------------------------------------------------------------- lus
  let raf = 0;
  let prev = 0;
  let visible = true;
  let load = 16;
  let count = 0;
  let dead = false;
  const loop = (now: number): void => {
    raf = requestAnimationFrame(loop);
    const ms = Math.min(200, now - prev);
    prev = now;
    frame(Math.min(ms, 50) / 1000);
    if (opts.force) return;
    // Zakt de beeldsnelheid, dan tekenen we met minder pixels.
    load += (ms - load) * 0.06;
    count++;
    // Echt te traag (minder dan ±10 beelden per seconde): meteen terug naar het stilstaande beeld.
    const hopeless = count > 12 && load > 100;
    if (count < 50 && !hopeless) return;
    if (load > 21 && dpr > 0.75 && !hopeless) { dpr = Math.max(0.75, dpr * 0.82); count = 0; resize(); }
    else if (load > 60 || hopeless) { dead = true; stop(); document.documentElement.classList.remove('gl', 'gl-on'); renderer.dispose(); }
  };
  const stop = (): void => { cancelAnimationFrame(raf); raf = 0; };
  const sync = (): void => {
    const run = visible && !document.hidden && !dead && !opts.freeze;
    sound.pause(document.hidden);
    if (run && !raf) { prev = performance.now(); load = 16; count = 0; raf = requestAnimationFrame(loop); }
    else if (!run && raf) stop();
  };
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver((es) => { visible = es[es.length - 1]?.isIntersecting ?? true; sync(); }).observe(document.getElementById('main') as HTMLElement);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; stop(); document.documentElement.classList.remove('gl', 'gl-on'); });

  bloom(0);
  document.documentElement.classList.add('gl');
  resize();
  t = place();
  frame(0.016);
  let queued = 0;
  addEventListener('resize', () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => { resize(); if (!raf && !dead && visible) frame(0); }); });
  new ResizeObserver(measure).observe(document.body);
  document.documentElement.classList.add('gl-on');
  sync();
  if (opts.force) {
    // Voor de stilstaande beelden en de tests.
    Object.assign(window, {
      __polder: {
        /** Zet de reis vast op plek `n` en laat hem even draaien. */
        go: (n: number, secs = 2, dawnNow = 1) => {
          pinned = n;
          t = n;
          charge = day = dawnNow;
          for (let s = 0; s < secs * 30; s++) frame(1 / 30);
        },
        state: () => ({ t, day, gust, towers: towers.length, bikeY: bike.y, held, slain, chain: chain.length, rescued, drops: dropped, notes, sailing: boats.filter((b) => b.state > 1).length, open: tulips.filter((u) => u.on && u.c !== 'G').length, fields, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, ...Object.assign({}, ...plekken.map((x) => x.plek.state())), hop, slimesHit: slimes.filter((s) => s.hit > 0).length }),
      },
    });
  }
  return true;
}
