// Refresh the repo's catalogue snapshot from the live site, so local work and the
// bundled fallback match what the client has published through the admin panel.
// Reads from the live site only; it never writes to it.   npm run sync:live
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ORIGIN = process.env.ICON_ORIGIN || "https://www.iconconveyors.com";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "server", "data");
const photoDir = path.join(root, "public", "products");
const thumbDir = path.join(root, "src", "assets", "thumbs");

async function getJson(url) {
  const r = await fetch(ORIGIN + url);
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.json();
}

const products = await getJson("/api/products");
const content = await getJson("/api/content");
if (!Array.isArray(products) || !products.length || !content.hero)
  throw new Error("Live data looks wrong, nothing was written");

fs.mkdirSync(thumbDir, { recursive: true });
const photos = [...new Set(products.flatMap((p) => (p.images?.length ? p.images : [p.img])))];
for (const url of photos) {
  const name = path.basename(url);
  const file = path.join(photoDir, name);
  if (!fs.existsSync(file)) {
    const r = await fetch(ORIGIN + url);
    const buf = Buffer.from(await r.arrayBuffer());
    const expected = Number(r.headers.get("content-length")) || buf.length;
    if (!r.ok || buf.length !== expected) throw new Error(`Incomplete download: ${name}`);
    fs.writeFileSync(file, buf);
    console.log("photo +", name);
  }
  // Small WebP used on catalogue cards; the product page still shows the original.
  await sharp(file)
    .rotate()
    .resize({ width: 640, height: 760, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 74 })
    .toFile(path.join(thumbDir, name.replace(/\.[^.]+$/, "") + "__" + path.extname(name).slice(1) + ".webp"));
}
fs.writeFileSync(path.join(dataDir, "products.json"), JSON.stringify(products, null, 2) + "\n");
fs.writeFileSync(path.join(dataDir, "content.json"), JSON.stringify(content, null, 2) + "\n");
console.log(`${products.length} products, ${photos.length} photos, ${Object.keys(content).length} content sections`);
