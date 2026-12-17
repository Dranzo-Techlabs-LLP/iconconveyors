import { useContent } from "../data/ContentContext";
import { telHref } from "../lib/contact";
import { Link } from "../lib/router";
import { FacebookIcon, InstagramIcon, LinkedinIcon, WhatsappIcon, YoutubeIcon } from "./SocialIcons";

// The link names are edited in the admin panel; this decides where each one goes.
const companyHref = (label: string) => {
  const l = label.toLowerCase();
  if (/contact|quote|enquir/.test(l)) return "/#contact";
  if (/customer|client|testimonial/.test(l)) return "/#clients";
  if (/process/.test(l)) return "/#process";
  if (/quality|warranty/.test(l)) return "/#quality";
  if (/product|catalogue/.test(l)) return "/conveyors";
  return "/#about";
};

export default function Footer() {
  const f = useContent().footer;
  const cols = [
    {
      title: "Products",
      links: f.productLinks.map((l) => ({ label: l, href: `/conveyors?q=${encodeURIComponent(l)}` })),
    },
    { title: "Industries", links: f.industryLinks.map((l) => ({ label: l, href: "/#industries" })) },
    { title: "Company", links: f.companyLinks.map((l) => ({ label: l, href: companyHref(l) })) },
  ];
  // Accounts that have not been filled in are left out, not shown as dead icons.
  const social = [
    { Icon: FacebookIcon, href: f.social.facebook, label: "Facebook" },
    { Icon: LinkedinIcon, href: f.social.linkedin, label: "LinkedIn" },
    { Icon: InstagramIcon, href: f.social.instagram, label: "Instagram" },
    { Icon: YoutubeIcon, href: f.social.youtube, label: "YouTube" },
    { Icon: WhatsappIcon, href: f.social.whatsapp, label: "WhatsApp" },
  ].filter((s) => /^https?:\/\//.test(s.href || ""));

  return (
    <footer id="footer" className="bg-brand-950 text-white">
      <div className="belt-strip h-2.5" aria-hidden />
      <div className="wrap pb-28 pt-14 lg:pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex rounded-md bg-white p-3">
              <img src="/icon-logo.png" alt="Icon Conveyors" width={800} height={150} loading="lazy" className="h-8 w-auto" />
            </div>
            <p className="mt-5 max-w-sm leading-relaxed text-white/75">{f.blurb}</p>
            <address className="mt-5 not-italic leading-relaxed text-white/75">
              {f.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <div className="mt-3 flex flex-col items-start">
              {f.phones.map((p) => (
                <a key={p} href={telHref(p)} className="inline-flex min-h-10 items-center font-semibold hover:text-accent-400">
                  {p}
                </a>
              ))}
              {[f.email, f.email2].filter(Boolean).map((m) => (
                <a key={m} href={`mailto:${m}`} className="inline-flex min-h-10 items-center break-all font-semibold hover:text-accent-400">
                  {m}
                </a>
              ))}
            </div>
            {social.length > 0 && (
              <div className="mt-5 flex gap-2">
                {social.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-md bg-white/10 transition-colors hover:bg-white hover:text-brand-950"
                  >
                    <Icon className="size-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7">
            {cols.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="text-lg font-semibold">{c.title}</h2>
                <ul className="mt-2">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="inline-flex min-h-10 items-center text-white/75 underline-offset-4 hover:text-white hover:underline"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-x-8 gap-y-2 border-t border-white/15 pt-6 text-white/65 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Icon Conveyors. GSTIN {f.gstin}
          </p>
          <Link href="/privacy" className="inline-flex min-h-10 items-center hover:text-white sm:ml-auto">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
