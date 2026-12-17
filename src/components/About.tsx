import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import factory from "../assets/about-factory.webp";
import factorySmall from "../assets/about-factory-800.webp";
import { useContent } from "../data/ContentContext";
import Reveal, { SectionHead } from "./Reveal";

const format = (v: number) => Math.round(v).toLocaleString("en-IN");

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!inView || reduced) return;
    const run = animate(to * 0.6, to, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => run.stop();
  }, [inView, to, reduced]);
  // The real figure is in the markup, so it is right even if nothing animates.
  return (
    <>
      <span ref={ref}>{format(to)}</span>
      {suffix}
    </>
  );
}

export default function About() {
  const content = useContent();
  const c = content.about;
  const photo = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: photo, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <section id="about" className="bg-white py-16 lg:py-28">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <SectionHead label={c.badge} lead={c.headingLead} highlight={c.headingHighlight} />
          </div>
          <Reveal className="space-y-4 text-lg leading-relaxed text-steel-700 lg:col-span-5 lg:pt-9">
            <p>{c.paragraph1}</p>
            <p>{c.paragraph2}</p>
          </Reveal>
        </div>

        <div ref={photo} className="relative mt-12 aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[2/1]">
          <motion.img
            src={factory}
            srcSet={`${factorySmall} 800w, ${factory} 1400w`}
            sizes="(min-width: 1344px) 1280px, 100vw"
            alt="Icon Conveyors factory building and signboard in Coimbatore"
            width={1400}
            height={933}
            loading="lazy"
            style={{ y: drift, scale: 1.1 }}
            className="size-full object-cover object-[60%_50%]"
          />
        </div>

        <dl className="grid grid-cols-2 border-b border-steel-200 lg:grid-cols-4">
          {content.stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col-reverse py-6 pr-4 sm:py-8 ${i % 2 ? "border-l border-steel-200 pl-5 sm:pl-8" : ""} ${
                i > 1 ? "border-t border-steel-200 lg:border-t-0" : ""
              } ${i === 2 ? "lg:border-l lg:pl-8" : ""}`}
            >
              <dt className="mt-1 text-steel-700">{s.label}</dt>
              <dd className="display text-3xl tabular-nums text-brand-900 sm:text-5xl">
                <Counter to={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <ul className="grid content-start gap-x-8 sm:grid-cols-2 lg:col-span-7">
            {c.strengths.map((s) => (
              <li key={s} className="flex gap-3 border-b border-steel-200 py-4 text-[1.05rem] text-brand-900">
                <Check className="mt-1 size-4 shrink-0 text-belt-500" strokeWidth={3} aria-hidden />
                {s}
              </li>
            ))}
          </ul>
          <div className="space-y-8 lg:col-span-5">
            <Reveal>
              <h3 className="h3">Our mission</h3>
              <p className="mt-2 leading-relaxed text-steel-700">{c.mission}</p>
            </Reveal>
            <Reveal>
              <h3 className="h3">Our vision</h3>
              <p className="mt-2 leading-relaxed text-steel-700">{c.vision}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
