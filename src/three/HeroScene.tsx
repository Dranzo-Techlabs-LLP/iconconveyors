import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { SACK } from "./geometry";
import { MAT, type Route } from "./materials";
import { BeltConveyor, Carton, RollerConveyor } from "./models";
import { Belt, Box, GearMotor, Goods, Rod, Stand } from "./parts";
import Stage, { type StageState } from "./Stage";

// One continuous line: down an incline, through an inspection gate, on to rollers.
const SLOPE = 0.34;
const RAMP = 5.4;
const FLAT = 5.8;
const ROLL = 7.2;
const X0 = -3.35;
const rampTop = { x: X0 - Math.cos(SLOPE) * RAMP, y: 1.2 + Math.sin(SLOPE) * RAMP };
const TOTAL = RAMP + FLAT + ROLL;
const SPEED = 0.62;

const route: Route = (d) => {
  const edge = Math.min(1, Math.min(d, TOTAL - d) / 0.3);
  if (d < RAMP)
    return { x: rampTop.x + Math.cos(SLOPE) * d, y: rampTop.y - Math.sin(SLOPE) * d, rot: -SLOPE, scale: edge };
  const x = X0 + (d - RAMP);
  // level out over the first half metre, then settle on to the lower roller bed
  const tip = Math.min(1, (d - RAMP) / 0.45);
  const drop = Math.min(1, Math.max(0, (d - RAMP - FLAT) / 0.4));
  return { x, y: 1.2 - 0.08 * tip - 0.07 * drop, rot: -SLOPE * (1 - tip), scale: edge };
};

function Ramp() {
  const mid = { x: (rampTop.x + X0) / 2, y: (rampTop.y + 1.2) / 2 };
  return (
    <group>
      <group position={[mid.x, mid.y, 0]} rotation={[0, 0, -SLOPE]}>
        <Belt length={RAMP - 0.2} width={0.94} radius={0.15} speed={SPEED} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[0, -0.16, s * 0.56]} size={[RAMP, 0.28, 0.05]} mat={MAT.white} />
            <Box at={[0, 0.09, s * 0.56]} size={[RAMP - 0.1, 0.18, 0.02]} mat={MAT.steel} />
          </group>
        ))}
      </group>
      <Stand x={mid.x + 1.3} top={1.3} width={1.2} />
      <Stand x={mid.x - 1.2} top={2.2} width={1.2} />
      <GearMotor at={[X0 - 0.12, 1.02, 0.66]} />
    </group>
  );
}

/** Inspection gate over the belt with a stack light. */
function Gate() {
  return (
    <group position={[-0.2, 0, 0]}>
      {[-0.86, 0.86].map((z) => (
        <Box key={z} at={[0, 1.2, z]} size={[0.12, 2.4, 0.1]} mat={MAT.blue} />
      ))}
      <Box at={[0, 2.36, 0]} size={[0.16, 0.14, 1.84]} mat={MAT.blue} />
      <Box at={[0, 2.16, 0]} size={[0.34, 0.26, 0.5]} mat={MAT.white} />
      <Rod at={[0, 2.01, 0]} r={0.09} len={0.06} mat={MAT.screen} axis="y" />
      <Rod at={[0, 2.5, 0.7]} r={0.05} len={0.14} mat={MAT.cleat} axis="y" />
      <Rod at={[0, 2.64, 0.7]} r={0.05} len={0.14} mat={MAT.amber} axis="y" />
      <Rod at={[0, 2.78, 0.7]} r={0.05} len={0.14} mat={MAT.red} axis="y" />
      <Box at={[0.05, 1.5, 1]} size={[0.36, 0.5, 0.18]} mat={MAT.white} />
      <Box at={[0.05, 1.58, 1.095]} size={[0.26, 0.2, 0.01]} mat={MAT.screen} />
    </group>
  );
}

const look = new THREE.Vector3();
const goal = new THREE.Vector3();

function Rig({ progress }: { progress: RefObject<number> }) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  const started = useRef(false);
  useFrame(({ camera, size }, dt) => {
    const tall = size.width < 1024; // the picture sits below the text, not beside it
    const p = progress.current;
    const { x, y } = pointer.current;
    if (tall) {
      goal.set(9.6 - p * 1.5, 4.5 + p * 1.6, 9.2);
      look.set(0.6, 1.05, 0.1);
      // A wide, low frame (phone held sideways) needs more distance to fit the gate.
      goal.sub(look).multiplyScalar(Math.max(1, size.width / size.height / 1.75)).add(look);
    } else {
      // The line enters from the upper right and leaves towards the lower left.
      goal.set(11.2 + x * 0.5 - p * 2.4, 4.3 - y * 0.35 + p * 2.2, 8.9 - x * 0.3);
      look.set(-0.2 - p * 1.2, 1.75 - p * 0.5, 2.15);
    }
    if (started.current) {
      const k = 1 - Math.exp(-3.2 * Math.min(dt, 0.05));
      camera.position.lerp(goal, k);
    } else {
      camera.position.copy(goal);
      started.current = true;
    }
    camera.lookAt(look);
    // Slide the picture right so the line starts clear of the headline.
    const textEnd = Math.max(40, (size.width - 1280) / 2) + 610;
    const lineStart = size.width / 2 - 0.27 * size.height;
    const shift = tall ? 0 : Math.min(0.34, Math.max(0, (textEnd - lineStart) / size.width));
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, -shift * size.width, 0, size.width, size.height);
  });
  return null;
}

export default function HeroScene({ progress, ...stage }: StageState & { progress: RefObject<number> }) {
  return (
    <Stage {...stage} reach={10}>
      <Rig progress={progress} />
      <Ramp />
      <group position={[X0 + FLAT / 2, 0, 0]}>
        <BeltConveyor length={FLAT - 0.35} goods={false} speed={SPEED} />
      </group>
      <group position={[X0 + FLAT + ROLL / 2, 0, 0]}>
        <RollerConveyor length={ROLL} goods={false} speed={SPEED} />
      </group>
      <Gate />
      <Goods count={11} length={TOTAL} route={route} speed={SPEED}>
        {(i) =>
          i % 4 === 2 ? (
            <mesh geometry={SACK} material={MAT.sack} position={[0, 0.1, 0]} castShadow receiveShadow />
          ) : (
            <Carton i={i} />
          )
        }
      </Goods>
      {/* walkway marking painted on the floor */}
      {[-1.75, 1.75].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[7.4, 0.002, z]} receiveShadow>
          <planeGeometry args={[21, 0.09]} />
          <meshStandardMaterial color="#f3a01c" roughness={0.9} />
        </mesh>
      ))}
    </Stage>
  );
}
