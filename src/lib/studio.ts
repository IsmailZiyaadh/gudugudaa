import * as THREE from "three";

/**
 * A photographer's room, painted as light: one big softbox on the left, a tall
 * warm strip on the right, a skylight, and an amber bounce from below. Glass and
 * lacquer only look real when there is something worth reflecting.
 */
export function studio() {
  const w = 512;
  const h = 256;
  const d = new Float32Array(w * h * 4);
  const lamp = (u: number, v: number, cu: number, cv: number, su: number, sv: number, soft: number) => {
    let du = Math.abs(u - cu);
    du = Math.min(du, 1 - du);
    const a = Math.max(0, du - su);
    const b = Math.max(0, Math.abs(v - cv) - sv);
    return Math.exp(-(a * a + b * b) / (soft * soft));
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const v = (y + 0.5) / h;
      const soft = lamp(u, v, 0.1, 0.72, 0.075, 0.12, 0.018) * 13;
      const strip = lamp(u, v, 0.47, 0.6, 0.016, 0.2, 0.01) * 17;
      const sky = lamp(u, v, 0.25, 0.94, 0.4, 0.05, 0.03) * 2.4;
      const floor = lamp(u, v, 0.27, 0.2, 0.1, 0.08, 0.1) * 0.9;
      const wall = 0.2 + 0.4 * v;
      d.set([
        wall + soft + strip + sky + floor,
        wall * 0.97 + soft * 0.96 + strip * 0.82 + sky + floor * 0.7,
        wall * 0.93 + soft * 0.88 + strip * 0.58 + sky + floor * 0.42,
        1,
      ], (y * w + x) * 4);
    }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
