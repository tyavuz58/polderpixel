/**
 * Blokjes: een bouwer met een raster, en één materiaal voor alles.
 *
 * Schaduw en hoekdonkerte worden bij het bouwen per blokje uitgerekend. Dat kost tijdens het
 * vliegen niets, en de schaduwen zijn vanzelf van pixels.
 */
import {
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three';

/** Wat een blokje bijzonder maakt. */
export interface Fx {
  /** 0–1: geeft licht, vooral in het donker. */
  glow?: number;
  /** Beweegt mee met de wind. */
  sway?: number;
  /** Golft als water. */
  wave?: number;
}
const NONE: Fx = {};

export const uniforms = {
  uTime: { value: 0 },
  uWind: { value: 0 },
  uSun: { value: new Vector3(0.45, 0.7, 0.55).normalize() },
  uSunCol: { value: new Color() },
  uAmb: { value: new Color() },
  uTop: { value: new Color() },
  uMid: { value: new Color() },
  uGlow: { value: 1 },
  uFog: { value: 0.01 },
  uWave: { value: 1 },
};

const material = new ShaderMaterial({
  uniforms,
  vertexShader: `
    attribute vec3 iPos; attribute vec3 iSize; attribute vec3 iCol; attribute vec4 iFx;
    uniform float uTime, uWind, uWave, uGlow, uFog; uniform vec3 uSun, uSunCol, uAmb;
    varying vec3 vCol; varying float vFog;
    void main(){
      vec3 p = position * iSize + iPos;
      float up = position.y + .5;
      vec3 seed = (modelMatrix * vec4(iPos, 1.)).xyz;
      float gust = sin(uTime*1.7 + seed.x*.16 + seed.z*.09) * .5 + sin(uTime*4.1 + seed.x*.4) * .25;
      p.x += iFx.y * up * (gust * (.35 + uWind) + uWind * .9);
      p.y += iFx.z * uWave * (sin(uTime*1.3 + seed.x*.32 + seed.z*.21) + sin(uTime*2.1 - seed.z*.45)*.5) * (.22 + uWind*.35);
      vec4 w = modelMatrix * vec4(p, 1.);
      vec3 n = normalize(mat3(modelMatrix) * normal);
      float d = max(dot(n, uSun), 0.);
      vec3 light = uAmb * (.78 + .22 * n.y) + uSunCol * d * iFx.w;
      light *= .9 + .1 * up;
      float g = iFx.x * uGlow;
      vCol = mix(iCol * light * mix(.8, 1., iFx.w), iCol * 1.12, g);
      vec4 v = viewMatrix * w;
      float dist = length(v.xyz);
      vFog = (1. - exp(-pow(dist * uFog, 2.))) * (1. - g * .45);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: `
    varying vec3 vCol; varying float vFog; uniform vec3 uMid;
    void main(){ gl_FragColor = vec4(mix(vCol, uMid, vFog), 1.); }`,
});

const box = new BoxGeometry(1, 1, 1);

function instanced(pos: Float32Array, size: Float32Array, col: Float32Array, fx: Float32Array) {
  const g = new InstancedBufferGeometry();
  g.index = box.index;
  g.setAttribute('position', box.getAttribute('position'));
  g.setAttribute('normal', box.getAttribute('normal'));
  g.setAttribute('iPos', new InstancedBufferAttribute(pos, 3));
  g.setAttribute('iSize', new InstancedBufferAttribute(size, 3));
  g.setAttribute('iCol', new InstancedBufferAttribute(col, 3));
  g.setAttribute('iFx', new InstancedBufferAttribute(fx, 4));
  g.instanceCount = pos.length / 3;
  return g;
}

const tmp = new Color();
const hash = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const key = (x: number, y: number, z: number): number => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);

interface Cell {
  x: number;
  y: number;
  z: number;
  c: number;
  fx: Fx;
}
interface Loose {
  p: [number, number, number];
  s: [number, number, number];
  c: number;
  fx: Fx;
}

export class Vox {
  private cells = new Map<number, Cell>();
  private loose: Loose[] = [];
  constructor(private jitter = 0.05) {}

  /** Eén blokje op het raster. */
  set(x: number, y: number, z: number, c: number, fx: Fx = NONE): this {
    this.cells.set(key(x, y, z), { x, y, z, c, fx });
    return this;
  }
  clear(x: number, y: number, z: number): this {
    this.cells.delete(key(x, y, z));
    return this;
  }
  has(x: number, y: number, z: number): boolean {
    return this.cells.has(key(x, y, z));
  }
  /** Gevuld blok van w × h × d blokjes vanaf een hoek. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: number, fx: Fx = NONE): this {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, c, fx);
    return this;
  }
  /** Los blok met vrije maat; doet niet mee in het raster. Positie = midden. */
  free(p: [number, number, number], s: [number, number, number], c: number, fx: Fx = NONE): this {
    this.loose.push({ p, s, c, fx });
    return this;
  }

  mesh(): Mesh {
    const cells = [...this.cells.values()].filter(
      ({ x, y, z }) =>
        !(this.has(x + 1, y, z) && this.has(x - 1, y, z) && this.has(x, y + 1, z) && this.has(x, y - 1, z) && this.has(x, y, z + 1) && this.has(x, y, z - 1)),
    );
    const n = cells.length + this.loose.length;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const fx = new Float32Array(n * 4);
    let i = 0;
    let far = 0;
    const put = (p: readonly number[], s: readonly number[], c: number, f: Fx, shade: number, seed: number): void => {
      pos.set(p, i * 3);
      size.set(s, i * 3);
      tmp.setHex(c, 'srgb-linear');
      const j = 1 + (seed - 0.5) * 2 * this.jitter;
      col.set([tmp.r * j, tmp.g * j, tmp.b * j], i * 3);
      fx.set([f.glow ?? 0, f.sway ?? 0, f.wave ?? 0, shade], i * 4);
      far = Math.max(far, Math.hypot(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0) + Math.hypot(...s) / 2);
      i++;
    };
    for (const { x, y, z, c, fx: f } of cells) {
      // Naar de zon toe lopen: zit er iets tussen, dan ligt het blokje in de schaduw.
      let shade = 1;
      for (let s = 1; s < 20; s++) {
        const a = s * 1.1;
        if (this.has(Math.round(x + 0.45 * a), Math.round(y + 0.62 * a + 0.4), Math.round(z + 0.5 * a))) {
          shade = 0.3;
          break;
        }
      }
      let near = 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (this.has(x + dx, y + 1, z + dz)) near++;
      put([x, y, z], [1, 1, 1], c, f, shade * (1 - near * 0.12), hash(x, y, z));
    }
    for (const l of this.loose) put(l.p, l.s, l.c, l.fx, 1, hash(...l.p));
    const g = instanced(pos, size, col, fx);
    g.boundingSphere = new Sphere(new Vector3(), far + 1);
    this.cells.clear();
    this.loose = [];
    return new Mesh(g, material);
  }
}

/** Vaste voorraad losse blokjes voor vuur, friet, spetters, regen en wind. */
export class Pool {
  readonly mesh: Mesh;
  private pos: InstancedBufferAttribute;
  private size: InstancedBufferAttribute;
  private col: InstancedBufferAttribute;
  private fx: InstancedBufferAttribute;
  constructor(readonly n: number) {
    const g = instanced(new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 4));
    this.mesh = new Mesh(g, material);
    this.mesh.frustumCulled = false;
    const a = (k: string): InstancedBufferAttribute => {
      const b = g.getAttribute(k) as InstancedBufferAttribute;
      b.setUsage(DynamicDrawUsage);
      return b;
    };
    this.pos = a('iPos');
    this.size = a('iSize');
    this.col = a('iCol');
    this.fx = a('iFx');
  }
  put(i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number): void {
    this.pos.setXYZ(i, x, y, z);
    this.size.setXYZ(i, sx, sy, sz);
  }
  paint(i: number, c: number, glow: number): void {
    tmp.setHex(c, 'srgb-linear');
    this.col.setXYZ(i, tmp.r, tmp.g, tmp.b);
    this.fx.setXYZW(i, glow, 0, 0, 1);
    this.col.needsUpdate = this.fx.needsUpdate = true;
  }
  flush(): void {
    this.pos.needsUpdate = this.size.needsUpdate = true;
  }
}

/** Deeltjes met zwaartekracht. */
export class Sparks {
  readonly pool: Pool;
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; life: number; max: number; s: [number, number, number]; floor: number; shrink: boolean }[] = [];
  private next = 0;
  constructor(n: number) {
    this.pool = new Pool(n);
    for (let i = 0; i < n; i++)
      this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 0, max: 1, s: [0, 0, 0], floor: -99, shrink: true });
  }
  emit(at: Vector3 | [number, number, number], v: [number, number, number], o: { c: number; glow?: number; g?: number; life: number; s: [number, number, number]; floor?: number; shrink?: boolean }): void {
    const i = this.next;
    this.next = (this.next + 1) % this.p.length;
    const q = this.p[i];
    if (!q) return;
    const [x, y, z] = Array.isArray(at) ? at : at.toArray();
    Object.assign(q, { x, y, z, vx: v[0], vy: v[1], vz: v[2], g: o.g ?? 0, life: o.life, max: o.life, s: o.s, floor: o.floor ?? -99, shrink: o.shrink ?? true });
    this.pool.paint(i, o.c, o.glow ?? 0);
  }
  step(dt: number): void {
    this.p.forEach((q, i) => {
      if (q.life <= 0) {
        this.pool.put(i, 0, -99, 0, 0, 0, 0);
        return;
      }
      q.life -= dt;
      q.vy -= q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      if (q.y < q.floor) {
        q.y = q.floor;
        q.vy = -q.vy * 0.35;
        q.vx *= 0.6;
        q.vz *= 0.6;
      }
      const k = q.shrink ? Math.max(0, q.life / q.max) : Math.min(1, Math.max(0, q.life * 4));
      this.pool.put(i, q.x, q.y, q.z, q.s[0] * k, q.s[1] * k, q.s[2] * k);
    });
    this.pool.flush();
  }
}
