import { Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useContent } from "../data/ContentContext";
import { telHref, waHref } from "../lib/contact";
import { Link, useLocation } from "../lib/router";
import { WhatsappIcon } from "./SocialIcons";

/** Phones: a thumb-height bar with call, WhatsApp and quote. Larger screens: one
 *  WhatsApp button. Steps aside while the enquiry form itself is on screen. */
export default function QuickContact() {
  const c = useContent().contact;
  const { path } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const form = document.getElementById("contact")?.getBoundingClientRect();
      const atForm = form ? form.top < window.innerHeight * 0.75 && form.bottom > window.innerHeight * 0.3 : false;
      const footer = document.getElementById("footer")?.getBoundingClientRect();
      const atEnd = footer ? footer.top < window.innerHeight * 0.6 : false;
      setShow(!atEnd && window.scrollY > window.innerHeight * 0.6 && !atForm);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(check);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [path]);

  return (
    <>
      <div
        inert={!show}
        className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1fr_1.4fr] gap-2 border-t border-steel-200 bg-white px-3 pt-2.5 transition-transform duration-300 [padding-bottom:max(0.625rem,env(safe-area-inset-bottom))] short:hidden lg:hidden ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <a href={telHref(c.phones[0] || "")} className="btn-line !px-2">
          <Phone className="size-4" aria-hidden /> Call
        </a>
        <a href={waHref(c.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="btn-line !px-2">
          <WhatsappIcon className="size-5 text-[#128C4B]" /> Chat
        </a>
        <Link href={path.startsWith("/conveyors/") ? "#contact" : "/#contact"} className="btn-quote !px-2">
          Get a quote
        </Link>
      </div>
      <a
        href={waHref(c.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        inert={!show}
        className={`fixed bottom-7 right-7 z-40 hidden items-center gap-2 rounded-md bg-[#128C4B] px-5 py-3.5 font-semibold text-white shadow-soft transition duration-300 hover:bg-[#0e7540] lg:inline-flex ${
          show ? "opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <WhatsappIcon className="size-5" /> WhatsApp us
      </a>
    </>
  );
}
