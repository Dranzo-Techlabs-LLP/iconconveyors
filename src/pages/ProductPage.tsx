import { Play } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import Enquiry from "../components/Enquiry";
import ModelViewer, { PartsList } from "../components/ModelViewer";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { useContent } from "../data/ContentContext";
import { descLines, displayTitle, productImages, thumbOf, videoHref, youtubeId, type Product } from "../data/products";
import { useProducts } from "../data/ProductsContext";
import { modelFor, systemByKind, type ModelKind } from "../data/systems";
import { waHref } from "../lib/contact";
import { Link } from "../lib/router";
import { useSeo } from "../lib/seo";
import NotFound from "./NotFound";

export default function ProductPage({ id }: { id: string }) {
  const { items, settled } = useProducts();
  const product = items.find((p) => p.id === id);
  if (product) return <Detail key={product.id} product={product} all={items} />;
  // A machine added in the admin panel is not in the bundled list: wait for the server.
  if (!settled) return <div className="min-h-[80svh]" aria-busy="true" />;
  return <NotFound machine />;
}

// What has to be settled before any conveyor can be priced. Questions, not claims.
const QUOTE_INPUTS = [
  { name: "Material", text: "What it is, its size, and whether it is loose, bagged, boxed or wet" },
  { name: "Throughput", text: "Pieces, bags or tonnes in an hour" },
  { name: "Length, width and height", text: "Including the infeed and discharge levels" },
  { name: "Working area", text: "Floor space, dust, heat, moisture or hygiene needs" },
  { name: "Finish", text: "Mild steel, stainless steel or aluminium" },
];

function Detail({ product, all }: { product: Product; all: Product[] }) {
  const title = displayTitle(product);
  const lines = descLines(product);
  const images = productImages(product);
  const contact = useContent().contact;
  const warranty = useContent().quality.cards.find((c) => /warranty/i.test(c.title));
  const kind = modelFor(product);
  const video = youtubeId(product.video);
  const related = useMemo(
    () => all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4),
    [all, product]
  );

  useSeo({
    title: `${title} | Icon Conveyors, Coimbatore`,
    description: lines.join(" ").slice(0, 300),
    path: `/conveyors/${product.id}`,
  });

  return (
    <>
      <section className="bg-white pb-16 pt-24 lg:pb-24 lg:pt-32">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-steel-700">
            <Link href="/conveyors" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-brand-500 hover:underline">
              Catalogue
            </Link>
            <span aria-hidden>/</span>
            <Link
              href={`/conveyors?type=${product.category}`}
              className="inline-flex min-h-11 items-center underline-offset-4 hover:text-brand-500 hover:underline"
            >
              {product.category}
            </Link>
          </nav>

          <div className="mt-2 grid gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <Gallery images={images} title={title} />
            </div>
            <div className="lg:col-span-5 lg:pt-4">
              <h1 className="display text-[2.1rem] text-brand-900 sm:text-5xl">{title}</h1>
              {lines.length > 1 ? (
                <ul className="mt-6 space-y-3 text-lg leading-relaxed text-steel-700">
                  {lines.map((l) => (
                    <li key={l} className="border-l-4 border-belt-500 pl-4">
                      {l}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-lg leading-relaxed text-steel-700">{lines[0]}</p>
              )}
              <p className="mt-6 font-medium text-brand-900">Built to order. Price on requirement.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link href="#contact" className="btn-quote">
                  Ask for a quote
                </Link>
                <a
                  href={waHref(contact.whatsapp, `Hi Icon Conveyors, I'd like a quote for: ${title}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-line"
                >
                  Ask on WhatsApp
                </a>
              </div>
              {warranty && (
                <p className="mt-7 border-t border-steel-200 pt-5 leading-relaxed text-steel-700">
                  <span className="font-semibold text-brand-900">{warranty.title}.</span> {warranty.text}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {(video || product.video) && (
        <section className="bg-brand-900 py-16 text-white lg:py-24">
          <div className="wrap grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <h2 className="h2">See it running</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/75">Video of this machine from our YouTube channel.</p>
            </div>
            <div className="lg:col-span-8">
              {video ? (
                <Video id={video} title={title} poster={thumbOf(images[0])} />
              ) : (
                <a href={videoHref(product.video)} target="_blank" rel="noopener noreferrer" className="btn-quote">
                  Watch on YouTube
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {kind && <HowItWorks kind={kind} />}

      <section className="bg-white py-16 lg:py-24">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-4">
            <h2 className="h2 text-brand-900">Specified around your line</h2>
            <p className="mt-4 text-lg leading-relaxed text-steel-700">
              We do not publish one fixed specification, because each machine is sized for its job. These are the details that decide it.
            </p>
          </Reveal>
          <dl className="lg:col-span-8">
            {QUOTE_INPUTS.map((r) => (
              <div key={r.name} className="grid gap-x-8 gap-y-1 border-t border-steel-200 py-4 last:border-b sm:grid-cols-[14rem_1fr]">
                <dt className="font-semibold text-brand-900">{r.name}</dt>
                <dd className="leading-relaxed text-steel-700">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-steel-50 py-16 lg:py-24">
          <div className="wrap">
            <h2 className="h2 text-brand-900">More {product.category.toLowerCase()} machines</h2>
            <div className="mt-8 grid gap-x-5 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Enquiry product={title} />
    </>
  );
}

function HowItWorks({ kind }: { kind: ModelKind }) {
  const system = systemByKind(kind);
  const [part, setPart] = useState(0);
  return (
    <section className="bg-steel-50 py-16 lg:py-24">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:order-2 lg:col-span-5">
          <h2 className="h2 text-brand-900">How this type works</h2>
          <p className="mt-4 text-lg leading-relaxed text-steel-700">{system.principle}</p>
          <div className="mt-6 hidden lg:block">
            <PartsList kind={kind} active={part} onActive={setPart} />
          </div>
        </div>
        <div className="-mx-5 sm:mx-0 lg:col-span-7">
          <ModelViewer
            kind={kind}
            active={part}
            onActive={setPart}
            className="h-[22rem] overflow-hidden bg-gradient-to-b from-white to-steel-200 sm:h-[28rem] sm:rounded-lg lg:h-[36rem]"
          />
          <p className="mt-3 px-5 text-sm leading-relaxed text-steel-500 sm:px-0">
            Concept model of a {system.name.toLowerCase()}, drawn to explain the principle. It is not a drawing of this product.
          </p>
        </div>
        <div className="lg:hidden">
          <PartsList kind={kind} active={part} onActive={setPart} />
        </div>
      </div>
    </section>
  );
}

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    const el = strip.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div>
      {/* A native scroller, so it swipes on a phone without any script. */}
      <div
        ref={strip}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-lg border border-steel-200 bg-white"
      >
        {images.map((src, i) => (
          <div key={src} className="relative aspect-square w-full shrink-0 snap-center sm:aspect-[4/3.4]">
            <img
              src={src}
              alt={images.length > 1 ? `${title}, photo ${i + 1} of ${images.length}` : title}
              loading={i ? "lazy" : "eager"}
              fetchPriority={i ? "auto" : "high"}
              className="size-full bg-contain bg-center bg-no-repeat object-contain"
              style={{ backgroundImage: `url("${thumbOf(src)}")` }}
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              className={`size-20 overflow-hidden rounded-md border-2 bg-white transition-colors ${
                i === index ? "border-brand-500" : "border-transparent hover:border-steel-300"
              }`}
            >
              <img src={thumbOf(src)} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Loads YouTube only after a click: faster, and no tracking before consent. */
function Video({ id, title, poster }: { id: string; title: string; poster: string }) {
  const [play, setPlay] = useState(false);
  if (play)
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={`${title} video`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full rounded-lg border-0 bg-black"
      />
    );
  return (
    <button
      type="button"
      onClick={() => setPlay(true)}
      aria-label={`Play the ${title} video`}
      className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-black"
    >
      <img src={poster} alt="" loading="lazy" className="size-full object-cover opacity-60 transition-opacity group-hover:opacity-75" />
      <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent-500 text-brand-950 transition-transform duration-300 group-hover:scale-105">
        <Play className="ml-1 size-8 fill-current" aria-hidden />
      </span>
    </button>
  );
}
