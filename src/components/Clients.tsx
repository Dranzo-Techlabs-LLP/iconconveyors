import { useContent } from "../data/ContentContext";
import Reveal, { SectionHead } from "./Reveal";

/** Customer names set as text: we hold no logo files or permission to show logos. */
export default function Clients() {
  const { clients: c, testimonials: t } = useContent();
  return (
    <section id="clients" className="bg-white py-16 lg:py-28">
      <div className="wrap">
        <SectionHead label={c.eyebrow} lead={c.heading} />
        <ul className="mt-8 grid grid-cols-2 gap-x-5 sm:gap-x-10 lg:grid-cols-3">
          {c.items.map((cl) => (
            <li key={cl.name} className="border-t border-steel-200 py-4 sm:py-5">
              <p className="font-semibold leading-snug text-brand-900 sm:text-xl">{cl.name}</p>
              <p className="mt-0.5 text-[0.95rem] text-steel-700 sm:text-base">{cl.sub}</p>
            </li>
          ))}
        </ul>

        {t.items.length > 0 && (
          <div className="mt-16 lg:mt-20">
            <SectionHead label={t.eyebrow} lead={t.headingLead} highlight={t.headingHighlight} />
            <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
              {t.items.map((item) => (
                <Reveal key={item.name}>
                  <figure className="border-l-4 border-belt-500 pl-5">
                    <blockquote className="text-lg leading-relaxed text-brand-900">“{item.quote}”</blockquote>
                    <figcaption className="mt-4">
                      <span className="block font-semibold text-brand-900">{item.name}</span>
                      <span className="text-steel-700">{item.role}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
