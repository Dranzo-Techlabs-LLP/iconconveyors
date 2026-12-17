import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import * as THREE from "three";
import { BeltConveyor } from "./models";
import Stage, { type StageState } from "./Stage";

const goal = new THREE.Vector3();

function Rig({ build }: { build: RefObject<number> }) {
  useFrame(({ camera, size }) => {
    const p = build.current;
    const aspect = size.width / size.height;
    // Start wide enough for the exploded view, close in as the parts come together.
    const spread = 1 - p * p * p;
    const distance = Math.max(8.6 + spread * 4.4, (7.4 + spread * 1.8) / (0.56 * aspect));
    const yaw = 0.95 - p * 0.42;
    const pitch = 0.3 + spread * 0.06;
    goal.set(
      Math.sin(yaw) * Math.cos(pitch) * distance,
      1.1 + spread * 0.55 + Math.sin(pitch) * distance,
      Math.cos(yaw) * Math.cos(pitch) * distance
    );
    camera.position.copy(goal);
    camera.lookAt(0, 0.8 + spread * 0.85, 0);
  });
  return null;
}

export default function AssemblyScene({ build, ...stage }: StageState & { build: RefObject<number> }) {
  return (
    <Stage {...stage} reach={5}>
      <Rig build={build} />
      <BeltConveyor build={build} />
    </Stage>
  );
}
