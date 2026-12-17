import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { CATEGORIES, type Category } from "../data/products";
import { useProducts } from "../data/ProductsContext";
import { Link } from "../lib/router";
import ProductCard from "./ProductCard";
import { SectionHead } from "./Reveal";

/** Homepage shelf: one category at a time, moved sideways like goods on a line. */
export default function Products() {
  const { items } = useProducts();
  const [category, setCategory] = useState<Category>("Belt");
  const rail = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => items.filter((p) => p.category === category), [items, category]);
  const available = CATEGORIES.filter((c) => items.some((p) => p.category === c));

  const slide = (dir: 1 | -1) => {
    const el = rail.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section id="products" className="overflow-clip bg-steel-50 py-16 lg:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHead
            lead={`${items.length} machines in the catalogue`}
            text="Pick a machine. We size, fabricate, install and service it."
          />
          <Link href="/conveyors" className="btn-solid group">
            Open the full catalogue
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-8 flex items-center justify-between gap-6">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Product type">
            {available.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === category}
                onClick={() => {
                  setCategory(c);
                  rail.current?.scrollTo({ left: 0 });
                }}
                className={`chip ${c === category ? "chip-on" : "chip-off"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="hidden shrink-0 gap-2 md:flex">
            <button type="button" onClick={() => slide(-1)} aria-label="Previous machines" className="btn-line !size-12 !p-0">
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => slide(1)} aria-label="More machines" className="btn-line !size-12 !p-0">
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={rail}
        className="rail no-scrollbar mt-6 gap-5 px-5 pb-3 [scroll-padding-inline:1.25rem] sm:px-8 sm:[scroll-padding-inline:2rem] min-[1344px]:px-[calc((100vw-84rem)/2+2rem)] min-[1344px]:[scroll-padding-inline:calc((100vw-84rem)/2+2rem)]"
      >
        {shown.map((p) => (
          <div key={p.id} className="w-[76vw] max-w-[20rem] sm:w-[20rem] lg:w-[22rem] lg:max-w-none">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      <div className="belt-strip mt-6 h-2.5" aria-hidden />
    </section>
  );
}
