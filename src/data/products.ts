import productsJson from "../../server/data/products.json";
import { displayTitle } from "../../server/shared/titles.mjs";

export { displayTitle };

export type Category =
  | "Belt"
  | "Screw"
  | "Roller"
  | "Chain"
  | "Loading"
  | "Packaging"
  | "Specialty";

export const CATEGORIES: Category[] = [
  "Belt",
  "Screw",
  "Roller",
  "Chain",
  "Loading",
  "Packaging",
  "Specialty",
];

export type Product = {
  id: string;
  title: string;
  desc: string;
  img: string; // primary image (kept = images[0] for backward compatibility)
  images?: string[]; // full gallery
  category: Category;
  tag?: string;
  video?: string;
};

// Resolve the gallery for a product; falls back to the single img.
export function productImages(p: Product): string[] {
  const list = (p.images && p.images.length ? p.images : [p.img]).filter(Boolean);
  return list.length ? list : [p.img];
}

// Small WebP copies made by `npm run sync:live`. Photos uploaded later through the
// admin panel have none yet, so those show the original file.
const thumbs = import.meta.glob("../assets/thumbs/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
export function thumbOf(src: string): string {
  const m = /^\/products\/([^/]+)\.([^./]+)$/.exec(src);
  return (m && thumbs[`../assets/thumbs/${m[1]}__${m[2]}.webp`]) || src;
}

/** Descriptions hold either one paragraph or one point per line. */
export const descLines = (p: Pick<Product, "desc">) =>
  p.desc
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Every word has to appear somewhere in the product's text. */
export function matches(p: Product, query: string) {
  const text = `${displayTitle(p)} ${p.title} ${p.desc} ${p.category} ${p.tag ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => text.includes(w.length > 4 ? w.replace(/s$/, "") : w));
}

export function youtubeId(url?: string) {
  if (!url) return null;
  return /(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/.exec(url)?.[1] ?? null;
}

/** Link to the film. The admin field sometimes holds two addresses: use the first. */
export function videoHref(url?: string) {
  return url?.trim().split(/\s+/)[0] || undefined;
}

// Bundled snapshot: used until /api/products responds, and as the only
// source when the site is deployed statically without the admin API.
export const defaultProducts = productsJson as unknown as Product[];

export async function fetchProducts(): Promise<Product[] | null> {
  try {
    const r = await fetch("/api/products");
    if (!r.ok) return null;
    const d = await r.json();
    return Array.isArray(d) && d.length ? (d as Product[]) : null;
  } catch {
    return null;
  }
}
