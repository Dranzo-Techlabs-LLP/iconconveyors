/* eslint-disable react-refresh/only-export-components */
import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { flushSync } from "react-dom";

// A few lines of routing instead of a dependency: the site has five kinds of page.
// Product pages live under /conveyors because the web server answers /products/…
// straight from the photo folder.

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener("popstate", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("popstate", l);
  };
};
const read = () => window.location.pathname + window.location.search;

/** Current path and query; re-renders on navigation. */
export function useLocation() {
  const url = useSyncExternalStore(subscribe, read);
  const [path, query = ""] = url.split("?");
  return { path: path.replace(/\/+$/, "") || "/", query: new URLSearchParams(query) };
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  // Gliding past half the page is slow, and phones may drop it midway: jump instead.
  const far = Math.abs(el.getBoundingClientRect().top) > window.innerHeight * 3;
  el.scrollIntoView({ behavior: far || calm() ? "instant" : "smooth", block: "start" });
  return true;
}

export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(to, window.location.href);
  const here = window.location;
  const samePage = url.pathname === here.pathname && url.search === here.search;
  const go = () => window.history[replace ? "replaceState" : "pushState"](null, "", url);
  if (samePage) {
    go();
    if (url.hash) scrollToId(url.hash.slice(1));
    else window.scrollTo({ top: 0, behavior: calm() ? "instant" : "smooth" });
    return;
  }
  const swap = () => {
    go();
    flushSync(emit);
    if (replace) return;
    // The smooth scrolling set in CSS must not animate a page change.
    if (!url.hash) window.scrollTo({ top: 0, behavior: "instant" });
    else document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "instant", block: "start" });
  };
  if (!replace && "startViewTransition" in document && !calm()) document.startViewTransition(swap);
  else swap();
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={click} {...rest} />;
}
