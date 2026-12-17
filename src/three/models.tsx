import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ComponentType, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { ModelKind } from "../data/systems";
import {
  CARTON,
  SACK,
  UNIT_BOX,
  UNIT_GRAIN,
  bucketGeometry,
  flightGeometry,
  roundedBox,
  seeded,
  sprocketGeometry,
} from "./geometry";
import { MAT, ease, step, straightRoute, type V3 } from "./materials";
import { Belt, Box, GearMotor, Goods, GuideRail, Moving, OnLoop, Repeat, Rod, Rollers, Stand } from "./parts";

// Conceptual machines that explain a working principle. They are not drawings of
// specific Icon Conveyors products, and the site labels them that way.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const spread = (from: number, to: number, n: number) => range(n).map((i) => from + ((to - from) * i) / (n - 1));

export function Carton({ i }: { i: number }) {
  const s = [1, 0.82, 1.08][i % 3];
  return (
    <mesh
      geometry={CARTON}
      material={MAT.carton}
      position={[0, 0.23 * s, 0]}
      scale={[1, s, 0.92 + (i % 2) * 0.1]}
      rotation={[0, ((i % 4) - 1.5) * 0.05, 0]}
      castShadow
      receiveShadow
    />
  );
}

// ---------- belt conveyor, also used for the assembly sequence ----------
const PARTS = 6;

/** Sits `offset` away from its place until its turn in the assembly comes. */
function Part({ n, offset, build, children }: { n: number; offset: V3; build?: RefObject<number>; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!build || !ref.current) return;
    const away = 1 - ease(build.current * PARTS - n);
    ref.current.position.set(offset[0] * away, offset[1] * away, offset[2] * away);
  });
  return <group ref={ref}>{children}</group>;
}

export function BeltConveyor({
  length = 5.2,
  build,
  goods: loaded = true,
  speed: rate = 0.55,
}: {
  length?: number;
  build?: RefObject<number>;
  goods?: boolean;
  speed?: number;
}) {
  const W = 1;
  const H = 1.12;
  const R = 0.15;
  const speed = useRef(build ? 0 : rate);
  const goods = useRef<THREE.Group>(null);
  const idlers = useMemo(() => spread(-length / 2 + 0.6, length / 2 - 0.6, 6), [length]);
  const drums = useMemo(() => [-length / 2, length / 2], [length]);
  useFrame(() => {
    if (!build) return;
    const run = ease((build.current - 0.9) / 0.1);
    speed.current = run * rate;
    if (goods.current) {
      goods.current.visible = run > 0.02;
      goods.current.scale.setScalar(Math.max(run, 0.001));
    }
  });
  return (
    <group>
      <Part n={0} offset={[0, -0.55, 0]} build={build}>
        {[-length / 2 + 0.55, 0, length / 2 - 0.75].map((x) => (
          <Stand key={x} x={x} top={H - 0.3} width={W + 0.16} />
        ))}
      </Part>
      {[-1, 1].map((s) => (
        <Part key={s} n={1} offset={[0, 0.1, s * 1.15]} build={build}>
          <Box at={[0, H - 0.19, s * (W / 2 + 0.08)]} size={[length + 0.1, 0.24, 0.05]} mat={MAT.white} />
          <Box at={[0, H - 0.08, s * (W / 2 + 0.06)]} size={[length + 0.1, 0.025, 0.09]} mat={MAT.white} />
          <Box at={[0, H - 0.3, s * (W / 2 + 0.06)]} size={[length + 0.1, 0.025, 0.09]} mat={MAT.white} />
          {drums.map((x) => (
            <Rod key={x} at={[x, H - 0.175, s * (W / 2 + 0.115)]} r={0.085} len={0.05} mat={MAT.dark} />
          ))}
        </Part>
      ))}
      <Part n={2} offset={[0, 0.85, 0]} build={build}>
        <group position={[0, H - 0.026, 0]}>
          <Rollers xs={drums} width={W} radius={R} speed={speed} />
          <Rollers xs={idlers} width={W} radius={0.06} speed={speed} />
        </group>
      </Part>
      <Part n={3} offset={[0, 1.65, 0]} build={build}>
        <group position={[0, H, 0]}>
          <Belt length={length} width={W - 0.08} radius={R} speed={speed} />
        </group>
      </Part>
      <Part n={4} offset={[1.1, 0, 0.9]} build={build}>
        <GearMotor at={[length / 2, H - 0.175, W / 2 + 0.2]} />
      </Part>
      <Part n={5} offset={[0, 2.05, 0]} build={build}>
        <group position={[0, H, 0]}>
          <GuideRail length={length - 0.3} z={W / 2 + 0.03} />
          <GuideRail length={length - 0.3} z={-W / 2 - 0.03} />
        </group>
      </Part>
      {loaded && (
        <group ref={goods} position={[0, H, 0]}>
          <Goods count={4} length={length + 0.2} route={straightRoute(length + 0.2)} speed={speed}>
            {(i) => <Carton i={i} />}
          </Goods>
        </group>
      )}
    </group>
  );
}

// ---------- inclined cleated belt ----------
export function InclinedBelt() {
  const L = 5;
  const A = 0.44;
  const R = 0.14;
  const speed = 0.5;
  const top = (x: number) => 1.72 + Math.sin(A) * x - 0.42;
  return (
    <group>
      <group position={[0, 1.72, 0]} rotation={[0, 0, A]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[0, -0.14, s * 0.55]} size={[L + 0.15, 0.3, 0.05]} mat={MAT.white} />
            <Box at={[0, s < 0 ? 0.13 : 0.03, s * 0.55]} size={[L - 0.2, s < 0 ? 0.24 : 0.08, 0.02]} mat={MAT.steel} />
          </group>
        ))}
        <Belt length={L} width={0.96} radius={R} speed={speed} />
        <group position={[0, -R - 0.025, 0]}>
          <OnLoop
            geometry={UNIT_BOX}
            material={MAT.cleat}
            count={18}
            length={L}
            radius={R}
            speed={speed}
            lift={0.07}
            scale={[0.03, 0.12, 0.84]}
          />
        </group>
        <Goods count={4} length={L} route={straightRoute(L)} speed={speed}>
          {() => (
            <mesh geometry={SACK} material={MAT.sack} position={[0, 0.11, 0]} scale={0.82} castShadow receiveShadow />
          )}
        </Goods>
        <GearMotor at={[L / 2, -0.17, 0.62]} />
      </group>
      <Stand x={-1.5} top={top(-1.5)} width={1.16} />
      <Stand x={1.5} top={top(1.5)} width={1.16} />
      <Box at={[0, 0.34, 0.58]} size={[3.1, 0.07, 0.06]} mat={MAT.blue} />
      <Box at={[0, 0.34, -0.58]} size={[3.1, 0.07, 0.06]} mat={MAT.blue} />
    </group>
  );
}

// ---------- screw ----------
/** Trough with the near side left open, so the flight can be seen at work. */
function cutTrough(radius: number, length: number) {
  const n = 24;
  const from = -Math.PI / 2; // back edge, then down and forward
  const sweep = Math.PI * 0.64;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = from + (sweep * i) / n;
    const y = -Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    pos.push(-length / 2, y, z, length / 2, y, z);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function ScrewConveyor() {
  const L = 4.8;
  const R = 0.36;
  const TURNS = 9;
  const V = 0.4;
  const shaft = useRef<THREE.Group>(null);
  const flight = useMemo(() => flightGeometry(L - 0.1, 0.07, R - 0.035, TURNS), []);
  const trough = useMemo(
    () => cutTrough(R, L),
    []
  );
  const hopper = useMemo(() => new THREE.CylinderGeometry(0.72, 0.36, 0.6, 4, 1, true).rotateY(Math.PI / 4), []);
  const grains = useMemo(() => {
    const rnd = seeded(11);
    return range(260).map(() => {
      const a = (rnd() - 0.5) * 2.1;
      const r = R * (0.62 + rnd() * 0.3);
      return { x: rnd() * L, y: -Math.cos(a) * r, z: Math.sin(a) * r, s: 0.022 + rnd() * 0.022 };
    });
  }, []);
  useFrame((_, dt) => {
    if (shaft.current) shaft.current.rotation.x -= ((V * TURNS * Math.PI * 2) / (L - 0.1)) * step(dt);
  });
  return (
    <group>
      <group position={[0, 1.3, 0]}>
        <mesh geometry={trough} material={MAT.steel} castShadow receiveShadow />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[0, 0.13, s * R]} size={[L, 0.28, 0.018]} mat={s > 0 ? MAT.glass : MAT.steel} />
            <Box at={[0, 0.27, s * (R + 0.04)]} size={[L, 0.02, 0.09]} mat={MAT.steel} />
            <Box at={[s * (L / 2), 0, 0]} size={[0.03, 0.86, 0.92]} mat={MAT.white} />
            <Rod at={[s * (L / 2 + 0.06), 0, 0]} r={0.12} len={0.09} mat={MAT.dark} axis="x" />
          </group>
        ))}
        <group ref={shaft}>
          <Rod at={[0, 0, 0]} r={0.07} len={L + 0.2} mat={MAT.steel} axis="x" />
          <mesh geometry={flight} material={MAT.steel} castShadow receiveShadow />
        </group>
        <Moving
          geometry={UNIT_GRAIN}
          material={MAT.grain}
          count={grains.length}
          speed={V}
          shadow={false}
          place={(o, i, d) => {
            const g = grains[i];
            o.position.set(-L / 2 + ((g.x + d) % L), g.y, g.z);
            o.rotation.set(i, i * 0.7, 0);
            o.scale.setScalar(g.s);
          }}
        />
        <mesh geometry={hopper} material={MAT.steel} position={[-L / 2 + 0.62, 0.62, 0]} castShadow receiveShadow />
        <Box at={[L / 2 - 0.36, -0.56, 0]} size={[0.34, 0.5, 0.34]} mat={MAT.white} />
        <GearMotor at={[L / 2 + 0.16, 0, 0]} rot={[0, Math.PI / 2, 0]} />
      </group>
      <Stand x={-1.6} top={0.96} width={0.8} />
      <Stand x={1.2} top={0.96} width={0.8} />
    </group>
  );
}

// ---------- roller ----------
export function RollerConveyor({ length: L = 5.2, goods = true, speed = 0.5 }: { length?: number; goods?: boolean; speed?: number }) {
  const xs = useMemo(() => spread(-L / 2 + 0.12, L / 2 - 0.12, Math.round(L * 4.8)), [L]);
  return (
    <group>
      <group position={[0, 1.05, 0]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[0, -0.07, s * 0.58]} size={[L, 0.2, 0.045]} mat={MAT.blue} />
            <Box at={[0, 0.02, s * 0.6]} size={[L, 0.022, 0.08]} mat={MAT.blue} />
          </group>
        ))}
        <Rollers xs={xs} width={1.1} radius={0.075} speed={speed} />
        <GuideRail length={L - 0.3} z={-0.62} y={0.3} />
        {goods && (
          <Goods count={4} length={L} route={straightRoute(L)} speed={speed}>
            {(i) => <Carton i={i} />}
          </Goods>
        )}
      </group>
      {spread(-L / 2 + 0.6, L / 2 - 0.6, Math.max(2, Math.round(L / 2))).map((x) => (
        <Stand key={x} x={x} top={0.88} width={1.2} />
      ))}
    </group>
  );
}

// ---------- slat chain ----------
const BOTTLE: [number, number][] = [
  [0, 0], [0.14, 0], [0.15, 0.02], [0.15, 0.32], [0.13, 0.4], [0.06, 0.49], [0.055, 0.56], [0.07, 0.57], [0.07, 0.63], [0, 0.63],
];
function SlatChain() {
  const L = 4.7;
  const R = 0.24;
  const speed = 0.42;
  const COUNT = 48;
  const sprocket = useMemo(() => sprocketGeometry(R + 0.03, 14, 0.05), []);
  const bottle = useMemo(() => new THREE.LatheGeometry(BOTTLE.map(([x, y]) => new THREE.Vector2(x, y)), 20), []);
  const wheels = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    wheels.current?.children.forEach((c) => {
      c.rotation.z -= (speed / R) * step(dt);
    });
  });
  return (
    <group>
      <group position={[0, 1.1 - R, 0]}>
        <OnLoop
          geometry={UNIT_BOX}
          material={MAT.steel}
          count={COUNT}
          length={L}
          radius={R}
          speed={speed}
          lift={0.045}
          scale={[0.2, 0.025, 0.86]}
        />
        {[-0.3, 0.3].map((z) => (
          <OnLoop
            key={z}
            geometry={UNIT_BOX}
            material={MAT.dark}
            count={COUNT * 2}
            length={L}
            radius={R}
            speed={speed}
            scale={[0.075, 0.05, 0.05]}
            z={z}
          />
        ))}
        <group ref={wheels}>
          {[-1, 1].flatMap((e) =>
            [-0.3, 0.3].map((z) => (
              <mesh key={`${e}${z}`} geometry={sprocket} material={MAT.amber} position={[(e * L) / 2, 0, z]} castShadow />
            ))
          )}
        </group>
        {[-1, 1].map((e) => (
          <Rod key={e} at={[(e * L) / 2, 0, 0]} r={0.045} len={1.2} mat={MAT.steel} />
        ))}
        {[-1, 1].map((s) => (
          <Box key={s} at={[0, -0.02, s * 0.52]} size={[L - 0.5, 0.3, 0.04]} mat={MAT.white} />
        ))}
        <GearMotor at={[L / 2, 0, 0.6]} />
        <group position={[0, R + 0.06, 0]}>
          <GuideRail length={L - 0.6} z={0.48} y={0.3} />
          <GuideRail length={L - 0.6} z={-0.48} y={0.3} />
          <Goods count={9} length={L} route={straightRoute(L)} speed={speed}>
            {() => <mesh geometry={bottle} material={MAT.red} castShadow receiveShadow />}
          </Goods>
        </group>
      </group>
      {[-1.6, 0, 1.6].map((x) => (
        <Stand key={x} x={x} top={0.72} width={1.04} mat={MAT.steel} />
      ))}
    </group>
  );
}

// ---------- bucket elevator ----------
const TOWER_POSTS = [-0.66, 0.66].flatMap((x) =>
  [-0.42, 0.42].map((z) => ({ at: [x, 2.42, z] as V3, size: [0.07, 4.14, 0.07] as V3 }))
);
const TOWER_BANDS = [1.2, 2.2, 3.2].flatMap((y) => [
  { at: [0, y, -0.42] as V3, size: [1.32, 0.05, 0.05] as V3 },
  { at: [0, y, 0.42] as V3, size: [1.32, 0.05, 0.05] as V3 },
  { at: [-0.66, y, 0] as V3, size: [0.05, 0.05, 0.84] as V3 },
  { at: [0.66, y, 0] as V3, size: [0.05, 0.05, 0.84] as V3 },
]);
function BucketElevator() {
  const L = 3.2;
  const R = 0.28;
  const speed = 0.6;
  const COUNT = 18;
  const bucket = useMemo(() => bucketGeometry(0.56), []);
  const load = useMemo(() => new THREE.SphereGeometry(1, 12, 8), []);
  const inlet = useMemo(() => new THREE.CylinderGeometry(0.6, 0.26, 0.5, 4, 1, true).rotateY(Math.PI / 4), []);
  return (
    <group>
      <group position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <group position={[0, R + 0.025, 0]}>
          <Belt length={L} width={0.58} radius={R} speed={speed} color="black" />
        </group>
        <OnLoop geometry={bucket} material={MAT.steel} count={COUNT} length={L} radius={R} speed={speed} lift={0.025} />
        <OnLoop
          geometry={load}
          material={MAT.grain}
          count={COUNT}
          length={L}
          radius={R}
          speed={speed}
          lift={0.13}
          scale={[0.12, 0.085, 0.25]}
          topOnly
        />
        <Rod at={[-L / 2, 0, 0]} r={R - 0.01} len={0.6} mat={MAT.dark} />
        <Rod at={[L / 2, 0, 0]} r={R - 0.01} len={0.6} mat={MAT.dark} />
        <Rod at={[L / 2, 0, 0]} r={0.05} len={1.1} mat={MAT.steel} />
      </group>
      <Repeat geometry={UNIT_BOX} material={MAT.blue} items={TOWER_POSTS} />
      <Repeat geometry={UNIT_BOX} material={MAT.blue} items={TOWER_BANDS} />
      <mesh geometry={UNIT_BOX} material={MAT.glass} position={[0, 2.42, 0]} scale={[1.3, 4.1, 0.82]} />
      <Box at={[0, 0.2, 0]} size={[1.5, 0.4, 1]} mat={MAT.white} />
      <Box at={[0, 4.52, 0]} size={[1.42, 0.1, 0.94]} mat={MAT.white} />
      {/* receiving bin */}
      {[-0.36, 0.36].map((z) => (
        <Box key={z} at={[1.75, 0.35, z]} size={[0.9, 0.7, 0.03]} mat={MAT.blue} />
      ))}
      {[1.31, 2.19].map((x) => (
        <Box key={x} at={[x, 0.35, 0]} size={[0.03, 0.7, 0.72]} mat={MAT.blue} />
      ))}
      <Box at={[1.75, 0.5, 0]} size={[0.85, 0.06, 0.69]} mat={MAT.grain} />
      <Box at={[0.98, 3.42, 0]} size={[0.72, 0.06, 0.5]} rot={[0, 0, -0.75]} mat={MAT.steel} />
      <Box at={[0.98, 3.56, 0.26]} size={[0.72, 0.3, 0.02]} rot={[0, 0, -0.75]} mat={MAT.steel} />
      <Box at={[0.98, 3.56, -0.26]} size={[0.72, 0.3, 0.02]} rot={[0, 0, -0.75]} mat={MAT.steel} />
      <mesh geometry={inlet} material={MAT.steel} position={[-1, 1.02, 0]} castShadow receiveShadow />
      <Box at={[-0.86, 0.66, 0]} size={[0.5, 0.34, 0.36]} rot={[0, 0, -0.6]} mat={MAT.steel} />
      <GearMotor at={[0, 3.8, 0.56]} />
      <Moving
        geometry={UNIT_GRAIN}
        material={MAT.grain}
        count={110}
        speed={1.1}
        shadow={false}
        place={(o, i, d) => {
          const t = (d + i * 0.0253) % 2.8;
          const slide = Math.min(t, 0.75);
          const fall = Math.max(0, t - 0.75);
          o.position.set(0.74 + slide * 0.73 + fall * (0.14 + (i % 5) * 0.05), 3.74 - slide * 0.68 - fall * fall * 0.75, Math.sin(i * 7.1) * 0.16);
          o.scale.setScalar(o.position.y < 0.52 ? 0 : 0.032);
        }}
      />
    </group>
  );
}

// ---------- bagging ----------
function BaggingMachine() {
  const L = 4.6;
  const CYCLE = 6;
  const bag = useRef<THREE.Group>(null);
  const stream = useRef(0);
  const speed = useRef(0);
  const clock = useRef(2);
  const bagGeo = useMemo(() => roundedBox(0.62, 1, 0.4, 0.1), []);
  const hopper = useMemo(() => new THREE.CylinderGeometry(0.95, 0.3, 0.85, 4, 1, true).rotateY(Math.PI / 4), []);
  const spout = useMemo(() => new THREE.CylinderGeometry(0.2, 0.15, 0.34, 20, 1, true), []);
  useFrame((_, dt) => {
    clock.current = (clock.current + step(dt)) % CYCLE;
    const t = clock.current / CYCLE;
    const span = (a: number, b: number) => {
      const v = Math.min(1, Math.max(0, (t - a) / (b - a)));
      return v * v * (3 - 2 * v);
    };
    const arrive = span(0, 0.24);
    const fill = span(0.28, 0.66);
    const leave = span(0.74, 1);
    speed.current = t < 0.24 || t > 0.74 ? 1.2 : 0;
    stream.current = t > 0.28 && t < 0.64 ? 1 : 0;
    if (bag.current) {
      bag.current.position.x = -L / 2 + 0.3 + (arrive + leave) * (L / 2 - 0.3);
      bag.current.scale.set(0.82 + fill * 0.18, 0.5 + fill * 0.36, 0.62 + fill * 0.38);
    }
  });
  return (
    <group>
      <group position={[0, 0.62, 0]}>
        <Belt length={L} width={0.7} radius={0.12} speed={speed} color="black" />
        {[-1, 1].map((s) => (
          <Box key={s} at={[0, -0.14, s * 0.41]} size={[L + 0.1, 0.22, 0.05]} mat={MAT.white} />
        ))}
        <GearMotor at={[L / 2, -0.14, 0.46]} scale={0.8} />
        <group ref={bag}>
          <mesh geometry={bagGeo} material={MAT.sack} position={[0, 0.5, 0]} castShadow receiveShadow />
          <Box at={[0, 0.45, 0.2]} size={[0.4, 0.34, 0.012]} mat={MAT.blue} />
        </group>
      </group>
      {[-1.9, 1.9].map((x) => (
        <Stand key={x} x={x} top={0.4} width={0.82} />
      ))}
      {[-0.82, 0.82].flatMap((x) =>
        [-0.72, 0.72].map((z) => <Box key={`${x}${z}`} at={[x, 1.5, z]} size={[0.1, 3, 0.1]} mat={MAT.blue} />)
      )}
      {[-0.72, 0.72].map((z) => (
        <Box key={z} at={[0, 2.96, z]} size={[1.74, 0.1, 0.1]} mat={MAT.blue} />
      ))}
      {[-0.82, 0.82].map((x) => (
        <Box key={x} at={[x, 2.96, 0]} size={[0.1, 0.1, 1.5]} mat={MAT.blue} />
      ))}
      <mesh geometry={hopper} material={MAT.steel} position={[0, 3.2, 0]} castShadow receiveShadow />
      <Box at={[0, 2.46, 0]} size={[0.74, 0.62, 0.66]} mat={MAT.white} />
      <Rod at={[0.46, 2.46, 0]} r={0.07} len={0.2} mat={MAT.amber} axis="x" />
      <mesh geometry={spout} material={MAT.steel} position={[0, 1.99, 0]} castShadow />
      <Moving
        geometry={UNIT_GRAIN}
        material={MAT.grain}
        count={36}
        speed={1.6}
        shadow={false}
        place={(o, i, d) => {
          const t = (d + i * 0.02) % 0.72;
          o.position.set(Math.sin(i * 5.3) * 0.07, 1.9 - t, Math.cos(i * 3.7) * 0.07);
          o.scale.setScalar(stream.current * 0.03);
        }}
      />
      <Box at={[1.16, 1.75, 0.72]} size={[0.46, 0.62, 0.2]} mat={MAT.white} />
      <Box at={[1.16, 1.86, 0.826]} size={[0.32, 0.22, 0.01]} mat={MAT.screen} />
      <Rod at={[1.28, 1.58, 0.83]} r={0.035} len={0.04} mat={MAT.red} />
    </group>
  );
}

const MODELS: Record<ModelKind, ComponentType> = {
  belt: BeltConveyor,
  incline: InclinedBelt,
  screw: ScrewConveyor,
  roller: RollerConveyor,
  chain: SlatChain,
  bucket: BucketElevator,
  bagging: BaggingMachine,
};

export function Machine({ kind }: { kind: ModelKind }) {
  const Model = MODELS[kind];
  return <Model />;
}
