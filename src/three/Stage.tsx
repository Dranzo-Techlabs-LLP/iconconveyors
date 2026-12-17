import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type StageState = {
  /** lighter shadows and resolution for phones and small machines */
  lite: boolean;
  /** draw one frame and stop: reduced motion, or a device that cannot keep up */
  still: boolean;
  /** false while scrolled out of view, which stops all rendering */
  visible: boolean;
  onReady: () => void;
  onSlow: () => void;
};

// Soft workshop light, generated on the device instead of downloading an HDR file.
function WorkshopLight() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const t = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return t;
  }, [gl]);
  return <primitive attach="environment" object={texture} />;
}

function Watch({ still, onReady, onSlow }: Pick<StageState, "still" | "onReady" | "onSlow">) {
  const invalidate = useThree((s) => s.invalidate);
  const seen = useRef(0);
  const sample = useRef({ frames: 0, time: 0, strikes: 0 });
  useFrame((state, dt) => {
    seen.current += 1;
    if (seen.current === 3) onReady();
    if (still) {
      if (seen.current < 4) invalidate();
      return;
    }
    // Judge speed only after start-up, and ignore gaps from tab switches.
    if (seen.current < 40 || dt > 0.4) return;
    const s = sample.current;
    s.frames += 1;
    s.time += dt;
    if (s.frames < 50) return;
    const average = s.time / s.frames;
    s.frames = 0;
    s.time = 0;
    if (average < 1 / 26) return;
    s.strikes += 1;
    if (s.strikes === 1) state.setDpr(1);
    else if (s.strikes === 2) state.setDpr(0.75);
    else onSlow();
  });
  return null;
}

export default function Stage({
  lite,
  still,
  visible,
  onReady,
  onSlow,
  fov = 30,
  reach = 7,
  children,
}: StageState & { fov?: number; reach?: number; children: ReactNode }) {
  return (
    <Canvas
      shadows
      dpr={lite ? [1, 1.6] : [1, 2]}
      frameloop={!visible ? "never" : still ? "demand" : "always"}
      camera={{ fov, near: 0.5, far: 60, position: [6, 4, 9] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      scene={{ environmentIntensity: 0.62 }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.02;
      }}
      aria-hidden
    >
      <WorkshopLight />
      <directionalLight
        position={[4.5, 8.5, 5.5]}
        intensity={2.1}
        color="#fff6e8"
        castShadow
        shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 0.5, 24]} />
      </directionalLight>
      <directionalLight position={[-6, 4, -5]} intensity={0.8} color="#cfe2ff" />
      {children}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.24} color="#0b2147" />
      </mesh>
      <Watch still={still} onReady={onReady} onSlow={onSlow} />
    </Canvas>
  );
}
