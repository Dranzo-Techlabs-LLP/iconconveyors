import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import * as THREE from "three";
import { systemByKind, type ModelKind } from "../data/systems";
import { Machine } from "./models";
import Stage, { type StageState } from "./Stage";

export type Turn = { yaw: number; velocity: number; touched: boolean };

// Width, height and vertical centre that the camera has to keep in frame.
const FRAME: Record<ModelKind, [number, number, number]> = {
  belt: [5.9, 2.3, 0.8],
  incline: [5.6, 3.8, 1.45],
  screw: [7.2, 2.9, 1.1],
  roller: [5.8, 2.4, 0.8],
  chain: [5.8, 2.5, 0.85],
  bucket: [4.4, 5.2, 2.25],
  bagging: [6, 4.5, 1.7],
};
/** Carry on turning for a moment after the hand lets go. */
function coast(t: Turn, dt: number) {
  t.yaw += t.velocity * dt;
  t.velocity *= Math.exp(-4 * dt);
}

const FOV = 28;
const v = new THREE.Vector3();

function Rig({
  kind,
  turn,
  pins,
  still,
}: {
  kind: ModelKind;
  turn: RefObject<Turn>;
  pins: RefObject<HTMLElement | null>;
  still: boolean;
}) {
  const [w, h, mid] = FRAME[kind];
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!still) return;
    // Nothing redraws by itself in still mode, so redraw while someone turns the model.
    const draw = () => invalidate();
    window.addEventListener("pointermove", draw);
    window.addEventListener("keydown", draw);
    return () => {
      window.removeEventListener("pointermove", draw);
      window.removeEventListener("keydown", draw);
    };
  }, [still, invalidate]);
  useFrame(({ camera, size, clock }, dt) => {
    const t = turn.current;
    coast(t, Math.min(dt, 0.05));
    const drift = t.touched || still ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.14;
    const yaw = t.yaw + drift;
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(h / (2 * tan), w / (2 * tan * (size.width / size.height))) * 1.1 + 0.6;
    const pitch = kind === "incline" || kind === "screw" ? 0.46 : 0.3;
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * distance,
      mid + Math.sin(pitch) * distance,
      Math.cos(yaw) * Math.cos(pitch) * distance
    );
    camera.lookAt(0, mid, 0);
    camera.updateMatrixWorld();
    // Keep the HTML markers on their parts.
    const els = pins.current?.children;
    if (!els) return;
    systemByKind(kind).parts.forEach((p, i) => {
      const el = els[i] as HTMLElement | undefined;
      if (!el) return;
      v.set(...p.at).project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}

export default function ModelScene({
  kind,
  turn,
  pins,
  ...stage
}: StageState & { kind: ModelKind; turn: RefObject<Turn>; pins: RefObject<HTMLElement | null> }) {
  return (
    <Stage {...stage} fov={FOV} reach={5}>
      <Rig kind={kind} turn={turn} pins={pins} still={stage.still} />
      <Machine key={kind} kind={kind} />
    </Stage>
  );
}
