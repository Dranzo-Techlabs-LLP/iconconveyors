import { ArrowRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { SYSTEMS } from "../data/systems";
import { Link } from "../lib/router";
import ModelViewer, { PartsList } from "./ModelViewer";
import { SectionHead } from "./Reveal";

export default function Systems() {
  const [index, setIndex] = useState(0);
  const [part, setPart] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const system = SYSTEMS[index];

  const choose = (i: number) => {
    setIndex(i);
    setPart(0);
    const tab = tabs.current?.children[i] as HTMLElement | undefined;
    const strip = tabs.current;
    if (tab && strip) strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.clientWidth / 2, behavior: "smooth" });
  };
  const key = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + SYSTEMS.length) % SYSTEMS.length;
    choose(next);
    (tabs.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  return (
    <section id="systems" className="bg-white py-16 lg:py-28">
      <div className="wrap">
        <SectionHead
          lead="Seven ways to move material"
          text="Turn each machine, tap a number, and see what does the work. It helps to know the type before you ask for a price."
        />
      </div>

      <div className="wrap mt-8">
        <div
          ref={tabs}
          role="tablist"
          aria-label="Conveyor types"
          onKeyDown={key}
          className="no-scrollbar relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {SYSTEMS.map((s, i) => (
            <button
              key={s.kind}
              type="button"
              role="tab"
              id={`tab-${s.kind}`}
              aria-selected={i === index}
              aria-controls="system-panel"
              tabIndex={i === index ? 0 : -1}
              onClick={() => choose(i)}
              className={`chip ${i === index ? "chip-on" : "chip-off"}`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div
          id="system-panel"
          role="tabpanel"
          aria-labelledby={`tab-${system.kind}`}
          className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-12"
        >
          <div className="-mx-5 sm:mx-0 lg:col-span-8">
            <ModelViewer
              kind={system.kind}
              active={part}
              onActive={setPart}
              className="h-[22rem] overflow-hidden bg-gradient-to-b from-steel-50 to-steel-200 sm:h-[28rem] sm:rounded-lg lg:h-[37rem]"
            />
          </div>
          <div className="lg:col-span-4">
            <h3 className="h3 text-brand-900">{system.lead}</h3>
            <p className="mt-3 leading-relaxed text-steel-700">{system.principle}</p>
            <div className="mt-5">
              <PartsList kind={system.kind} active={part} onActive={setPart} />
            </div>
            <Link href={`/conveyors?type=${system.category}`} className="btn-solid group mt-6 w-full sm:w-auto">
              See {system.category.toLowerCase()} machines
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-steel-500">
              Concept models, drawn to explain the principle. The catalogue has product photographs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
