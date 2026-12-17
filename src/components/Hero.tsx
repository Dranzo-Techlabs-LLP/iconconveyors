import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { lazy, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useContent } from "../data/ContentContext";
import { Link } from "../lib/router";
import Scene3D from "./Scene3D";

const HeroScene = lazy(() => import("../three/HeroScene"));
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const c = useContent().hero;
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v;
  });

  // Title words rise one after another, once.
  const words = [c.titleLine1, c.titleHighlight, c.titleLine2].join(" ").split(/\s+/).filter(Boolean);

  return (
    <section
      ref={ref}
      id="home"
      className="relative overflow-clip bg-gradient-to-b from-white via-steel-50 to-steel-200 lg:min-h-[max(100svh,44rem)]"
    >
      <div className="wrap relative z-10 pt-24 lg:pointer-events-none lg:flex lg:min-h-[max(100svh,44rem)] lg:flex-col lg:pb-10 lg:pt-36">
        <div className="max-w-xl lg:pointer-events-auto xl:max-w-[38rem]">
          <h1 className="display text-[2.35rem] text-brand-900 sm:text-5xl xl:text-[3.9rem]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-clip pb-[0.12em] align-bottom [margin-bottom:-0.12em]">
                <motion.span
                  className="inline-block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.05 + i * 0.045, ease: EASE }}
                >
                  {w}
                </motion.span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
          >
            <p className="mt-5 max-w-[34rem] text-[1.05rem] leading-relaxed text-steel-700 sm:text-lg">{c.paragraph}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:flex lg:mb-10 lg:mt-7">
              <Link href="/#contact" className="btn-quote !px-3 sm:!px-6">
                {c.secondaryCta}
              </Link>
              <Link href="/conveyors" className="btn-line group !px-3 sm:!px-6">
                {c.primaryCta}
                <ArrowRight className="hidden size-4 transition-transform min-[400px]:block group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </motion.div>
        </div>

        <Plate className="mt-auto hidden w-fit rounded-md bg-white/85 px-4 py-2.5 lg:pointer-events-auto lg:block" />
      </div>

      <Scene3D
        poster="hero"
        phonePoster="hero-phone"
        fit="cover"
        priority
        label="Illustration: cartons travel down an inclined belt, through an inspection gate and on to a roller conveyor"
        className="-mt-1 h-[46svh] min-h-[19rem] w-full lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:h-full"
      >
        {(stage) => <HeroScene {...stage} progress={progress} />}
      </Scene3D>
      <Plate className="wrap relative pb-6 lg:hidden" />
    </section>
  );
}

function Plate({ className }: { className: string }) {
  const c = useContent().hero;
  return (
    <p className={`font-medium text-brand-800 ${className}`}>
      {c.badge}
      <span className="mt-1 block text-steel-700">{c.stats.map((s) => `${s.k} ${s.v}`).join(" · ")}</span>
    </p>
  );
}
