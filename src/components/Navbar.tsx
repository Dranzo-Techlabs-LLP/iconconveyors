import { Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useContent } from "../data/ContentContext";
import { telHref, waHref } from "../lib/contact";
import { Link, useLocation } from "../lib/router";
import { WhatsappIcon } from "./SocialIcons";

const links = [
  { label: "Products", href: "/conveyors" },
  { label: "How they work", href: "/#systems" },
  { label: "Industries", href: "/#industries" },
  { label: "Company", href: "/#about" },
  { label: "Why us", href: "/#why" },
];

export default function Navbar() {
  const c = useContent().contact;
  const phone = c.phones[0] || "";
  const { path } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const enquire = path.startsWith("/conveyors/") ? "#contact" : "/#contact";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? "bg-white shadow-[0_1px_0_#d5dde5]" : "bg-transparent"
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" onClick={() => setOpen(false)} className="shrink-0 rounded-md bg-white">
          <img src="/icon-logo.png" alt="Icon Conveyors, home" width={800} height={150} className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const here = l.href === "/conveyors" && path.startsWith("/conveyors");
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={here ? "page" : undefined}
                className={`group relative px-3.5 py-3 text-[0.97rem] font-medium xl:px-4 ${
                  here ? "text-brand-500" : "text-brand-900"
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-3.5 bottom-1.5 h-0.5 origin-left bg-belt-500 transition-transform duration-300 xl:inset-x-4 ${
                    here ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a href={telHref(phone)} className="hidden items-center gap-2 font-medium text-brand-900 hover:text-brand-500 xl:flex">
            <Phone className="size-4" aria-hidden /> {phone}
          </a>
          <Link href={enquire} className="btn-quote !min-h-11 !px-5 !py-2">
            Get a quote
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <a href={telHref(phone)} aria-label={`Call ${phone}`} className="grid size-11 place-items-center rounded-md text-brand-900">
            <Phone className="size-5" aria-hidden />
          </a>
          <button
            ref={toggle}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 grid size-11 place-items-center rounded-md text-brand-900"
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-steel-200 bg-white lg:hidden"
      >
        <nav aria-label="Mobile" className="wrap flex min-h-full flex-col pb-8 pt-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => {
                // unlock the page before scrolling to a section on it
                document.body.style.overflow = "";
                setOpen(false);
              }}
              className="display border-b border-steel-200 py-4 text-2xl text-brand-900"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-auto grid gap-3 pt-8">
            <Link
              href={enquire}
              onClick={() => {
                document.body.style.overflow = "";
                setOpen(false);
              }}
              className="btn-quote"
            >
              Get a quote
            </Link>
            <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-line">
              <WhatsappIcon className="size-5 text-[#128C4B]" /> Chat on WhatsApp
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
