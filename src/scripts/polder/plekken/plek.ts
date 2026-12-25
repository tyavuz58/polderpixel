/** Wat elke losse plek deelt. Een plek bouwt zichzelf, beweegt zelf, en weet wat een tik doet. */
import { Vector3, type Group, type Scene } from 'three';
import { Vox, type Sparks } from '../voxels';

export interface Kit {
  /** Vast land: hierin komt wat niet beweegt. */
  root: Group;
  /** Wat beweegt, in wereldmaten. */
  scene: Scene;
  sparks: Sparks;
}
export interface Plek {
  /** Een tik of een druk op de knop. `at` is waar je de grond raakt. */
  act: (at?: Vector3) => void;
  step: (dt: number, time: number) => void;
  /** Alleen tekenen als je in de buurt bent. */
  show: (on: boolean) => void;
  state: () => Record<string, number>;
}
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Vaste "toevalsgetallen", zodat de plek er altijd hetzelfde uitziet. */
export const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
export const one = <T>(a: readonly T[], r: number): T => a[Math.floor(r * a.length) % a.length] as T;
/** Grond in tegels van 2 × 2: een kwart van de blokjes, en je ziet het verschil niet. */
export function tiles(v: Vox, x0: number, x1: number, z0: number, z1: number, color: (x: number, z: number) => number | null, y = -1, wave = 0): void {
  for (let x = x0 + 1; x < x1; x += 2)
    for (let z = z0 + 1; z < z1; z += 2) {
      const c = color(x, z);
      if (c !== null) v.free([x, y, z], [2, 1, 2], c, wave ? { wave } : {});
    }
}
/** Een ronde boom van een paar blokken, zoals op een maquette. */
export function ball(v: Vox, x: number, z: number, s = 1): void {
  v.free([x, 1 * s, z], [0.9 * s, 3 * s, 0.9 * s], 0x6b4a34).free([x, 4 * s, z], [4.2 * s, 3 * s, 4.2 * s], 0x4fae55).free([x, 5.9 * s, z], [2.8 * s, 1.2 * s, 2.8 * s], 0x66c46a).free([x, 2.3 * s, z], [3 * s, 0.8 * s, 3 * s], 0x3f9447);
}
