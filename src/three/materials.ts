import type { RefObject } from "react";
import * as THREE from "three";
import { beltTexture, cartonTexture, rollerTexture } from "./geometry";

export type V3 = [number, number, number];
/** Fixed speed, or a ref when the machine starts and stops. */
export type Speed = number | RefObject<number>;
export const speedOf = (s: Speed) => (typeof s === "number" ? s : s.current);
/** Clamped, so returning from a background tab does not make everything jump. */
export const step = (dt: number) => Math.min(dt, 0.05);

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

// Painted white side frames, blue stands and green PVC belts: the finish seen
// across the company's own machine photographs and factory building.
export const MAT = {
  white: std({ color: "#eef1f4", roughness: 0.46, metalness: 0.08 }),
  blue: std({ color: "#1d52a0", roughness: 0.42, metalness: 0.15 }),
  steel: std({ color: "#c4ccd3", roughness: 0.3, metalness: 0.92, side: THREE.DoubleSide }),
  dark: std({ color: "#39434e", roughness: 0.48, metalness: 0.6 }),
  amber: std({ color: "#f3a01c", roughness: 0.5 }),
  motor: std({ color: "#2f4862", roughness: 0.5, metalness: 0.35 }),
  grain: std({ color: "#d9a441", roughness: 0.82 }),
  sack: std({ color: "#e9e4d8", roughness: 0.9 }),
  red: std({ color: "#d0342c", roughness: 0.45 }),
  cleat: std({ color: "#1b9560", roughness: 0.6 }),
  screen: std({ color: "#0d2033", emissive: "#2a8fd8", emissiveIntensity: 0.55, roughness: 0.3 }),
  carton: std({ map: cartonTexture(), roughness: 0.88 }),
  glass: std({
    color: "#9fc1e6",
    transparent: true,
    opacity: 0.16,
    roughness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  }),
};
export const GREEN = beltTexture("#157a4c", "rgba(7,52,32,.5)");
export const BLACK = beltTexture("#23282f", "rgba(130,145,160,.35)");
export const ROLLER = rollerTexture();

/** Slide a texture along: how belts and rollers are seen to move. */
export function slide(tex: THREE.Texture | null | undefined, by: number) {
  if (tex) tex.offset.x = (tex.offset.x - by) % 1;
}

export type Route = (d: number) => { x: number; y: number; rot: number; scale: number };

/** Goods grow in and out at the ends of a short machine instead of popping. */
export const straightRoute =
  (length: number, y = 0): Route =>
  (d) => {
    const edge = Math.min(d, length - d) / 0.35;
    return { x: -length / 2 + d, y, rot: 0, scale: Math.min(1, Math.max(0, edge)) };
  };

/** Ease-out, clamped to 0..1. */
export const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - c, 3);
};
