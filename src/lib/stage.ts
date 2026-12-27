import * as THREE from "three";
import { buildSheesha, PARTS, POSE } from "./sheesha";
import type { Spot } from "./opening";
import { studio } from "./studio";

type Key = { at: number; apart: number; y: number; dist: number; turn: number };

/**
 * One key per screen of the story. The half step is the moment the pipe comes
 * apart in full view, before the camera goes in for the first part.
 */
const KEYS: Key[] = [
  { at: 0, apart: 0, y: 2.82, dist: 12.4, turn: -0.35 },
  { at: 0.5, apart: 0.62, y: 2.95, dist: 21, turn: 0.2 },
  { at: 1, apart: 1, y: 9.72, dist: 3.5, turn: 0.5 },
  { at: 2, apart: 1, y: 8.24, dist: 3.9, turn: 0.9 },
  { at: 3, apart: 1, y: 6.6, dist: 5.2, turn: 1.3 },
  { at: 4, apart: 1, y: -0.05, dist: 8.7, turn: -0.1 },
  { at: 5, apart: 1, y: -3.2, dist: 6.2, turn: 0.4 },
  { at: 6, apart: 0, y: 2.82, dist: 12.4, turn: 0.35 },
];

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = THREE.MathUtils.lerp;

function pose(p: number) {
  const i = Math.max(0, KEYS.findLastIndex((k) => k.at <= p));
  const a = KEYS[i];
  const b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  const t = a === b ? 0 : ease((p - a.at) / (b.at - a.at));
  return {
    apart: mix(a.apart, b.apart, t),
    y: mix(a.y, b.y, t),
    // Distances multiply, so blend them that way or the zoom feels lopsided.
    dist: Math.exp(mix(Math.log(a.dist), Math.log(b.dist), t)),
    turn: mix(a.turn, b.turn, t),
  };
}

function puff() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const r = 8 + i * 2.5;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    const s = 36 + (i % 5) * 7;
    const f = g.createRadialGradient(x, y, 0, x, y, s);
    f.addColorStop(0, "rgba(255,255,255,.12)");
    f.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

export type Stage = {
  setProgress: (p: number) => void;
  setVisible: (v: boolean) => void;
  /** Draw on the pipe, 0 to 1: the coals flare and the water bubbles harder. */
  breathe: (level: number) => void;
  /** Where the mouthpiece, a point just past it, and the coals are on the canvas. */
  aim: () => { mouth: Spot; past: Spot; coals: Spot };
  dispose: () => void;
};

export function createStage(canvas: HTMLCanvasElement, opts: { still: boolean }): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio();
  const env = pmrem.fromEquirectangular(room).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight("#fff1dc", 2.4);
  key.position.set(-5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, near: 1, far: 30 });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const rim = new THREE.DirectionalLight("#ffd9a0", 2.2);
  rim.position.set(5, 3, -5);
  scene.add(key, rim);

  const pipe = buildSheesha();
  scene.add(pipe.root);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  const tex = puff();
  const smoke = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
    m.renderOrder = 6;
    m.userData.phase = i / 16;
    scene.add(m);
    return m;
  });

  let target = 0;
  let current = 0;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  let breath = 0;
  let fizz = 0;
  let stacked = false;
  let px = 0, py = 0, vx = 0, vy = 0, mx = 0, my = 0;
  const dummy = new THREE.Object3D();
  const origin = new THREE.Vector3();

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 800 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Matches the "stacked" media query in globals.css.
    stacked = w <= h || (w < 800 && h > 500);
    if (opts.still) draw();
  };

  const draw = () => {
    const k = pose(current);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // Stacked screens hold the pipe above the words, and let it fill the view while it comes apart.
    const burst = Math.sin(Math.PI * THREE.MathUtils.clamp(current, 0, 1)) ** 2;
    const narrow = stacked ? Math.max(1.95, 0.95 / camera.aspect) * mix(1, 0.62, burst) : Math.max(1, 1.65 / camera.aspect);
    // Slide the picture, not the object, so perspective stays true.
    if (stacked) camera.setViewOffset(w, h, 0, h * mix(0.2, -0.02, burst), w, h);
    else camera.setViewOffset(w, h, -w * 0.235, 0, w, h);

    PARTS.forEach((name, i) => {
      const g = pipe.parts[name];
      const p = POSE[name];
      // The top lets go first, the base last.
      const lag = i * 0.05;
      const t = THREE.MathUtils.clamp((k.apart - lag) / (1 - 0.25), 0, 1);
      const e = k.apart >= 1 ? 1 : ease(t);
      g.position.y = mix(p.home, p.apart, e);
      g.rotation.x = p.tilt * e;
      g.rotation.y = opts.still ? 0 : e * Math.sin(clock * 0.35 + i) * 0.22;
    });

    pipe.root.rotation.y = k.turn + px * 0.35 + (opts.still ? 0 : Math.sin(clock * 0.25) * 0.12);
    camera.position.set(0, k.y + k.dist * 0.11 - py * 0.25, k.dist * narrow);
    camera.lookAt(0, k.y, 0);

    pipe.embers.emissiveIntensity = 1.5 + Math.sin(clock * 1.9) * 0.35 + Math.sin(clock * 5.3) * 0.12 + breath * 3.2;

    pipe.root.updateMatrixWorld();
    pipe.smokeOrigin.getWorldPosition(origin);
    for (const s of smoke) {
      const t = (clock * 0.075 + s.userData.phase) % 1;
      const drift = Math.sin(s.userData.phase * 40 + clock * 0.4);
      s.position.set(origin.x + drift * t * 0.55 + t * 0.25, origin.y + t * 2.5, origin.z + Math.cos(s.userData.phase * 23) * t * 0.35);
      const size = 0.35 + t * 1.75;
      s.scale.set(size, size, 1);
      s.material.rotation = s.userData.phase * 6 + clock * 0.12;
      s.material.opacity = Math.min(t * 5, 1) * (1 - t) * 0.9;
    }

    for (let i = 0; i < pipe.bubbles.count; i++) {
      const seed = (i * 0.618) % 1;
      const t = ((clock + fizz) * (0.35 + seed * 0.3) + seed * 7) % 1;
      const r = 0.06 + seed * 0.3 * (0.4 + t);
      const a = i * 2.4 + clock * 0.6;
      dummy.position.set(Math.cos(a) * r, 0.42 + t * 0.43, Math.sin(a) * r);
      dummy.scale.setScalar(0.016 + seed * 0.034);
      dummy.updateMatrix();
      pipe.bubbles.setMatrixAt(i, dummy.matrix);
    }
    pipe.bubbles.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    fizz += dt * breath * 4;
    current += (target - current) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - current) < 0.0004) current = target;
    // A soft spring on the pointer, so the pipe has some weight.
    vx = (vx + (mx - px) * 60 * dt) * Math.exp(-dt * 9);
    vy = (vy + (my - py) * 60 * dt) * Math.exp(-dt * 9);
    px += vx * dt;
    py += vy * dt;
    draw();
  };

  const place = (o: THREE.Object3D, up = 0): Spot => {
    const p = o.localToWorld(new THREE.Vector3(0, up, 0)).project(camera);
    return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 };
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  if (opts.still) draw();
  else {
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
  }

  return {
    setProgress(p) {
      if (opts.still) {
        // Reduced motion: cut between finished views instead of travelling.
        const step = Math.round(p);
        if (step !== current) {
          current = step;
          draw();
        }
      } else target = p;
    },
    breathe(level) {
      breath = level;
    },
    aim: () => ({ mouth: place(pipe.mouth), past: place(pipe.mouth, 0.3), coals: place(pipe.smokeOrigin, -0.2) }),
    setVisible(v) {
      if (opts.still || v === visible) return;
      visible = v;
      if (v && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      smoke.forEach((s) => s.material.dispose());
      tex.dispose();
      env.dispose();
      room.dispose();
      pmrem.dispose();
      pipe.dispose();
      renderer.dispose();
    },
  };
}
