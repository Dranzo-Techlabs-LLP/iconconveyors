import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Everything on the site is modelled here in code: there are no downloaded 3D files.

export type LoopPoint = { x: number; y: number; rot: number };

/** Length of a belt or chain loop around two pulleys. */
export const loopLength = (length: number, radius: number) =>
  2 * length + 2 * Math.PI * radius;

/** Position on that loop at distance `s`. The top run travels towards +x. */
export function loopAt(s: number, length: number, radius: number): LoopPoint {
  const arc = Math.PI * radius;
  const total = 2 * length + 2 * arc;
  let d = ((s % total) + total) % total;
  const h = length / 2;
  if (d < length) return { x: -h + d, y: radius, rot: 0 };
  d -= length;
  if (d < arc) {
    const a = d / radius;
    return { x: h + radius * Math.sin(a), y: radius * Math.cos(a), rot: -a };
  }
  d -= arc;
  if (d < length) return { x: h - d, y: -radius, rot: -Math.PI };
  d -= length;
  const a = d / radius;
  return { x: -h - radius * Math.sin(a), y: -radius * Math.cos(a), rot: -Math.PI - a };
}

/** A closed belt with real thickness. `u` runs along the belt so a texture can travel. */
export function beltGeometry(length: number, radius: number, width: number, thick: number, tile: number) {
  const arc = Math.PI * radius;
  const total = loopLength(length, radius);
  const repeats = Math.max(1, Math.round(total / tile));
  const stops: number[] = [0];
  for (let i = 0; i <= 18; i++) stops.push(length + (arc * i) / 18);
  for (let i = 0; i <= 18; i++) stops.push(2 * length + arc + (arc * i) / 18);

  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const z = width / 2;
  for (const s of stops) {
    const p = loopAt(Math.min(s, total - 1e-5), length, radius);
    const nx = -Math.sin(p.rot);
    const ny = Math.cos(p.rot);
    const ox = p.x + nx * thick;
    const oy = p.y + ny * thick;
    const u = (s / total) * repeats;
    // outer pair, inner pair, then both edges (own vertices, so edges stay crisp)
    pos.push(ox, oy, -z, ox, oy, z, p.x, p.y, -z, p.x, p.y, z);
    nor.push(nx, ny, 0, nx, ny, 0, -nx, -ny, 0, -nx, -ny, 0);
    uv.push(u, 0, u, 1, u, 0, u, 1);
    pos.push(ox, oy, z, p.x, p.y, z, ox, oy, -z, p.x, p.y, -z);
    nor.push(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1);
    uv.push(u, 0.02, u, 0.02, u, 0.02, u, 0.02);
  }
  for (let i = 0; i < stops.length - 1; i++) {
    const a = i * 8;
    const b = a + 8;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
    idx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
    idx.push(a + 5, b + 5, a + 4, b + 5, b + 4, a + 4);
    idx.push(a + 7, a + 6, b + 7, b + 7, a + 6, b + 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return { geometry: g, unitsPerRepeat: total / repeats };
}

/** The flight of a screw conveyor, wound around the x axis. */
export function flightGeometry(length: number, inner: number, outer: number, turns: number) {
  const n = Math.round(turns * 36);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2;
    const x = -length / 2 + (length * i) / n;
    pos.push(x, Math.cos(a) * inner, Math.sin(a) * inner, x, Math.cos(a) * outer, Math.sin(a) * outer);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function sprocketGeometry(radius: number, teeth: number, depth: number) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const put = (r: number, t: number) => {
      const x = Math.cos(a + t * step) * r;
      const y = Math.sin(a + t * step) * r;
      if (i === 0 && t === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    };
    put(radius * 0.84, 0);
    put(radius * 0.84, 0.28);
    put(radius, 0.46);
    put(radius, 0.62);
    put(radius * 0.84, 0.8);
  }
  shape.closePath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * radius * 0.52, Math.sin(a) * radius * 0.52, radius * 0.14, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Elevator bucket: mounted on y = 0, mouth facing +x. */
export function bucketGeometry(width: number) {
  const s = new THREE.Shape();
  s.moveTo(0.13, 0);
  s.lineTo(-0.13, 0);
  s.lineTo(-0.1, 0.12);
  s.lineTo(0.08, 0.27);
  s.lineTo(0.13, 0.27);
  s.lineTo(0.09, 0.235);
  s.lineTo(-0.06, 0.1);
  s.lineTo(-0.06, 0.03);
  s.lineTo(0.13, 0.03);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
  g.translate(0, 0, -width / 2);
  return g;
}

export const roundedBox = (w: number, h: number, d: number, r: number) =>
  new RoundedBoxGeometry(w, h, d, 3, r);

// ---- unit shapes, scaled per part so they are only uploaded once ----
export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
/** Unit cylinder lying along z (the way rollers and shafts sit). */
export const UNIT_ROLLER = new THREE.CylinderGeometry(1, 1, 1, 28).rotateX(Math.PI / 2);
export const UNIT_GRAIN = new THREE.IcosahedronGeometry(1, 0);
export const CARTON = roundedBox(0.62, 0.46, 0.56, 0.018);
export const SACK = roundedBox(0.78, 0.2, 0.52, 0.09);

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d");
  if (ctx) draw(ctx);
  const t = new THREE.CanvasTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Small deterministic noise, so a render looks the same on every visit.
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export const beltTexture = (base: string, line: string) =>
  canvasTexture(256, 256, (c) => {
    const rnd = seeded(7);
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${rnd() * 0.05})`;
      c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 14, 1);
    }
    // finger splice: gives the eye something to follow on a plain belt
    c.strokeStyle = line;
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= 16; i++) c.lineTo(124 + (i % 2) * 14, i * 16);
    c.stroke();
    c.fillStyle = "rgba(0,0,0,.16)";
    c.fillRect(0, 0, 256, 5);
    c.fillRect(0, 251, 256, 5);
  });

export const rollerTexture = () =>
  canvasTexture(256, 32, (c) => {
    const rnd = seeded(21);
    c.fillStyle = "#cfd6dc";
    c.fillRect(0, 0, 256, 32);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = `rgba(${rnd() > 0.45 ? "255,255,255" : "70,84,98"},${0.06 + rnd() * 0.2})`;
      c.fillRect(rnd() * 256, 0, 1 + rnd() * 5, 32);
    }
  });

export const cartonTexture = () =>
  canvasTexture(256, 256, (c) => {
    const rnd = seeded(3);
    c.fillStyle = "#c69a66";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(88,56,22,${rnd() * 0.06})`;
      c.fillRect(0, rnd() * 256, 256, 1);
    }
    c.fillStyle = "rgba(236,214,178,.85)";
    c.fillRect(0, 110, 256, 36);
    c.fillStyle = "rgba(70,44,18,.22)";
    c.fillRect(0, 127, 256, 2);
  });
