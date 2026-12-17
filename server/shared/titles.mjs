// Used by the browser and the server, so a page title and its search listing agree.

const SPELLING = [
  [/\bsprial\b/gi, "spiral"],
  [/\bcheyron\b/gi, "chevron"],
];
const KEEP_CAPS = /^(SS|MS|UV|PVC|LPG|FFS|U|Z)$/;

/** Titles are typed in many styles in the admin panel; show them in one. */
export function displayTitle(product) {
  const fixed = SPELLING.reduce((s, [from, to]) => s.replace(from, to), product.title.trim().replace(/\s+/g, " "));
  return fixed
    .split(" ")
    .map((w, i) => {
      if (KEEP_CAPS.test(w) || w.includes("-")) return w;
      if (i > 0 && /^(with|and|of|for)$/i.test(w)) return w.toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(" ");
}
