import { descLines, displayTitle, productImages, thumbOf, videoHref, type Product } from "../data/products";
import { Link } from "../lib/router";
import { YoutubeIcon } from "./SocialIcons";

export default function ProductCard({ product: p, eager = false }: { product: Product; eager?: boolean }) {
  const title = displayTitle(p);
  const src = productImages(p)[0];
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3.4] overflow-hidden rounded-lg border border-steel-200 bg-white">
        <img
          src={thumbOf(src)}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="size-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {p.video && (
          <a
            href={videoHref(p.video)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch the ${title} video on YouTube`}
            className="absolute bottom-2 right-2 z-10 inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-3 text-sm font-semibold text-brand-900 transition-colors hover:bg-brand-900 hover:text-white"
          >
            <YoutubeIcon className="size-5 text-[#e00]" /> Video
          </a>
        )}
      </div>
      <h3 className="mt-3.5 text-lg font-semibold leading-snug text-brand-900">
        {/* The link covers the whole card; the video button sits above it. */}
        <Link
          href={`/conveyors/${p.id}`}
          className="decoration-belt-500 decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 leading-relaxed text-steel-700">{descLines(p)[0]}</p>
    </article>
  );
}
