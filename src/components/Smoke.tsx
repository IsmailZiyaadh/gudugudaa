"use client";

import { useEffect, useRef } from "react";

/** Where the coals sit in pipe.webp, as a share of its width and height. */
const COALS = { x: 0.57, y: 0.03 };

type Puff = {
  tx: number; ty: number; // where it settles in the word
  bend: number; size: number; seed: number;
  born: number; rise: number; stay: number; fade: number;
  ox: number; oy: number; vx: number; vy: number; // pushed off course by a breath
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const soft = (t: number) => t * t * (3 - 2 * t);

function dot(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${rgb},1)`);
  f.addColorStop(0.3, `rgba(${rgb},.5)`);
  f.addColorStop(0.65, `rgba(${rgb},.12)`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = f;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/**
 * Smoke that leaves the coals of the pipe beside it and writes the word in
 * [data-smoke]. Moving across it blows it about, and it drifts back.
 */
export function Smoke() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const room = canvas.parentElement!;
    const word = room.querySelector<HTMLElement>("[data-smoke]")!;
    const pipe = room.querySelector("img")!;
    const g = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [white, ember] = [dot("255,250,240"), dot("255,150,60")];

    let puffs: Puff[] = [];
    let from = { x: 0, y: 0 };
    let w = 0, h = 0, em = 0, raf = 0, clock = 0, last = 0, dead = false, seen = true;

    /** Points spread evenly through the letters, in page pixels. */
    const letters = (box: DOMRect, home: DOMRect) => {
      const text = word.dataset.smoke!;
      const family = getComputedStyle(word).fontFamily;
      const c = document.createElement("canvas");
      const k = c.getContext("2d", { willReadFrequently: true })!;
      k.font = `800 100px ${family}`;
      const m = k.measureText(text);
      const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      em = 94 * Math.min(box.width / m.width, box.height / tall);
      c.width = Math.ceil(box.width);
      c.height = Math.ceil(box.height);
      k.font = `800 ${em}px ${family}`;
      k.fillText(text, 0, box.height - em * 0.02);
      const data = k.getImageData(0, 0, c.width, c.height).data;
      const step = Math.max(2.6, em * 0.021);
      const out: [number, number][] = [];
      for (let y = step / 2; y < c.height; y += step)
        for (let x = step / 2; x < c.width; x += step)
          if (data[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 128)
            out.push([x + box.left - home.left + rand(-0.4, 0.4) * step, y + box.top - home.top + rand(-0.4, 0.4) * step]);
      return out;
    };

    const again = (p: Puff, now: number) => {
      p.born = now;
      p.rise = rand(2, 3.4);
      p.stay = rand(5, 13);
      p.fade = rand(1.4, 2.6);
      p.bend = rand(-1, 1);
      p.ox = p.oy = p.vx = p.vy = 0;
    };

    const layout = () => {
      const home = room.getBoundingClientRect();
      const box = word.getBoundingClientRect();
      if (!home.width || !box.width) return;
      w = home.width;
      h = home.height;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = pipe.getBoundingClientRect();
      from = { x: p.left - home.left + p.width * COALS.x, y: p.top - home.top + p.height * COALS.y };
      const old = puffs;
      puffs = letters(box, home).map(([tx, ty], i) => {
        const p: Puff = old[i] ?? { seed: Math.random(), size: 0.035 + Math.random() ** 3 * 0.13, ox: 0, oy: 0, vx: 0, vy: 0 } as Puff;
        p.tx = tx;
        p.ty = ty;
        if (!old[i]) { again(p, clock + rand(0, 2.8)); p.stay = rand(0.3, 13); }
        return p;
      });
      if (still) draw();
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);
      for (const p of puffs) {
        const age = clock - p.born;
        if (age < 0 && !still) continue;
        const a = still ? 1 : soft(Math.min(1, age / p.rise));
        const out = still ? 0 : Math.min(1, Math.max(0, (age - p.rise - p.stay) / p.fade));
        // Up off the coals first, then across to its place in the word.
        const upX = from.x + p.bend * em * 0.16;
        const upY = Math.min(from.y, p.ty) - em * (0.12 + p.seed * 0.16);
        const b = 1 - a;
        const curl = Math.sin(a * Math.PI) * em * 0.07;
        const x = b * b * from.x + 2 * b * a * upX + a * a * p.tx
          + Math.sin(clock * 1.3 + p.seed * 40 + a * 5) * (curl + em * 0.007) + p.ox + out * em * 0.12 * p.bend;
        const y = b * b * from.y + 2 * b * a * upY + a * a * p.ty
          + Math.cos(clock * 1.1 + p.seed * 60) * (curl * 0.6 + em * 0.007) + p.oy - out * em * 0.3;
        const lost = Math.min(1, Math.hypot(p.ox, p.oy) / (em * 0.9));
        const s = em * p.size * (0.7 + a * 0.5 + out * 1.4 + lost * 1.3);
        // Thick and thin patches wander through the word, as they do in real smoke.
        const patch = 0.62 + 0.38 * Math.sin(p.tx / em * 7 + clock * 0.55 + Math.sin(p.ty / em * 9 - clock * 0.4) * 1.6);
        // Big puffs stay faint and the small ones carry the shape.
        const body = 0.05 / (0.05 + p.size);
        const alpha = (still ? 1 : Math.min(1, age * 2)) * (0.1 + a * 0.62) * body * patch * (1 - out) * (1 - lost * 0.7);
        g.globalAlpha = alpha;
        g.drawImage(white, x - s, y - s, s * 2, s * 2);
        if (a < 0.14 && !still) {
          g.globalAlpha = (1 - a / 0.14) * 0.1;
          g.drawImage(ember, x - s, y - s, s * 2, s * 2);
        }
      }
      g.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = seen ? requestAnimationFrame(tick) : 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock += dt;
      const drag = Math.exp(-dt * 1.9);
      for (const p of puffs) {
        if (clock > p.born + p.rise + p.stay + p.fade) again(p, clock);
        if (!p.ox && !p.vx) continue;
        p.vx = (p.vx - p.ox * 2.6 * dt) * drag;
        p.vy = (p.vy - p.oy * 2.6 * dt) * drag;
        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
      }
      draw();
    };

    /** A breath: everything near the point is carried along and outward. */
    const blow = (x: number, y: number, dx: number, dy: number, reach: number, push: number) => {
      for (const p of puffs) {
        if (clock < p.born + p.rise * 0.7) continue;
        const ax = p.tx + p.ox - x, ay = p.ty + p.oy - y;
        const d = Math.hypot(ax, ay);
        if (d > reach) continue;
        const f = (1 - d / reach) ** 2 * (0.5 + p.seed);
        p.vx += (dx * 7 + (ax / (d || 1)) * push) * f;
        p.vy += (dy * 7 + (ay / (d || 1)) * push - push * 0.25) * f;
      }
    };
    let lx = 0, ly = 0, on = false;
    const spot = (e: PointerEvent) => {
      const r = room.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const move = (e: PointerEvent) => {
      const [x, y] = spot(e);
      const [dx, dy] = on ? [x - lx, y - ly] : [0, 0];
      [lx, ly, on] = [x, y, true];
      const speed = Math.min(1, Math.hypot(dx, dy) / 30);
      if (speed) blow(x, y, Math.max(-40, Math.min(40, dx)), Math.max(-40, Math.min(40, dy)), em * 0.34, em * 0.5 * speed);
    };
    const down = (e: PointerEvent) => {
      const [x, y] = spot(e);
      [lx, ly, on] = [x, y, true];
      blow(x, y, 0, 0, em * 0.9, em * 2.6);
    };
    const leave = () => { on = false; };

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    const ro = new ResizeObserver(layout);
    const family = getComputedStyle(word).fontFamily;
    Promise.allSettled([document.fonts.load(`800 100px ${family}`, "404"), pipe.decode()]).then(() => {
      if (dead) return;
      room.dataset.lit = "";
      ro.observe(room);
      if (still) return;
      io.observe(room);
      room.addEventListener("pointermove", move, { passive: true });
      room.addEventListener("pointerdown", down, { passive: true });
      room.addEventListener("pointerleave", leave);
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      room.removeEventListener("pointermove", move);
      room.removeEventListener("pointerdown", down);
      room.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className="lost-smoke" aria-hidden />;
}
