import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** One quiet entrance used across the site. MotionConfig turns the movement off
 *  for visitors who prefer reduced motion. */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({
  label,
  lead,
  highlight,
  text,
  dark = false,
  children,
}: {
  label?: string;
  lead: string;
  highlight?: string;
  text?: string;
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <Reveal className="max-w-3xl">
      {label && <p className={`mb-3 font-medium ${dark ? "text-accent-400" : "text-belt-500"}`}>{label}</p>}
      <h2 className={`h2 ${dark ? "text-white" : "text-brand-900"}`}>
        {lead} {highlight}
      </h2>
      {text && <p className={`mt-4 max-w-2xl text-lg leading-relaxed ${dark ? "text-white/75" : "text-steel-700"}`}>{text}</p>}
      {children}
    </Reveal>
  );
}
