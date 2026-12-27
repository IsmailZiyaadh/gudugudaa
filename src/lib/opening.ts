import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

/**
 * The first few seconds: someone draws on the pipe, the coals flare, and a
 * breath of smoke leaves the mouthpiece, fills the screen and tears open on the
 * page. It is a small fluid simulation, so the smoke rolls and curls on its own.
 *
 * Lengths are in screen heights and speeds in screen heights a second, which
 * keeps the smoke the same shape on a phone and on a wide monitor.
 */

export type Spot = { x: number; y: number };
export type Opening = { hurry: () => void; dispose: () => void };

/** Seconds. The page is put in place at `show`, while the smoke is thickest. */
const T = { blow: 0.5, stop: 1.5, show: 1.55, clear: 1.6, end: 3.7 };
/** The longest slice the smoke moves in at once, and the longest gap between frames it makes up for. */
const STEP = 1 / 40;
const GAP = 0.15;

const ramp = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);

const vertex = /* glsl */ `
in vec3 position;
in vec2 uv;
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const head = /* glsl */ `
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
uniform vec2 uCell;   // one cell, in uv
uniform float uWide;  // width over height
uniform float uDt;
uniform float uTime;
uniform vec2 uHeart;  // where the cloud swells from
uniform float uSwell; // how fast it comes towards you
uniform float uLift;
vec2 page() { return vec2(vUv.x * uWide, vUv.y); }
vec2 back(vec2 v) { return vUv - uDt * v / vec2(uWide, 1.0); }
vec2 drift(vec2 p) { return (p - uHeart) * uSwell + vec2(0.0, uLift); }`;

/** How fast the smoke is spinning, cell by cell. */
const spinPass = /* glsl */ `
uniform sampler2D uVel;
void main() {
  float l = texture(uVel, vUv - vec2(uCell.x, 0.0)).y;
  float r = texture(uVel, vUv + vec2(uCell.x, 0.0)).y;
  float b = texture(uVel, vUv - vec2(0.0, uCell.y)).x;
  float t = texture(uVel, vUv + vec2(0.0, uCell.y)).x;
  o = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`;

/** Everything that pushes: the breath, the curls, the warmth, a passing hand. */
const pushPass = /* glsl */ `
uniform sampler2D uVel, uSpin, uDye, uNoise;
uniform vec2 uMouth, uAim, uHand, uHandGo;
uniform float uBlow;
vec2 eddy(vec2 q) {
  const float e = 0.012;
  float x = texture(uNoise, q + vec2(e, 0.0)).r - texture(uNoise, q - vec2(e, 0.0)).r;
  float y = texture(uNoise, q + vec2(0.0, e)).r - texture(uNoise, q - vec2(0.0, e)).r;
  return vec2(y, -x) / (2.0 * e);
}
void main() {
  vec2 p = page();
  vec2 v = texture(uVel, vUv).xy;
  float d = texture(uDye, vUv).r;

  float l = abs(texture(uSpin, vUv - vec2(uCell.x, 0.0)).x);
  float r = abs(texture(uSpin, vUv + vec2(uCell.x, 0.0)).x);
  float b = abs(texture(uSpin, vUv - vec2(0.0, uCell.y)).x);
  float t = abs(texture(uSpin, vUv + vec2(0.0, uCell.y)).x);
  vec2 g = vec2(r - l, t - b);
  g /= length(g) + 1e-4;
  v += uDt * 16.0 * vec2(g.y, -g.x) * texture(uSpin, vUv).x;

  v += uDt * min(d, 1.0) * (eddy(p * 0.32 + uTime * vec2(0.05, -0.11)) * 0.75 + eddy(p * 0.9 - uTime * vec2(0.13, 0.07) + 0.4) * 0.3);

  // The breath: a cone that widens and wavers as it leaves the mouthpiece.
  vec2 q = p - uMouth;
  float along = dot(q, uAim);
  float off = dot(q, vec2(-uAim.y, uAim.x));
  off -= sin(uTime * 9.0) * 0.18 * max(along, 0.0);
  float wide = 0.028 + max(along, 0.0) * 0.32;
  float jet = exp(-off * off / (wide * wide)) * smoothstep(-0.02, 0.02, along) * exp(-along * 7.0);
  v = mix(v, uAim * 1.3, clamp(jet * uBlow * uDt * 22.0, 0.0, 1.0));

  vec2 h = p - uHand;
  v += uHandGo * exp(-dot(h, h) / 0.012);
  o = vec4(clamp(v, -6.0, 6.0), 0.0, 1.0);
}`;

const leakPass = /* glsl */ `
uniform sampler2D uVel;
void main() {
  float l = texture(uVel, vUv - vec2(uCell.x, 0.0)).x;
  float r = texture(uVel, vUv + vec2(uCell.x, 0.0)).x;
  float b = texture(uVel, vUv - vec2(0.0, uCell.y)).y;
  float t = texture(uVel, vUv + vec2(0.0, uCell.y)).y;
  o = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

const pressPass = /* glsl */ `
uniform sampler2D uPress, uLeak;
void main() {
  float l = texture(uPress, vUv - vec2(uCell.x, 0.0)).x;
  float r = texture(uPress, vUv + vec2(uCell.x, 0.0)).x;
  float b = texture(uPress, vUv - vec2(0.0, uCell.y)).x;
  float t = texture(uPress, vUv + vec2(0.0, uCell.y)).x;
  o = vec4((l + r + b + t - texture(uLeak, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`;

/** Smoke cannot be squashed, so take out whatever would squash it, then let it carry itself along. */
const flowPass = /* glsl */ `
uniform sampler2D uVel, uPress;
void main() {
  vec2 at = back(texture(uVel, vUv).xy + drift(page()));
  float l = texture(uPress, at - vec2(uCell.x, 0.0)).x;
  float r = texture(uPress, at + vec2(uCell.x, 0.0)).x;
  float b = texture(uPress, at - vec2(0.0, uCell.y)).x;
  float t = texture(uPress, at + vec2(0.0, uCell.y)).x;
  vec2 v = texture(uVel, at).xy - 0.5 * vec2(r - l, t - b);
  o = vec4(v * exp(-uDt * 0.7), 0.0, 1.0);
}`;

const dyePass = /* glsl */ `
uniform sampler2D uVel, uDye, uNoise;
uniform vec2 uMouth, uAim;
uniform float uBlow, uFade, uReach, uFill;
void main() {
  vec2 p = page();
  float d = texture(uDye, back(texture(uVel, vUv).xy + drift(p))).r * exp(-uDt * uFade);
  vec2 q = p - uMouth - uAim * 0.012;
  float puff = 0.5 + 0.8 * texture(uNoise, vec2(uTime * 1.7, 0.3)).r;
  d = max(d, exp(-dot(q, q) / 0.0004) * uBlow * puff);

  // The cloud at the end of the breath, lumpy at the rim, growing at the speed the air does.
  vec2 c = (p - uHeart) / uReach;
  float lump = texture(uNoise, c * 0.22 + 0.13).r * 0.7 + texture(uNoise, c * 0.6 + uTime * 0.05).g * 0.45;
  float cloud = smoothstep(1.0, 0.35, length(c) + (lump - 0.55) * 1.3) * (0.75 + 0.5 * lump);
  d = mix(d, max(d, cloud), uFill);
  o = vec4(d, 0.0, 0.0, 1.0);
}`;

const showPass = /* glsl */ `
uniform sampler2D uDye, uNoise;
uniform vec2 uCoals;
uniform float uScale, uTear, uGlow;
// Thickness of the smoke here. The fine billows ride on the cloud and grow with it.
float body(vec2 p) {
  float d = texture(uDye, vec2(p.x / uWide, p.y)).r;
  vec2 q = (p - uHeart) / uScale;
  vec2 bend = vec2(texture(uNoise, q * 0.35 + uTime * 0.02).r, texture(uNoise, q * 0.35 + 0.37 - uTime * 0.025).g) - 0.5;
  float n = texture(uNoise, q * 0.42 + bend * 0.16 + vec2(0.0, -uTime * 0.03)).g;
  float f = texture(uNoise, p * 0.36 + bend * 0.2 + vec2(uTime * 0.03, -uTime * 0.09)).r;
  n = mix(n, f, 0.45);
  return max(0.0, d * (0.3 + 1.15 * n) - uTear * (0.35 + 1.5 * (1.0 - n)));
}
void main() {
  vec2 p = page();
  float s = body(p);
  if (s < 0.002) { o = vec4(0.0); return; }
  // Lit like the pipe: a big lamp up and to the left. What is behind more smoke is darker.
  vec2 lamp = normalize(vec2(-0.55, 0.85));
  float shade = 0.0;
  for (int i = 1; i <= 4; i++) shade += body(p + lamp * 0.028 * float(i));
  float light = clamp(0.74 + (s - shade * 0.25) * 1.15, 0.0, 1.0);
  vec3 col = mix(vec3(0.72, 0.52, 0.46), vec3(1.0, 0.98, 0.945), smoothstep(0.1, 0.95, light));
  vec2 c = p - uCoals;
  col += vec3(1.0, 0.36, 0.08) * uGlow * exp(-dot(c, c) / 0.05) * 0.55;
  float a = 1.0 - exp(-s * 3.6);
  o = vec4(min(col, 1.0) * a, a);
}`;

/** Cloudy noise that repeats without a seam. Two separate fields, in r and g. */
function cloud(size = 256) {
  const data = new Uint16Array(size * size * 4);
  const sum = new Float32Array(size * size);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ch = 0; ch < 2; ch++) {
    sum.fill(0);
    for (let cells = 4, amp = 0.5; cells <= 128; cells *= 2, amp *= 0.52) {
      const grid = Float32Array.from({ length: cells * cells }, rnd);
      const u = Array.from({ length: size }, (_, i) => {
        const f = (i / size) * cells;
        const a = Math.floor(f);
        const t = f - a;
        return [a, (a + 1) % cells, t * t * (3 - 2 * t)] as const;
      });
      for (let y = 0; y < size; y++) {
        const [y0, y1, ty] = u[y];
        for (let x = 0; x < size; x++) {
          const [x0, x1, tx] = u[x];
          const top = grid[y0 * cells + x0] * (1 - tx) + grid[y0 * cells + x1] * tx;
          const low = grid[y1 * cells + x0] * (1 - tx) + grid[y1 * cells + x1] * tx;
          sum[y * size + x] += (top * (1 - ty) + low * ty) * amp;
        }
      }
    }
    // Stretch to use the whole range; layered noise bunches round the middle.
    let min = Infinity, max = -Infinity;
    for (const v of sum) { min = Math.min(min, v); max = Math.max(max, v); }
    for (let i = 0; i < sum.length; i++) data[i * 4 + ch] = THREE.DataUtils.toHalfFloat((sum[i] - min) / (max - min));
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * Plays once over the whole window, then takes itself away. Returns nothing if
 * this device cannot run it, and the page should simply be shown.
 */
export function playOpening(o: {
  /** The mouthpiece, a point just past it, and the coals, as shares of the window from the top left. */
  aim: () => { mouth: Spot; past: Spot; coals: Spot };
  /** 0 to 1: how hard the pipe is being drawn on. */
  breathe: (level: number) => void;
  /** Put the page in place; the smoke is covering it. */
  onShow: () => void;
}): Opening | undefined {
  const canvas = document.createElement("canvas");
  canvas.className = "opening";
  canvas.setAttribute("aria-hidden", "true");
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  } catch {
    return; // The pipe is already drawing in one context; some devices refuse a second.
  }
  const gl = renderer.getContext();
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) {
    renderer.dispose();
    renderer.forceContextLoss();
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const wide = w / h;
  // Smoke is soft, so one pixel per CSS pixel is plenty.
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.autoClear = false;
  document.body.append(canvas);

  const grid = (short: number) => {
    const k = short / Math.min(w, h);
    return new THREE.WebGLRenderTarget(Math.round(w * k), Math.round(h * k), {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    });
  };
  let [vel, vel2] = [grid(128), grid(128)];
  let [press, press2] = [grid(128), grid(128)];
  const [spin, leak] = [grid(128), grid(128)];
  const fine = Math.min(w, h) < 600 ? 384 : 640;
  let [dye, dye2] = [grid(fine), grid(fine)];
  const noise = cloud();

  const v2 = () => ({ value: new THREE.Vector2() });
  const n = (value = 0) => ({ value });
  const tex = () => ({ value: null as THREE.Texture | null });
  const u = {
    uCell: v2(), uWide: n(wide), uDt: n(STEP), uTime: n(), uHeart: v2(), uSwell: n(), uLift: n(),
    uMouth: v2(), uAim: v2(), uHand: v2(), uHandGo: v2(), uCoals: v2(),
    uBlow: n(), uFade: n(), uReach: n(1), uFill: n(), uScale: n(1), uTear: n(), uGlow: n(),
    uVel: tex(), uSpin: tex(), uDye: tex(), uPress: tex(), uLeak: tex(), uNoise: { value: noise },
  };
  const pass = (body: string) => new THREE.RawShaderMaterial({
    vertexShader: vertex, fragmentShader: head + body, uniforms: u, glslVersion: THREE.GLSL3,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  const passes = {
    spin: pass(spinPass), push: pass(pushPass), leak: pass(leakPass), press: pass(pressPass),
    flow: pass(flowPass), dye: pass(dyePass), show: pass(showPass),
  };
  const quad = new FullScreenQuad();
  const run = (m: THREE.Material, to: THREE.WebGLRenderTarget | null) => {
    if (to) u.uCell.value.set(1 / to.width, 1 / to.height);
    quad.material = m;
    renderer.setRenderTarget(to);
    quad.render(renderer);
  };

  const step = () => {
    u.uVel.value = vel.texture;
    run(passes.spin, spin);
    u.uSpin.value = spin.texture;
    u.uDye.value = dye.texture;
    run(passes.push, vel2);
    [vel, vel2] = [vel2, vel];
    u.uVel.value = vel.texture;
    run(passes.leak, leak);
    u.uLeak.value = leak.texture;
    for (let i = 0; i < 7; i++) {
      u.uPress.value = press.texture;
      run(passes.press, press2);
      [press, press2] = [press2, press];
    }
    u.uPress.value = press.texture;
    run(passes.flow, vel2);
    [vel, vel2] = [vel2, vel];
    u.uVel.value = vel.texture;
    run(passes.dye, dye2);
    [dye, dye2] = [dye2, dye];
    u.uHandGo.value.set(0, 0);
  };
  const show = () => {
    u.uDye.value = dye.texture;
    run(passes.show, null);
  };

  let t = 0;
  // The cloud grows by the same factor each instant, as something coming at you does.
  const small = 0.03;
  const large = 1.8 * Math.hypot(wide, 1) / 2 + 0.25;
  const size = (s: number) => small * (large / small) ** (ramp(T.blow + 0.02, T.show, s) ** 0.8) * (1 + 0.2 * Math.max(0, s - T.show));
  let shown = false;
  let hurried = 0; // when, or 0
  let gone = false;
  let raf = 0;
  let last = 0;
  let warm = 0;

  const middle = new THREE.Vector2();
  const spot = (s: Spot, to: THREE.Vector2) => to.set(s.x * wide, 1 - s.y);

  const reveal = () => {
    if (shown) return;
    shown = true;
    o.onShow();
  };

  const advance = (dt: number) => {
    t += dt * (hurried ? 2 : 1);
    u.uDt.value = dt;
    const { mouth, past, coals } = o.aim();
    spot(mouth, u.uMouth.value);
    spot(coals, u.uCoals.value);
    // Blown up out of the mouthpiece, and across the page.
    middle.set(wide / 2, 0.5).sub(u.uMouth.value).normalize();
    spot(past, u.uAim.value).sub(u.uMouth.value).normalize().addScaledVector(middle, 0.9).normalize();
    const blow = hurried ? 0 : ramp(T.blow, T.blow + 0.12, t) * (1 - ramp(T.stop - 0.35, T.stop, t));
    u.uTime.value = t;
    u.uBlow.value = blow;
    u.uReach.value = size(t);
    u.uSwell.value = Math.log(size(t + dt) / size(t)) / dt;
    u.uScale.value = Math.max(0.16, size(t) / large);
    u.uFill.value = hurried ? 0 : (1 - 0.7 ** (dt * 60)) * ramp(T.blow, T.blow + 0.1, t) * (1 - ramp(T.show - 0.1, T.show + 0.1, t));
    u.uLift.value = 0.05 + 0.16 * ramp(T.clear, T.clear + 0.8, t);
    // It swells from just past the mouthpiece, then from the middle of the window.
    middle.set(wide / 2, 0.5);
    u.uHeart.value.copy(u.uMouth.value).addScaledVector(u.uAim.value, 0.24 * ramp(T.blow - 0.1, 1, t));
    u.uHeart.value.lerp(middle, ramp(0.8, 1.6, t));
    u.uFade.value = 0.9 * ramp(T.clear, T.clear + 0.6, t);
    u.uTear.value = 0.95 * ramp(T.clear - 0.1, T.end, t);
    const draw = ramp(0, 0.3, t) * (1 - ramp(0.5, 1.6, t));
    u.uGlow.value = draw;
    o.breathe(draw);
    step();
    if (t >= T.show) reveal();
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    // Two empty frames first, so the shaders are ready before the clock starts.
    if (warm < 2) {
      warm++;
      step();
      show();
      last = now;
      return;
    }
    // Keep real time on a slow device: bigger slices, never slow motion.
    const gap = Math.min(Math.max((now - last) / 1000, 0.001), GAP);
    last = now;
    const slices = Math.ceil(gap / STEP);
    for (let i = 0; i < slices; i++) advance(gap / slices);
    show();
    if (t >= T.end || (hurried && now - hurried > 1500)) dispose();
  };

  let hx = 0, hy = 0, held = false;
  const hand = (e: PointerEvent) => {
    const x = (e.clientX / w) * wide;
    const y = 1 - e.clientY / h;
    if (held) u.uHandGo.value.add(new THREE.Vector2(x - hx, y - hy).multiplyScalar(9)).clampLength(0, 1.6);
    u.uHand.value.set(x, y);
    [hx, hy, held] = [x, y, true];
  };

  /** They want to get on with it: show the page now and let the smoke go quickly. */
  const hurry = () => {
    if (hurried || gone) return;
    hurried = performance.now();
    t = Math.max(t, T.clear);
    reveal();
  };
  const lost = () => dispose();
  const signs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  // Browsers nudge the page a little on their own as it loads, so only a real scroll counts.
  const scrolled = () => { if (window.scrollY > 80) hurry(); };

  const dispose = () => {
    if (gone) return;
    gone = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", hand);
    signs.forEach((s) => window.removeEventListener(s, hurry));
    window.removeEventListener("scroll", scrolled);
    canvas.removeEventListener("webglcontextlost", lost);
    o.breathe(0);
    reveal();
    [vel, vel2, press, press2, spin, leak, dye, dye2].forEach((x) => x.dispose());
    Object.values(passes).forEach((m) => m.dispose());
    noise.dispose();
    quad.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };

  window.addEventListener("pointermove", hand, { passive: true });
  signs.forEach((s) => window.addEventListener(s, hurry, { passive: true }));
  window.addEventListener("scroll", scrolled, { passive: true });
  canvas.addEventListener("webglcontextlost", lost);
  raf = requestAnimationFrame(loop);
  return { hurry, dispose };
}
