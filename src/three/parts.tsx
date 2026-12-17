import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { UNIT_BOX, UNIT_ROLLER, beltGeometry, loopAt } from "./geometry";
import { BLACK, GREEN, MAT, ROLLER, slide, speedOf, step, type Route, type Speed, type V3 } from "./materials";

// ---------- primitives ----------
export function Box({ at, size, mat, rot }: { at: V3; size: V3; mat: THREE.Material; rot?: V3 }) {
  return (
    <mesh geometry={UNIT_BOX} material={mat} position={at} scale={size} rotation={rot} castShadow receiveShadow />
  );
}

export function Rod({
  at,
  r,
  len,
  mat,
  axis = "z",
}: {
  at: V3;
  r: number;
  len: number;
  mat: THREE.Material;
  axis?: "x" | "y" | "z";
}) {
  const rot: V3 = axis === "x" ? [0, Math.PI / 2, 0] : axis === "y" ? [Math.PI / 2, 0, 0] : [0, 0, 0];
  return (
    <mesh geometry={UNIT_ROLLER} material={mat} position={at} rotation={rot} scale={[r, r, len]} castShadow receiveShadow />
  );
}

/** Static repeated parts in a single draw call. */
export function Repeat({
  geometry,
  material,
  items,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: { at: V3; size?: V3; rot?: V3 }[];
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.at);
      o.scale.set(...(it.size ?? [1, 1, 1]));
      o.rotation.set(...(it.rot ?? [0, 0, 0]));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow receiveShadow />;
}

/** Moving repeated parts: `place` positions item `i` at travelled distance `d`. */
export function Moving({
  geometry,
  material,
  count,
  speed,
  place,
  shadow = true,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  count: number;
  speed: Speed;
  place: (o: THREE.Object3D, i: number, d: number) => void;
  shadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dist = useRef(0);
  const dummy = useRef<THREE.Object3D>(null);
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const o = (dummy.current ??= new THREE.Object3D());
    dist.current += speedOf(speed) * step(dt);
    for (let i = 0; i < count; i++) {
      place(o, i, dist.current);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geometry, material, count]} castShadow={shadow} receiveShadow frustumCulled={false} />
  );
}

/** Items riding a belt or chain loop at an even pitch. */
export function OnLoop(p: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  count: number;
  length: number;
  radius: number;
  speed: Speed;
  lift?: number;
  scale?: V3;
  z?: number;
  /** only draw on the loaded (top) run */
  topOnly?: boolean;
}) {
  const pitch = (2 * p.length + 2 * Math.PI * p.radius) / p.count;
  return (
    <Moving
      geometry={p.geometry}
      material={p.material}
      count={p.count}
      speed={p.speed}
      place={(o, i, d) => {
        const at = loopAt(d + i * pitch, p.length, p.radius);
        const lift = p.lift ?? 0;
        o.position.set(at.x - Math.sin(at.rot) * lift, at.y + Math.cos(at.rot) * lift, p.z ?? 0);
        o.rotation.set(0, 0, at.rot);
        if (p.topOnly && at.rot !== 0) o.scale.setScalar(0);
        else o.scale.set(...(p.scale ?? [1, 1, 1]));
      }}
    />
  );
}

// ---------- belts and rollers ----------
/** Belt loop. Its top surface sits at y = 0. */
export function Belt({
  length,
  width,
  radius,
  speed,
  color = "green",
}: {
  length: number;
  width: number;
  radius: number;
  speed: Speed;
  color?: "green" | "black";
}) {
  const T = 0.025;
  const ref = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const belt = useMemo(() => beltGeometry(length, radius, width, T, 1.5), [length, radius, width]);
  const map = useMemo(() => (color === "green" ? GREEN : BLACK).clone(), [color]);
  useFrame((_, dt) => {
    slide(ref.current?.material.map, (speedOf(speed) * step(dt)) / belt.unitsPerRepeat);
  });
  return (
    <mesh ref={ref} geometry={belt.geometry} position={[0, -radius - T, 0]} castShadow receiveShadow>
      <meshStandardMaterial map={map} roughness={0.88} metalness={0} envMapIntensity={0.55} />
    </mesh>
  );
}

/** A row of rollers. Their tops sit at y = 0. */
export function Rollers({ xs, width, radius, speed }: { xs: number[]; width: number; radius: number; speed: Speed }) {
  const ref = useRef<THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const map = useMemo(() => ROLLER.clone(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    xs.forEach((x, i) => {
      o.position.set(x, -radius, 0);
      o.scale.set(radius, radius, width);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [xs, width, radius]);
  useFrame((_, dt) => {
    // A roller turning on its own axis is the same picture as its surface sliding round.
    slide(ref.current?.material.map, (speedOf(speed) * step(dt)) / (2 * Math.PI * radius));
  });
  return (
    <instancedMesh ref={ref} args={[UNIT_ROLLER, undefined, xs.length]} castShadow receiveShadow>
      <meshStandardMaterial map={map} roughness={0.34} metalness={0.8} />
    </instancedMesh>
  );
}

// ---------- structure ----------
/** Braced support stand reaching from `top` to the floor at y = 0. */
export function Stand({ x, top, width, mat = MAT.blue }: { x: number; top: number; width: number; mat?: THREE.Material }) {
  const z = width / 2;
  return (
    <group position={[x, 0, 0]}>
      {[-z, z].map((s) => (
        <group key={s}>
          <Box at={[0, top / 2 + 0.03, s]} size={[0.1, top - 0.06, 0.07]} mat={mat} />
          <Rod at={[0, 0.05, s]} r={0.022} len={0.08} mat={MAT.steel} axis="y" />
          <Rod at={[0, 0.012, s]} r={0.085} len={0.024} mat={MAT.dark} axis="y" />
        </group>
      ))}
      <Box at={[0, top * 0.34, 0]} size={[0.06, 0.07, width]} mat={mat} />
      <Box at={[0, top - 0.06, 0]} size={[0.07, 0.07, width]} mat={mat} />
    </group>
  );
}

const FINS = Array.from({ length: 8 }, (_, i) => ({
  at: [0, 0, 0.34 + i * 0.052] as V3,
  size: [0.155, 0.155, 0.018] as V3,
}));

/** Geared motor; output shaft along z, body trailing behind. */
export function GearMotor({ at, scale = 1, rot }: { at: V3; scale?: number; rot?: V3 }) {
  return (
    <group position={at} rotation={rot} scale={scale}>
      <Box at={[0, 0, 0.12]} size={[0.28, 0.3, 0.26]} mat={MAT.motor} />
      <Rod at={[0, 0, 0.27]} r={0.16} len={0.05} mat={MAT.dark} />
      <Rod at={[0, 0, 0.52]} r={0.125} len={0.46} mat={MAT.motor} />
      <Repeat geometry={UNIT_ROLLER} material={MAT.motor} items={FINS} />
      <Rod at={[0, 0, 0.79]} r={0.15} len={0.1} mat={MAT.dark} />
      <Box at={[0, 0.17, 0.5]} size={[0.15, 0.09, 0.18]} mat={MAT.dark} />
      <Rod at={[0, 0, -0.05]} r={0.04} len={0.12} mat={MAT.steel} />
    </group>
  );
}

/** Guide rail on brackets along x, at height `y` above the carrying surface. */
export function GuideRail({ length, z, y = 0.24 }: { length: number; z: number; y?: number }) {
  const posts = useMemo(() => {
    const n = Math.max(2, Math.round(length / 1.1));
    return Array.from({ length: n }, (_, i) => ({
      at: [-length / 2 + 0.2 + ((length - 0.4) * i) / (n - 1), y / 2 - 0.04, z + Math.sign(z) * 0.05] as V3,
      size: [0.035, y + 0.08, 0.03] as V3,
    }));
  }, [length, z, y]);
  return (
    <group>
      <Rod at={[0, y, z]} r={0.02} len={length} mat={MAT.steel} axis="x" />
      <Repeat geometry={UNIT_BOX} material={MAT.dark} items={posts} />
    </group>
  );
}

/** Evenly spaced goods following a route of the given total length. */
export function Goods({
  count,
  length,
  route,
  speed,
  children,
}: {
  count: number;
  length: number;
  route: Route;
  speed: Speed;
  children: (i: number) => ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const dist = useRef(0);
  useFrame((_, dt) => {
    dist.current += speedOf(speed) * step(dt);
    group.current?.children.forEach((c, i) => {
      const p = route((dist.current + (i * length) / count) % length);
      c.position.set(p.x, p.y, 0);
      c.rotation.z = p.rot;
      c.scale.setScalar(Math.max(p.scale, 0.0001));
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: count }, (_, i) => (
        <group key={i}>{children(i)}</group>
      ))}
    </group>
  );
}
