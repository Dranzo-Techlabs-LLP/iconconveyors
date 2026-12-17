// Gives every page its own title, description and address in the HTML itself, so
// search engines and link previews do not depend on JavaScript.
import { displayTitle } from "./shared/titles.mjs";

const ORIGIN = (process.env.SITE_ORIGIN || "https://www.iconconveyors.com").replace(/\/+$/, "");
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const FIXED = {
  "/conveyors": {
    title: "Conveyors and packaging machines | Icon Conveyors, Coimbatore",
    description:
      "Browse belt, screw, roller, chain, loading, packaging and special purpose conveyors made to order by Icon Conveyors in Coimbatore. Photos, videos and quick enquiry.",
  },
  "/privacy": {
    title: "Privacy | Icon Conveyors",
    description: "What the Icon Conveyors website records when you send an enquiry, and which outside services it uses.",
  },
};

function pageFor(path, products) {
  // Apache asks for "/" under its own index names, "/index.php" first.
  if (path === "/" || /^\/index\.\w+$/.test(path)) return { home: true };
  if (path === "/admin") return { hidden: true };
  if (FIXED[path]) return { ...FIXED[path] };
  const id = /^\/conveyors\/([^/]+)$/.exec(path)?.[1];
  const p = id && products.find((x) => x.id === id);
  if (!p) return { missing: true };
  const image = (p.images?.length ? p.images[0] : p.img) || "/share.jpg";
  return {
    title: `${displayTitle(p)} | Icon Conveyors, Coimbatore`,
    description: p.desc.replace(/\s+/g, " ").trim().slice(0, 300),
    image: ORIGIN + encodeURI(image),
    crumbs: [
      ["Catalogue", "/conveyors"],
      [displayTitle(p), path],
    ],
  };
}

/** Fill the built index.html for one address. */
export function renderPage(template, rawPath, products) {
  const path = rawPath.replace(/\/+$/, "") || "/";
  const page = pageFor(path, products);
  if (page.home) return { status: 200, html: template };
  if (page.hidden || page.missing) {
    const html = template
      .replace(/(<meta name="robots" content=")[^"]*/, "$1noindex")
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${page.hidden ? "Admin" : "Page not found"} | Icon Conveyors</title>`);
    return { status: page.hidden ? 200 : 404, html };
  }
  const url = ORIGIN + path;
  // Replacement functions, because "$" in a description is special in a replacement string.
  const set = (html, key, value) =>
    html.replace(new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*`), (_, start) => start + esc(value));
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, start) => start + esc(url));
  html = set(html, "description", page.description);
  html = set(html, "og:title", page.title);
  html = set(html, "og:description", page.description);
  html = set(html, "og:url", url);
  html = set(html, "twitter:title", page.title);
  html = set(html, "twitter:description", page.description);
  if (page.image) {
    html = set(html, "og:image", page.image);
    html = set(html, "twitter:image", page.image);
  }
  if (page.crumbs) {
    const data = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: page.crumbs.map(([name, at], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: ORIGIN + at,
      })),
    };
    const json = JSON.stringify(data).replace(/</g, "\\u003c");
    html = html.replace("</head>", () => `<script type="application/ld+json">${json}</script></head>`);
  }
  return { status: 200, html };
}

export function sitemap(products) {
  const paths = ["/", "/conveyors", ...products.map((p) => `/conveyors/${p.id}`), "/privacy"];
  const urls = paths.map((p) => `  <url><loc>${esc(ORIGIN + encodeURI(p))}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
