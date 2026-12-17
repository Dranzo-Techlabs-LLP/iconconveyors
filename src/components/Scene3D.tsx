import { useReducedMotion } from "framer-motion";
import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { StageState } from "../three/Stage";

// This file never imports three.js: the 3D code is only downloaded by the lazy
// scenes passed in as children, and only when one is about to scroll into view.

const posters = import.meta.glob("../assets/posters/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const posterUrl = (name: string) => posters[`../assets/posters/${name}.webp`];

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl !== undefined) return webgl;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

type Device = { lite: boolean; skip: boolean };
let device: Device | undefined;
function readDevice(): Device {
  if (device) return device;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 4;
  device = {
    lite: touch || cores <= 4 || memory <= 4,
    // Data saver on, or a very small device: the still picture is the better page.
    skip: Boolean(nav.connection?.saveData) || memory <= 1 || cores <= 2 || !hasWebGL(),
  };
  return device;
}

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Scene3D({
  poster,
  phonePoster,
  label,
  className = "",
  fit = "contain",
  priority = false,
  children,
}: {
  /** file name in src/assets/posters: shown while loading, and instead of 3D where it is unavailable */
  poster: string;
  phonePoster?: string;
  fit?: "contain" | "cover";
  priority?: boolean;
  label: string;
  className?: string;
  children: (stage: StageState) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;
  const [{ lite, skip }] = useState(readDevice);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || skip) return;
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        else if (lite) {
          // Phones give the memory back once a scene is far away.
          setNear(false);
          setReady(false);
        }
      },
      { rootMargin: lite ? "60% 0px" : "90% 0px" }
    );
    const onScreen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    nearby.observe(el);
    onScreen.observe(el);
    return () => {
      nearby.disconnect();
      onScreen.disconnect();
    };
  }, [lite, skip]);

  const onReady = useCallback(() => setReady(true), []);
  const onSlow = useCallback(() => setSlow(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  const url = posterUrl(poster);
  const live = near && !skip && !failed;

  return (
    <div ref={box} role="img" aria-label={label} data-live={live && ready} className={`relative ${className}`}>
      {url && (
        <picture>
          {phonePoster && <source media="(max-width: 1023px)" srcSet={posterUrl(phonePoster)} />}
          <img
            src={url}
            alt=""
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className={`absolute inset-0 size-full transition-opacity duration-700 ${
              fit === "cover" ? "object-cover object-right" : "object-contain"
            } ${live && ready ? "opacity-0" : "opacity-100"}`}
          />
        </picture>
      )}
      {live && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Guard onFail={onFail}>
            <Suspense fallback={null}>
              {children({ lite, still: reduced || slow, visible, onReady, onSlow })}
            </Suspense>
          </Guard>
        </div>
      )}
    </div>
  );
}
