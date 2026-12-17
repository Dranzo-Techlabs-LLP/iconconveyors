import { useContent } from "../data/ContentContext";
import Reveal, { SectionHead } from "./Reveal";

export default function Industries() {
  const c = useContent().industries;
  return (
    <section id="industries" className="bg-brand-900 py-16 text-white lg:py-28">
      <div className="wrap">
        <SectionHead dark label={c.badge} lead={c.headingLead} highlight={c.headingHighlight} text={c.subheading} />
        <div className="mt-12 grid lg:grid-cols-2 lg:gap-x-16">
          {c.items.map((it) => (
            <Reveal key={it.title} className="group relative border-t border-white/20 py-6 sm:py-8">
              <span
                className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-accent-500 transition-transform duration-500 group-hover:scale-x-100"
                aria-hidden
              />
              <h3 className="display text-2xl sm:text-3xl">{it.title}</h3>
              <p className="mt-2.5 max-w-lg text-[1.05rem] leading-relaxed text-white/75">{it.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
