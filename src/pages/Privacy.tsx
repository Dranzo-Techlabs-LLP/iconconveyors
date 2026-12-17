import { useContent } from "../data/ContentContext";
import { useSeo } from "../lib/seo";

/** States only what this website actually does with data. */
export default function Privacy() {
  const c = useContent().contact;
  useSeo({
    title: "Privacy | Icon Conveyors",
    description: "What the Icon Conveyors website records when you send an enquiry, and which outside services it uses.",
    path: "/privacy",
  });
  return (
    <section className="bg-white pb-24 pt-28 lg:pt-36">
      <div className="wrap">
        <div className="max-w-2xl text-lg leading-relaxed text-steel-700 [&_h2]:mb-2 [&_h2]:mt-9 [&_h2]:text-brand-900">
          <h1 className="display text-4xl text-brand-900 sm:text-5xl">Privacy</h1>
          <p className="mt-5">This page explains what this website does with information about you.</p>

          <h2 className="h3">When you send an enquiry</h2>
          <p>
            We store what you type into the form, the page you sent it from, and the time. Our team reads it in order to reply and
            prepare a quotation.
          </p>

          <h2 className="h3">Outside services</h2>
          <p>
            The site uses a Google Ads tag to measure advertising, and shows a Google map beside the enquiry form. Google may set
            cookies through these. Videos load from YouTube only after you press play. WhatsApp links open WhatsApp, which has its
            own privacy terms.
          </p>

          <h2 className="h3">Seeing or removing your details</h2>
          <p>
            Write to{" "}
            <a href={`mailto:${c.emails[0]}`} className="text-link break-all">
              {c.emails[0]}
            </a>{" "}
            or call {c.phones[0]} and ask for a copy of your enquiry, a correction, or its removal.
          </p>
        </div>
      </div>
    </section>
  );
}
