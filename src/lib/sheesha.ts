import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * The sheesha, turned on a virtual lathe. Colours follow liyelaa jehun, the
 * lacquer work of Thulhaadhoo: red, yellow and black, cut in bands.
 */

export const PARTS = ["coals", "bowl", "tray", "stem", "hose", "glass"] as const;
export type PartName = (typeof PARTS)[number];

export type Sheesha = {
  root: THREE.Group;
  parts: Record<PartName, THREE.Group>;
  bubbles: THREE.InstancedMesh;
  embers: THREE.MeshStandardMaterial;
  smokeOrigin: THREE.Object3D;
  /** The open end of the mouthpiece. Its y axis is the way a breath would leave it. */
  mouth: THREE.Object3D;
  dispose: () => void;
};

const RED = "#b5170f";
const YELLOW = "#f4b41a";
const BLACK = "#15110e";

/** Smooth a hand-drawn profile of [radius, y] points into a lathe outline. */
function turned(points: [number, number][], samples = 90, segments = 72) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal", 0.5,
  );
  return new THREE.LatheGeometry(
    curve.getPoints(samples).map((p) => new THREE.Vector2(Math.max(p.x, 0.0001), p.y)), segments,
  );
}

/** One face of a lit coal: charcoal and ash in the colour map, fire in the glow map. */
function coalTexture(face: "side" | "top") {
  let n = face === "side" ? 11 : 29;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const [skin, glow] = [0, 1].map(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    return c;
  });
  const a = skin.getContext("2d")!;
  const b = glow.getContext("2d")!;
  a.fillStyle = face === "side" ? "#241b17" : "#8f8780";
  a.fillRect(0, 0, 256, 256);
  b.fillStyle = "#000";
  b.fillRect(0, 0, 256, 256);
  if (face === "side") {
    const heat = b.createLinearGradient(0, 40, 0, 256);
    heat.addColorStop(0, "#000");
    heat.addColorStop(0.45, "#7a1600");
    heat.addColorStop(0.8, "#ff5a0a");
    heat.addColorStop(1, "#ffb02e");
    b.fillStyle = heat;
    b.fillRect(0, 0, 256, 256);
  }
  // Flakes of ash and char, which also block the glow behind them.
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 256;
    const y = face === "side" ? rnd() ** 1.5 * 256 : rnd() * 256;
    const r = 3 + rnd() * 13;
    const high = face === "top" ? 0.75 : 1 - y / 150;
    const shade = rnd() < high ? 120 + rnd() * 80 : 22 + rnd() * 22;
    for (const [g, col] of [[a, `rgba(${shade},${shade * 0.95},${shade * 0.9},.6)`], [b, "rgba(0,0,0,.42)"]] as const) {
      g.fillStyle = col;
      g.beginPath();
      for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k + i) * r * (0.6 + rnd() * 0.6), y + Math.sin(k + i) * r * (0.5 + rnd() * 0.5));
      g.fill();
    }
  }
  // Cracks where the fire shows through.
  b.lineCap = "round";
  for (let i = 0; i < (face === "side" ? 9 : 6); i++) {
    let x = rnd() * 256;
    let y = face === "side" ? 256 : rnd() * 256;
    let dir = face === "side" ? -Math.PI / 2 : rnd() * 6.28;
    for (let k = 0; k < 14; k++) {
      dir += (rnd() - 0.5) * 1.3;
      const nx = x + Math.cos(dir) * 15;
      const ny = y + Math.sin(dir) * 15;
      for (const [w, col] of [[9, "rgba(255,70,0,.35)"], [3 - k * 0.15, "#ffb347"]] as const) {
        b.strokeStyle = col;
        b.lineWidth = w;
        b.beginPath();
        b.moveTo(x, y);
        b.lineTo(nx, ny);
        b.stroke();
      }
      x = nx;
      y = ny;
    }
  }
  return [skin, glow].map((c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

/** Draws the carved lacquer: bands of petals, dots and lines on black. */
function lacquerTexture(seed: "stem" | "bowl") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = BLACK;
  g.fillRect(0, 0, 1024, 1024);

  const line = (y: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(0, y, 1024, h);
  };
  const petals = (y: number, h: number, n: number, col: string, inner: string) => {
    const w = 1024 / n;
    for (let i = 0; i < n; i++) {
      const x = i * w + w / 2;
      for (const [s, f] of [[1, col], [0.55, inner]] as const) {
        g.fillStyle = f;
        g.beginPath();
        g.moveTo(x, y + h / 2 - (h / 2) * s);
        g.quadraticCurveTo(x + (w / 2) * s, y + h / 2, x, y + h / 2 + (h / 2) * s);
        g.quadraticCurveTo(x - (w / 2) * s, y + h / 2, x, y + h / 2 - (h / 2) * s);
        g.fill();
      }
      g.fillStyle = col;
      for (const yy of [y + h * 0.16, y + h * 0.84]) {
        g.beginPath();
        g.arc(i * w, yy, h * 0.07, 0, 7);
        g.fill();
      }
    }
  };
  const scroll = (y: number, h: number, n: number, col: string) => {
    g.strokeStyle = col;
    g.lineWidth = h * 0.13;
    g.lineCap = "round";
    g.beginPath();
    for (let x = 0; x <= 1024; x += 4) {
      const yy = y + h / 2 + Math.sin((x / 1024) * Math.PI * 2 * n) * h * 0.3;
      if (x) g.lineTo(x, yy);
      else g.moveTo(x, yy);
    }
    g.stroke();
    g.fillStyle = col;
    for (let i = 0; i < n * 2; i++) {
      g.beginPath();
      g.arc(((i + 0.5) / (n * 2)) * 1024, y + h / 2 + (i % 2 ? -1 : 1) * -h * 0.24, h * 0.1, 0, 7);
      g.fill();
    }
  };

  if (seed === "stem") {
    for (let k = 0; k < 4; k++) {
      const y = k * 256;
      line(y, 40, RED);
      line(y + 40, 9, YELLOW);
      petals(y + 62, 84, 10, YELLOW, RED);
      line(y + 158, 9, YELLOW);
      scroll(y + 174, 52, 8, RED);
      line(y + 236, 9, YELLOW);
      line(y + 245, 11, RED);
    }
  } else {
    line(0, 1024, RED);
    line(300, 18, YELLOW);
    line(330, 330, BLACK);
    petals(370, 250, 9, YELLOW, RED);
    line(672, 18, YELLOW);
    scroll(740, 110, 10, YELLOW);
  }
  // The knife goes down through the black to reach each colour, so black stands proud.
  const cut = document.createElement("canvas");
  cut.width = cut.height = 1024;
  const k = cut.getContext("2d")!;
  k.filter = "invert(1) grayscale(1) blur(1.5px)";
  k.drawImage(c, 0, 0);
  return [c, cut].map((x, i) => {
    const t = new THREE.CanvasTexture(x);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (i === 0) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
}

/** Creased kitchen foil, as height. */
function foilTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  let n = 17;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const a = rnd() * 6.28;
    const l = 30 + rnd() * 130;
    const f = g.createLinearGradient(x, y, x + Math.sin(a) * 26, y - Math.cos(a) * 26);
    const up = rnd() < 0.5;
    f.addColorStop(0, up ? "rgba(255,255,255,.4)" : "rgba(0,0,0,.4)");
    f.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.lineTo(x + Math.cos(a) * l * 0.6 + Math.sin(a) * 34, y + Math.sin(a) * l * 0.6 - Math.cos(a) * 34);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

/** Braided cotton over the hose: colour, then height. */
function braidTexture() {
  return ["colour", "height"].map((kind) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = kind === "colour" ? "#1a0705" : "#000";
    g.fillRect(0, 0, 128, 128);
    for (let y = -1; y < 5; y++)
      for (let x = -1; x < 5; x++) {
        const odd = (x + y) & 1;
        g.save();
        g.translate(x * 32 + 16, y * 32 + 16);
        g.rotate(odd ? Math.PI / 4 : -Math.PI / 4);
        const f = g.createLinearGradient(0, -12, 0, 12);
        const [lit, dark] = kind === "height" ? ["#fff", "#333"] : (x + 2 * y) % 4 === 0 ? ["#f0b429", "#8a5a08"] : ["#a3190f", "#4d0a05"];
        f.addColorStop(0, dark);
        f.addColorStop(0.5, lit);
        f.addColorStop(1, dark);
        g.fillStyle = f;
        g.beginPath();
        g.roundRect(-21, -10.5, 42, 21, 9);
        g.fill();
        g.restore();
      }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(86, 3);
    t.anisotropy = 8;
    if (kind === "colour") t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

/** Press shallow flutes into the belly of the glass, the way cut bases are made. */
function fluted(geo: THREE.LatheGeometry, depth = 0.022, count = 18) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = Math.hypot(x, z);
    const reach = THREE.MathUtils.smoothstep(y, 0.12, 0.35) * (1 - THREE.MathUtils.smoothstep(y, 1.1, 1.5));
    const k = 1 - (reach * depth * Math.abs(Math.cos(Math.atan2(z, x) * count * 0.5)) ** 0.7) / Math.max(r, 0.1);
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSheesha(): Sheesha {
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

  const lacquer = (o: THREE.MeshPhysicalMaterialParameters) =>
    keep(new THREE.MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.9, clearcoatRoughness: 0.07, ...o }));

  const black = lacquer({ color: BLACK });
  const red = lacquer({ color: RED });
  const yellow = lacquer({ color: YELLOW });
  const [stemTex, stemCut] = lacquerTexture("stem").map(keep);
  const [bowlTex, bowlCut] = lacquerTexture("bowl").map(keep);
  const carved = lacquer({ map: stemTex, bumpMap: stemCut, bumpScale: 2.2 });
  const carvedBowl = lacquer({ map: bowlTex, bumpMap: bowlCut, bumpScale: 2.2 });
  const brass = keep(new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.17 }));
  const foil = keep(new THREE.MeshStandardMaterial({ color: "#e4e4e1", metalness: 1, roughness: 0.26, bumpMap: keep(foilTexture()), bumpScale: 5 }));
  // Glass in three layers: the far wall and near wall tint what is behind them,
  // and a third adds only reflections. It costs a fraction of true refraction.
  const tinted = (side: THREE.Side, opacity: number) => keep(new THREE.MeshPhysicalMaterial({
    color: "#0a6f64", roughness: 0.05, transparent: true, opacity, side, depthWrite: false, envMapIntensity: 1.2,
  }));
  const glassBack = tinted(THREE.BackSide, 0.55);
  const glassMat = tinted(THREE.FrontSide, 0.3);
  const shine = keep(new THREE.MeshPhysicalMaterial({
    color: "#000000", roughness: 0.03, ior: 1.7, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  }));
  const waterMat = keep(new THREE.MeshPhysicalMaterial({
    color: "#0a5c56", roughness: 0.08, transparent: true, opacity: 0.62, clearcoat: 1, depthWrite: false,
  }));
  const [braidSkin, braidHeight] = braidTexture().map(keep);
  const braid = keep(new THREE.MeshPhysicalMaterial({
    map: braidSkin, bumpMap: braidHeight, bumpScale: 3, roughness: 0.78, sheen: 0.6, sheenRoughness: 0.5, sheenColor: "#ffb58a",
  }));
  const [sideSkin, sideGlow] = coalTexture("side").map(keep);
  const [topSkin, topGlow] = coalTexture("top").map(keep);
  const embers = keep(new THREE.MeshStandardMaterial({
    map: sideSkin, emissive: "#ffffff", emissiveMap: sideGlow, emissiveIntensity: 1.6, roughness: 1,
  }));
  const ash = keep(new THREE.MeshStandardMaterial({
    map: topSkin, emissive: "#ffffff", emissiveMap: topGlow, emissiveIntensity: 1.2, roughness: 1,
  }));

  const root = new THREE.Group();
  const parts = Object.fromEntries(PARTS.map((n) => {
    const g = new THREE.Group();
    g.name = n;
    root.add(g);
    return [n, g];
  })) as Record<PartName, THREE.Group>;

  const add = (to: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, y = 0, order = 0) => {
    const m = new THREE.Mesh(keep(geo), mat);
    m.position.y = y;
    m.renderOrder = order;
    to.add(m);
    return m;
  };
  const ring = (to: THREE.Group, r: number, tube: number, y: number, mat: THREE.Material) => {
    const m = add(to, new THREE.TorusGeometry(r, tube, 20, 72), mat, y);
    m.rotation.x = Math.PI / 2;
    return m;
  };

  // Glass base. Local origin at its foot.
  const glassProfile: [number, number][] = [
    [0.02, 0.05], [0.62, 0.0], [0.8, 0.05], [0.93, 0.26], [0.97, 0.52], [0.86, 0.86],
    [0.6, 1.2], [0.38, 1.5], [0.3, 1.78], [0.31, 1.96], [0.37, 2.06],
  ];
  add(parts.glass, fluted(turned(glassProfile, 90, 216)), glassBack, 0, 1);
  const water: [number, number][] = [
    [0.02, 0.1], [0.6, 0.07], [0.76, 0.11], [0.88, 0.28], [0.915, 0.52], [0.83, 0.82], [0.8, 0.86],
  ];
  add(parts.glass, turned(water, 60), waterMat, 0, 2);
  const surface = add(parts.glass, new THREE.CircleGeometry(0.8, 64), waterMat, 0.86, 2);
  surface.rotation.x = -Math.PI / 2;
  const wall = fluted(turned(glassProfile, 90, 216));
  add(parts.glass, wall, glassMat, 0, 4);
  add(parts.glass, wall, shine, 0, 5);
  ring(parts.glass, 0.8, 0.035, 0.05, brass);
  ring(parts.glass, 0.36, 0.05, 2.04, brass);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dot = add(parts.glass, new THREE.SphereGeometry(0.052, 20, 16), yellow);
    dot.position.set(Math.cos(a) * 0.965, 0.52, Math.sin(a) * 0.965);
    dot.scale.set(1, 1.7, 1);
    const dot2 = add(parts.glass, new THREE.SphereGeometry(0.034, 16, 12), red);
    const b = a + Math.PI / 12;
    dot2.position.set(Math.cos(b) * 0.88, 0.82, Math.sin(b) * 0.88);
  }

  const bubbleGeo = keep(new THREE.SphereGeometry(1, 12, 10));
  const bubbleMat = keep(new THREE.MeshPhysicalMaterial({
    color: "#d8fff6", transparent: true, opacity: 0.55, roughness: 0, clearcoat: 1, depthWrite: false,
  }));
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, 46);
  bubbles.renderOrder = 3;
  bubbles.frustumCulled = false;
  parts.glass.add(bubbles);

  // Stem, carved. Its tail reaches down into the water.
  add(parts.stem, new THREE.CylinderGeometry(0.055, 0.055, 1.6, 24), brass, -0.78);
  add(parts.stem, turned([
    [0.2, 0], [0.36, 0.06], [0.4, 0.17], [0.3, 0.3], [0.17, 0.4], [0.15, 0.46],
  ]), red);
  ring(parts.stem, 0.17, 0.035, 0.47, yellow);
  add(parts.stem, turned([
    [0.14, 0.48], [0.25, 0.58], [0.33, 0.78], [0.3, 1.02], [0.18, 1.2], [0.14, 1.28],
  ]), carved);
  ring(parts.stem, 0.16, 0.035, 1.29, yellow);
  add(parts.stem, turned([[0.13, 1.3], [0.22, 1.36], [0.24, 1.44], [0.14, 1.54]], 40), red);
  add(parts.stem, turned([
    [0.13, 1.54], [0.16, 1.62], [0.2, 1.85], [0.17, 2.1], [0.12, 2.24],
  ]), carved);
  ring(parts.stem, 0.14, 0.03, 2.25, yellow);
  add(parts.stem, turned([[0.11, 2.26], [0.18, 2.34], [0.16, 2.44], [0.1, 2.5]], 40), black);
  // Two ports: one takes the hose, one is the release valve.
  for (const s of [1, -1]) {
    const port = add(parts.stem, new THREE.CylinderGeometry(0.07, 0.085, 0.3, 28), brass, 0.2);
    port.position.x = s * 0.46;
    port.rotation.z = s * -1.15;
    port.position.y = 0.24;
  }
  const knob = add(parts.stem, new THREE.SphereGeometry(0.1, 28, 20), yellow, 0.33);
  knob.position.x = -0.62;

  // Tray
  add(parts.tray, turned([
    [0.1, 0.02], [0.45, 0.0], [0.72, 0.03], [0.82, 0.1], [0.845, 0.15], [0.82, 0.155], [0.7, 0.075],
    [0.45, 0.045], [0.1, 0.055],
  ]), brass);
  ring(parts.tray, 0.835, 0.026, 0.152, red);
  add(parts.tray, turned([[0.1, 0.05], [0.17, 0.09], [0.16, 0.17], [0.09, 0.22]], 30), black);

  // Bowl, with a foil lid
  add(parts.bowl, turned([
    [0.1, 0], [0.15, 0.03], [0.14, 0.14], [0.2, 0.24], [0.36, 0.38], [0.42, 0.52], [0.41, 0.62], [0.37, 0.64],
  ]), carvedBowl);
  ring(parts.bowl, 0.13, 0.03, 0.02, yellow);
  add(parts.bowl, turned([
    [0.44, 0.55], [0.435, 0.63], [0.4, 0.665], [0.2, 0.672], [0.001, 0.675],
  ], 40), foil);
  const holeMat = keep(new THREE.MeshBasicMaterial({ color: "#1a1412" }));
  const holeGeo = keep(new THREE.CircleGeometry(0.012, 10));
  for (let r = 1; r <= 4; r++)
    for (let i = 0; i < r * 7; i++) {
      const a = (i / (r * 7)) * Math.PI * 2;
      const hole = new THREE.Mesh(holeGeo, holeMat);
      hole.position.set(Math.cos(a) * r * 0.08, 0.679, Math.sin(a) * r * 0.08);
      hole.rotation.x = -Math.PI / 2;
      parts.bowl.add(hole);
    }

  // Three coconut coals, dusted with ash
  const cube = keep(new RoundedBoxGeometry(0.2, 0.18, 0.2, 4, 0.022));
  ([[0, -0.17, 0.3], [0.16, 0.1, 1.1], [-0.16, 0.1, 2.1]] as const).forEach(([x, z, r]) => {
    // Box faces run +x, -x, +y, -y, +z, -z.
    const coal = new THREE.Mesh(cube, [embers, embers, ash, embers, embers, embers]);
    coal.position.set(x, 0.09, z);
    coal.rotation.y = r;
    parts.coals.add(coal);
  });
  const fire = new THREE.PointLight("#ff6a1a", 1.4, 1.6);
  fire.position.y = 0.08;
  parts.coals.add(fire);

  // Hose: leaves the port, loops round and comes to rest beside the base.
  const path = new THREE.CatmullRomCurve3([
    [0.58, 0.3, 0], [0.86, 0.42, 0.05], [1.22, 0.2, 0.3], [1.38, -0.55, 0.5], [1.18, -1.35, 0.72],
    [0.66, -1.82, 1.08], [0.05, -1.93, 1.26], [-0.62, -1.86, 1.2], [-1.12, -1.5, 0.98],
    [-1.36, -0.86, 0.84], [-1.42, -0.28, 0.76],
  ].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  add(parts.hose, new THREE.TubeGeometry(path, 260, 0.066, 28), braid);
  const handle = new THREE.Group();
  add(handle, turned([
    [0.06, 0], [0.09, 0.05], [0.075, 0.2], [0.085, 0.42], [0.06, 0.6], [0.055, 0.64],
  ], 50), carved);
  add(handle, new THREE.CylinderGeometry(0.03, 0.05, 0.3, 24), brass, 0.78);
  ring(handle, 0.066, 0.02, 0.02, yellow);
  ring(handle, 0.058, 0.018, 0.64, yellow);
  handle.position.copy(path.getPointAt(1));
  handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), path.getTangentAt(1));
  parts.hose.add(handle);
  const mouth = new THREE.Object3D();
  mouth.position.y = 0.94;
  handle.add(mouth);
  ring(parts.hose, 0.07, 0.025, 0, yellow).position.copy(path.getPointAt(0));

  const smokeOrigin = new THREE.Object3D();
  smokeOrigin.position.y = 0.3;
  parts.coals.add(smokeOrigin);

  // Let the solid parts shade one another.
  const clear = new Set<THREE.Material>([glassMat, glassBack, shine, waterMat, bubbleMat]);
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && !clear.has(o.material)) o.castShadow = o.receiveShadow = true;
  });

  return { root, parts, bubbles, embers, smokeOrigin, mouth, dispose: () => trash.forEach((t) => t.dispose()) };
}

/** Where each part sits when the pipe is whole, and once it has come apart. */
export const POSE: Record<PartName, { home: number; apart: number; tilt: number }> = {
  glass: { home: 0, apart: -4.3, tilt: 0.06 },
  hose: { home: 2.06, apart: 0.7, tilt: 0.1 },
  stem: { home: 2.06, apart: 3.0, tilt: 0 },
  tray: { home: 4.5, apart: 6.55, tilt: 0.34 },
  bowl: { home: 4.68, apart: 7.9, tilt: 0.2 },
  coals: { home: 5.36, apart: 9.6, tilt: 0.42 },
};
