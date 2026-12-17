import { Search, X } from "lucide-react";
import { useMemo } from "react";
import Enquiry from "../components/Enquiry";
import ProductCard from "../components/ProductCard";
import { CATEGORIES, matches, type Category } from "../data/products";
import { useProducts } from "../data/ProductsContext";
import { CATALOGUE_SEO } from "../data/seo";
import { navigate, useLocation } from "../lib/router";
import { useSeo } from "../lib/seo";

export default function Catalogue() {
  useSeo(CATALOGUE_SEO);
  const { items } = useProducts();
  const { query } = useLocation();
  const type = CATEGORIES.find((c) => c === query.get("type")) ?? null;
  const q = query.get("q") ?? "";

  // The filter lives in the address, so a filtered view can be shared or reopened.
  const set = (next: { type?: Category | null; q?: string }) => {
    const params = new URLSearchParams();
    const t = next.type === undefined ? type : next.type;
    const s = next.q === undefined ? q : next.q;
    if (t) params.set("type", t);
    if (s) params.set("q", s);
    navigate("/conveyors" + (params.size ? `?${params}` : ""), { replace: true });
  };

  const shown = useMemo(
    () => items.filter((p) => (!type || p.category === type) && (!q.trim() || matches(p, q))),
    [items, type, q]
  );

  return (
    <>
      <section className="bg-steel-50 pb-20 pt-28 lg:pb-28 lg:pt-36">
        <div className="wrap">
          <h1 className="display text-4xl text-brand-900 sm:text-5xl lg:text-6xl">Conveyors and packaging machines</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-steel-700">
            Pick a machine to see photos, how that type works, and what we need from you to price it.
          </p>

          <div className="mt-8 flex flex-col gap-4 lg:flex-row-reverse lg:items-center lg:justify-between">
            <div className="relative lg:w-80">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-steel-500" aria-hidden />
              <input
                value={q}
                onChange={(e) => set({ q: e.target.value })}
                type="search"
                enterKeyHint="search"
                aria-label="Search machines"
                placeholder="Search, e.g. cleated"
                className="h-12 w-full rounded-md border border-steel-300 bg-white pl-12 pr-12 text-base text-brand-900 outline-none placeholder:text-steel-500 focus:border-brand-500 [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => set({ q: "" })}
                  aria-label="Clear search"
                  className="absolute right-0.5 top-0.5 grid size-11 place-items-center text-steel-700"
                >
                  <X className="size-5" aria-hidden />
                </button>
              )}
            </div>
            <div
              className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
              role="group"
              aria-label="Filter by type"
            >
              {[null, ...CATEGORIES].map((c) => {
                const count = c ? items.filter((p) => p.category === c).length : items.length;
                if (!count) return null;
                return (
                  <button
                    key={c ?? "all"}
                    type="button"
                    aria-pressed={c === type}
                    onClick={() => set({ type: c })}
                    className={`chip gap-2 ${c === type ? "chip-on" : "chip-off"}`}
                  >
                    {c ?? "All"}
                    <span className={c === type ? "text-white/70" : "text-steel-500"}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-steel-700" aria-live="polite">
            {shown.length === 1 ? "1 machine" : `${shown.length} machines`}
            {q && ` for “${q}”`}
          </p>

          {shown.length > 0 ? (
            <div className="mt-5 grid gap-x-5 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((p, i) => (
                <ProductCard key={p.id} product={p} eager={i < 4} />
              ))}
            </div>
          ) : (
            <div className="mt-8 max-w-xl rounded-lg bg-white p-6 sm:p-8">
              <p className="h3 text-brand-900">Nothing in the catalogue matches that</p>
              <p className="mt-2 leading-relaxed text-steel-700">
                Most of our machines are built to order, so it may still be something we make. Clear the search, or ask us below.
              </p>
              <button type="button" onClick={() => navigate("/conveyors", { replace: true })} className="btn-solid mt-5">
                Show all machines
              </button>
            </div>
          )}
        </div>
      </section>
      <Enquiry />
    </>
  );
}
