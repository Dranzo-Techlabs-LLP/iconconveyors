import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SectionHead } from "./Reveal";

const steps = [
  {
    title: "Consult",
    text: "Share your material, throughput and floor plan. Our engineers brief you on the right approach.",
  },
  {
    title: "Design",
    text: "We produce a 3D layout, BOM and dimensioned drawings, sized precisely to your line.",
  },
  {
    title: "Fabricate",
    text: "In-house fabrication in Coimbatore with full QC sign-off before dispatch.",
  },
  {
    title: "Install and support",
    text: "Site install, commissioning, operator training, and a clear AMC and spares plan.",
  },
];

/** The four stages sit along a belt that runs out as the section scrolls by. */
export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const clip = useTransform(scrollYProgress, (v) => `inset(0 ${100 - v * 100}% 0 0)`);
  const clipDown = useTransform(scrollYProgress, (v) => `inset(0 0 ${100 - v * 100}% 0)`);
  return (
    <section id="process" className="bg-steel-50 py-16 lg:py-28">
      <div className="wrap">
        <SectionHead lead="From idea to installed line in four clear steps" />
        <div ref={ref} className="relative mt-10 lg:mt-14">
          <div className="absolute inset-x-0 top-0 hidden h-3 rounded-full bg-steel-200 lg:block" aria-hidden>
            <motion.div style={{ clipPath: clip }} className="belt-strip h-full rounded-full" />
          </div>
          <div className="absolute inset-y-0 left-0 w-3 rounded-full bg-steel-200 lg:hidden" aria-hidden>
            <motion.div style={{ clipPath: clipDown }} className="size-full rounded-full bg-belt-500" />
          </div>
          <ol className="grid gap-9 pl-9 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-10">
            {steps.map((s, i) => (
              <li key={s.title}>
                <h3 className="h3 text-brand-900">
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-steel-700">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
