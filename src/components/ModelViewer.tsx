import { lazy, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MoveHorizontal } from "lucide-react";
import { systemByKind, type ModelKind } from "../data/systems";
import type { Turn } from "../three/ModelScene";
import Scene3D from "./Scene3D";

const ModelScene = lazy(() => import("../three/ModelScene"));

/** Rotatable concept machine. The numbered markers match the parts list beside it. */
export default function ModelViewer({
  kind,
  active,
  onActive,
  className = "",
}: {
  kind: ModelKind;
  active: number;
  onActive: (i: number) => void;
  className?: string;
}) {
  const system = systemByKind(kind);
  const turn = useRef<Turn>({ yaw: 0.62, velocity: 0, touched: false });
  const pins = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; at: number } | null>(null);
  const [used, setUsed] = useState(false);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { x: e.clientX, at: e.timeStamp };
    turn.current.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const delta = (e.clientX - d.x) * -0.0085;
    const dt = Math.max(8, e.timeStamp - d.at) / 1000;
    turn.current.yaw += delta;
    turn.current.velocity = Math.max(-4, Math.min(4, delta / dt));
    turn.current.touched = true;
    drag.current = { x: e.clientX, at: e.timeStamp };
    if (!used) setUsed(true);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    // Held still before letting go: stay put instead of spinning on.
    if (d && e.timeStamp - d.at > 90) turn.current.velocity = 0;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    if (!dir || e.target !== e.currentTarget) return;
    e.preventDefault();
    turn.current.velocity = dir * 1.6;
    turn.current.touched = true;
    setUsed(true);
  };

  return (
    <div
      className={`turnable relative ${className}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      tabIndex={0}
      role="group"
      aria-label={`${system.name}, concept model. Use the left and right arrow keys to rotate it.`}
    >
      <Scene3D poster={`model-${kind}`} label={`Concept model of a ${system.name.toLowerCase()}`} className="peer size-full">
        {(stage) => <ModelScene {...stage} kind={kind} turn={turn} pins={pins} />}
      </Scene3D>
      <div ref={pins} className="pointer-events-none absolute inset-0 overflow-hidden">
        {system.parts.map((p, i) => (
          // Parked off-screen until the 3D scene places it, so the still picture stays clean.
          <div key={`${kind}-${p.name}`} className="absolute left-0 top-0" style={{ transform: "translate(-99px, -99px)" }}>
            <button
              type="button"
              onClick={() => onActive(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && onActive(i)}
              aria-label={`Part ${i + 1}: ${p.name}`}
              aria-pressed={i === active}
              className="group pointer-events-auto absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
            >
              <span
                className={`grid size-7 place-items-center rounded-full border-2 text-sm font-bold transition-colors ${
                  i === active
                    ? "border-white bg-accent-500 text-brand-950"
                    : "border-white bg-brand-900 text-white group-hover:bg-brand-500"
                }`}
              >
                {i + 1}
              </span>
            </button>
          </div>
        ))}
      </div>
      <p
        className={`pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 peer-data-[live=true]:flex items-center gap-2 whitespace-nowrap rounded-md bg-white/90 px-3 py-1.5 text-sm font-medium text-brand-900 transition-opacity duration-500 ${
          used ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden
      >
        <MoveHorizontal className="size-4" /> Drag to rotate
      </p>
    </div>
  );
}

/** The parts list that drives, and follows, the markers on the model. */
export function PartsList({ kind, active, onActive }: { kind: ModelKind; active: number; onActive: (i: number) => void }) {
  return (
    <ul>
      {systemByKind(kind).parts.map((p, i) => {
        const on = i === active;
        return (
          <li key={p.name} className="border-t border-steel-200 last:border-b">
            <button
              type="button"
              onClick={() => onActive(i)}
              aria-expanded={on}
              className="flex min-h-12 w-full items-center gap-3 py-2.5 text-left font-semibold text-brand-900"
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-sm transition-colors ${
                  on ? "bg-accent-500 text-brand-950" : "bg-steel-100 text-brand-900"
                }`}
              >
                {i + 1}
              </span>
              {p.name}
            </button>
            <div className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <p className="pb-3.5 pl-9 leading-relaxed text-steel-700">{p.text}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
