import { ArrowRight, CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { useContent } from "../data/ContentContext";
import { telHref, waHref } from "../lib/contact";
import { Link } from "../lib/router";
import { WhatsappIcon } from "./SocialIcons";

type Values = Record<
  "name" | "phone" | "company" | "email" | "address" | "product" | "conveyorType" | "material" | "dimensions" | "message" | "website",
  string
>;
const LABELS: [keyof Values, string][] = [
  ["name", "Name"],
  ["company", "Company"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["address", "Location"],
  ["product", "Product"],
  ["conveyorType", "Type"],
  ["material", "Material"],
  ["dimensions", "Size"],
  ["message", "Details"],
];
const asMessage = (v: Values) =>
  ["Hi Icon Conveyors, I'd like a quote.", ...LABELS.filter(([k]) => v[k]).map(([k, label]) => `${label}: ${v[k]}`)].join("\n");

type State = { step: "idle" | "sending" | "sent" | "failed"; reason?: string; message?: string };

export default function Enquiry({ product = "" }: { product?: string }) {
  const c = useContent().contact;
  const [state, setState] = useState<State>({ step: "idle" });
  const status = useRef<HTMLDivElement>(null);
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(c.mapEmbedQuery)}&output=embed`;

  useEffect(() => {
    if (state.step === "sent") status.current?.focus();
  }, [state.step]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()])) as Values;
    const message = asMessage(values);
    setState({ step: "sending" });
    try {
      const r = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, page: window.location.pathname }),
      });
      const body = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      // Only say it arrived when the server confirms it was saved.
      if (!r.ok || !body.ok) throw new Error(body.error || "The server could not save your enquiry.");
      setState({ step: "sent", message });
      form.reset();
    } catch (err) {
      const reason = err instanceof Error && !/fetch/i.test(err.message) ? err.message : "We could not reach the server.";
      setState({ step: "failed", reason, message });
    }
  }

  return (
    <section id="contact" className="bg-brand-950 py-16 text-white lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0">
        <div className="lg:col-span-5">
          <p className="mb-3 font-medium text-accent-400">{c.badge}</p>
          <h2 className="h2">
            {c.headingLead} {c.headingHighlight}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/75">{c.paragraph}</p>
        </div>

        <div className="order-last lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <dl className="lg:mt-9">
            <div className="border-t border-white/15 py-4">
              <dt className="text-white/60">Call or WhatsApp {c.contactPerson}</dt>
              {c.phones.map((p) => (
                <dd key={p}>
                  <a href={telHref(p)} className="inline-flex min-h-11 items-center text-xl font-semibold hover:text-accent-400">
                    {p}
                  </a>
                </dd>
              ))}
            </div>
            <div className="border-t border-white/15 py-4">
              <dt className="text-white/60">Email</dt>
              {c.emails.filter(Boolean).map((m) => (
                <dd key={m}>
                  <a href={`mailto:${m}`} className="inline-flex min-h-11 items-center break-all text-lg font-semibold hover:text-accent-400">
                    {m}
                  </a>
                </dd>
              ))}
            </div>
            <div className="border-t border-white/15 py-4">
              <dt className="text-white/60">Plant and office</dt>
              <dd className="mt-1 leading-relaxed">
                {c.addressTitle}
                {c.addressLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(c.mapEmbedQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-accent-400 underline underline-offset-4"
                >
                  Open in Google Maps
                </a>
              </dd>
            </div>
            <div className="border-y border-white/15 py-4">
              <dt className="text-white/60">GSTIN</dt>
              <dd className="mt-1 font-semibold tracking-wide">{c.gstin}</dd>
              <dd className="text-white/75">{c.iso}</dd>
            </div>
          </dl>
          <iframe
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-8 aspect-[16/10] w-full rounded-lg border-0"
            title="Map showing Icon Conveyors, Coimbatore"
          />
        </div>

        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <div ref={status} tabIndex={-1} aria-live="polite" className="outline-none">
            {state.step === "sent" && (
              <div className="rounded-lg bg-white p-6 text-brand-900 sm:p-9">
                <CircleCheck className="size-9 text-belt-500" aria-hidden />
                <h3 className="h3 mt-4">Your enquiry has reached us</h3>
                <p className="mt-2 leading-relaxed text-steel-700">
                  We will call or write to you using the details you gave. If it is urgent, send the same details on WhatsApp as well.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a href={waHref(c.whatsapp, state.message)} target="_blank" rel="noopener noreferrer" className="btn-solid">
                    <WhatsappIcon className="size-5" /> Send on WhatsApp too
                  </a>
                  <button type="button" onClick={() => setState({ step: "idle" })} className="btn-line">
                    Send another enquiry
                  </button>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={submit}
            hidden={state.step === "sent"}
            className="rounded-lg bg-white/[0.05] p-5 sm:p-9"
            aria-label="Request a quote"
          >
            <h3 className="h3">Request a quote</h3>
            <p className="mt-1.5 text-white/75">Your name and phone number are enough to start. The rest helps us answer faster.</p>

            <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <Field label="Your name" name="name" autoComplete="name" required maxLength={120} />
              <Field label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={40} pattern="[0-9+\(\)\-\s]{7,}" title="Use digits, spaces or +" />
              <Field label="Company" name="company" autoComplete="organization" maxLength={160} />
              <Field label="Email" name="email" type="email" autoComplete="email" maxLength={160} />
              <Field label="City and state" name="address" autoComplete="address-level2" maxLength={240} />
              <Field key={product} label="Product" name="product" defaultValue={product} placeholder="e.g. Belt conveyor" maxLength={160} />
              <Field label="Conveyor type" name="conveyorType" placeholder="e.g. Inclined, stainless steel" maxLength={160} />
              <Field label="Material to move" name="material" placeholder="e.g. Grain, powder, cartons" maxLength={200} />
              <div className="sm:col-span-2">
                <Field label="Length, width and height" name="dimensions" placeholder="e.g. 6 m, 600 mm, 1 m" maxLength={160} />
              </div>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-medium text-white/85">Anything else we should know</span>
                <textarea name="message" rows={4} maxLength={2000} placeholder="Throughput, incline angle, timeline" className="field" />
              </label>
              {/* Left empty by people; filled in by form-spamming bots. */}
              <div className="absolute -left-[9999px]" aria-hidden>
                <label>
                  Website <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
            </div>

            {state.step === "failed" && (
              <div role="alert" className="mt-6 rounded-md border border-accent-400 bg-accent-500/10 p-4">
                <p className="flex gap-2.5 font-semibold">
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-accent-400" aria-hidden />
                  Your enquiry was not sent. {state.reason}
                </p>
                <p className="mt-1.5 pl-[1.875rem] text-white/80">
                  Nothing you typed is lost. Try again, or{" "}
                  <a href={waHref(c.whatsapp, state.message)} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-400 underline underline-offset-4">
                    send these details on WhatsApp
                  </a>
                  .
                </p>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="submit" disabled={state.step === "sending"} className="btn-quote group sm:min-w-52 disabled:opacity-60">
                {state.step === "sending" ? "Sending…" : "Send enquiry"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </button>
              <a
                href={waHref(c.whatsapp, product ? `Hi Icon Conveyors, I'd like a quote for: ${product}` : undefined)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border border-white/30 text-white hover:border-white"
              >
                <WhatsappIcon className="size-5" /> Chat on WhatsApp
              </a>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-white/65">
              We use these details only to answer your enquiry.{" "}
              <Link href="/privacy" className="underline underline-offset-4 hover:text-white">
                How we handle your details
              </Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ label, required, ...rest }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium text-white/85">
        {label}
        {required && <span className="text-accent-400"> (required)</span>}
      </label>
      <input id={id} type="text" required={required} className="field" {...rest} />
    </div>
  );
}
