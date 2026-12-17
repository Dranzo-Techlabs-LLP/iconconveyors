import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { lazy, useRef, useState } from "react";
import Scene3D from "./Scene3D";

const AssemblyScene = lazy(() => import("../three/AssemblyScene"));

const STEPS = [
  { title: "Support stands", text: "They set the working height and carry the load to the floor. Adjustable feet take up an uneven slab." },
  { title: "Side frames", text: "Two long members hold every shaft square. If they are true, the belt runs straight." },
  { title: "Pulleys and rollers", text: "The end pulleys turn the belt around. Rollers in between hold up the loaded run." },
  { title: "Belt", text: "PVC, rubber, modular or cleated. The material you move decides which one is right." },
  { title: "Drive", text: "A geared motor at the discharge end pulls the loaded side, so the belt stays in tension." },
  { title: "Guides, then load", text: "Rails keep the goods in line. The conveyor is run and checked, and then it goes to work." },
];

export default function Assembly() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const build = useRef(reduced ? 1 : 0);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });
  useMotionValueEvent(smooth, "change", (v) => {
    if (reduced) return;
    const p = Math.min(1, Math.max(0, (v - 0.04) / 0.86));
    build.current = p;
    setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
  });

  return (
    <section
      ref={ref}
      id="engineering"
      className={`relative bg-steel-100 ${reduced ? "" : "h-[300svh] lg:h-[420svh]"}`}
    >
      <div
        className={`flex flex-col overflow-clip ${
          reduced ? "py-20" : "sticky top-0 h-[100svh] pb-20 pt-20 short:justify-between short:pb-5 lg:pb-8 lg:pt-24 xl:pt-28"
        }`}
      >
        <div className="wrap relative z-10 lg:grid lg:grid-cols-12">
          <div className="short:max-w-[42%] lg:col-span-5">
            <h2 className="h2 text-brand-900 short:!text-2xl">How a belt conveyor goes together</h2>
            <p className="mt-3 hidden max-w-md text-lg leading-relaxed text-steel-700 sm:block short:hidden">
              Six assemblies, built in this order. Every one of them is sized to the job.
            </p>
          </div>
        </div>

        <div
          className={`relative w-full grow ${
            reduced ? "h-[45svh] flex-none lg:h-[60svh]" : "min-h-0 short:absolute short:inset-y-12 short:left-[42%] short:right-0 short:w-auto lg:absolute lg:inset-0 lg:left-[28%] lg:w-auto"
          }`}
        >
          <Scene3D
            poster="assembly"
            label="Illustration: the parts of a belt conveyor coming together"
            className="size-full"
          >
            {(stage) => <AssemblyScene {...stage} build={build} />}
          </Scene3D>
        </div>

        <div className="wrap relative z-10 lg:pointer-events-none lg:mt-auto">
          {/* Phones show the current step; larger screens and reduced motion show the full list. */}
          {!reduced && (
            <div className="lg:hidden" aria-hidden>
              <div className="flex gap-1.5 short:max-w-[40%]">
                {STEPS.map((s, i) => (
                  <span
                    key={s.title}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-belt-500" : "bg-steel-300"}`}
                  />
                ))}
              </div>
              <div className="mt-4 min-h-[7.5rem] short:mt-2 short:min-h-0 short:max-w-[40%]">
                <p className="h3 text-brand-900">
                  {step + 1}. {STEPS[step].title}
                </p>
                <p className="mt-1.5 leading-relaxed text-steel-700">{STEPS[step].text}</p>
              </div>
            </div>
          )}
          <ol
            className={
              reduced
                ? "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                : "sr-only lg:not-sr-only lg:block lg:max-w-sm"
            }
          >
            {STEPS.map((s, i) => {
              const on = reduced || i === step;
              return (
                <li
                  key={s.title}
                  className={`border-t py-2.5 transition-colors duration-300 ${on ? "border-brand-900" : "border-steel-300"}`}
                >
                  <p
                    className={`text-lg font-semibold transition-colors duration-300 ${
                      on || i < step ? "text-brand-900" : "text-steel-500"
                    }`}
                  >
                    {i + 1}. {s.title}
                  </p>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <p className="overflow-hidden leading-relaxed text-steel-700">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
