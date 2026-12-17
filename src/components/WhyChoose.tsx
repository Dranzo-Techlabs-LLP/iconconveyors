import { useContent } from "../data/ContentContext";
import Reveal, { SectionHead } from "./Reveal";

/** Reasons to choose the company, with the quality policy and warranty alongside. */
export default function WhyChoose() {
  const { whyChoose: w, quality: q } = useContent();
  return (
    <section id="why" className="bg-white py-16 lg:py-28">
      <div className="wrap">
        <SectionHead label={w.badge} lead={w.headingLead} highlight={w.headingHighlight} />
        <div className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {w.items.map((r) => (
            <Reveal key={r.title} className="border-t border-steel-200 py-6">
              <h3 className="h3 text-brand-900">{r.title}</h3>
              <p className="mt-2 text-[1.05rem] leading-relaxed text-steel-700">{r.text}</p>
            </Reveal>
          ))}
        </div>

        <div id="quality" className="mt-16 rounded-lg bg-steel-100 p-6 sm:p-10 lg:mt-20 lg:p-14">
          <SectionHead label={q.badge} lead={q.headingLead} highlight={q.headingHighlight} />
          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-3 lg:gap-12">
            {q.cards.map((card) => (
              <Reveal key={card.title}>
                <p className="w-fit rounded bg-belt-500 px-2.5 py-1 text-sm font-semibold text-white">{card.badge}</p>
                <h3 className="h3 mt-4 text-brand-900">{card.title}</h3>
                <p className="mt-2 leading-relaxed text-steel-700">{card.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
