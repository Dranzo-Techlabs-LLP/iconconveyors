// Icon Conveyors admin API.
// Storage: MySQL when DB_* env vars are set (.env), else the JSON files in
// server/data. Uploaded images always go to public/products.
import "dotenv/config";
import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  dbEnabled,
  initSchema,
  getAdmin,
  seedDefaultAdmin,
  readProductsDB,
  writeProductsDB,
  readContentDB,
  writeContentDB,
} from "./db.mjs";
import {
  STATUSES,
  addEnquiry,
  allowEnquiry,
  cleanEnquiry,
  listEnquiries,
  removeEnquiry,
  updateEnquiry,
} from "./enquiries.mjs";
import { renderPage, sitemap } from "./seo.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data", "products.json");
const CONTENT_FILE = path.join(__dirname, "data", "content.json");
const UPLOAD_DIR = path.join(__dirname, "..", "public", "products");
// `--dev`: Vite is in front. Ignore PORT (it belongs to Vite) and any old build.
const DEV = process.argv.includes("--dev");
const PORT = (!DEV && process.env.PORT) || process.env.ADMIN_API_PORT || 5174;

// Credentials: override with env ICON_ADMIN_USER / ICON_ADMIN_PASS if desired.
const ADMIN_USER = process.env.ICON_ADMIN_USER || "iconadmin";
const ADMIN_PASS_SHA256 =
  process.env.ICON_ADMIN_PASS
    ? crypto.createHash("sha256").update(process.env.ICON_ADMIN_PASS).digest("hex")
    : "d0903cb5ce0f5ca491e6a1490b3469e38de941806bfcb2d13051c81a4940c430";

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12h sessions
const tokens = new Map(); // token -> expiry epoch ms

const app = express();
app.use(express.json({ limit: "1mb" }));

// ---------- storage (MySQL or JSON files) ----------
function readProductsFile() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeProductsFile(list) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}
function readContentFile() {
  return JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
}
function writeContentFile(obj) {
  fs.mkdirSync(path.dirname(CONTENT_FILE), { recursive: true });
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(obj, null, 2));
}
// Unified async storage API — routes await these regardless of backend.
const readProducts = () => (dbEnabled ? readProductsDB() : readProductsFile());
const writeProducts = (list) => (dbEnabled ? writeProductsDB(list) : writeProductsFile(list));
const readContent = () => (dbEnabled ? readContentDB() : readContentFile());
const writeContent = (obj) => (dbEnabled ? writeContentDB(obj) : writeContentFile(obj));
// Deep-merge incoming patch onto existing content. Arrays are replaced wholesale
// (so an edited list is saved exactly as sent), plain objects are merged by key.
function deepMerge(base, patch) {
  if (Array.isArray(patch)) return patch;
  if (patch && typeof patch === "object" && base && typeof base === "object" && !Array.isArray(base)) {
    const out = { ...base };
    for (const k of Object.keys(patch)) out[k] = deepMerge(base[k], patch[k]);
    return out;
  }
  return patch;
}
function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";
}
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const exp = tokens.get(token);
  if (!exp || exp < Date.now()) return res.status(401).json({ error: "Unauthorized" });
  next();
}
// Wrap an async route so storage/DB errors become a clean 500 instead of a crash.
const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => {
    console.error("[api error]", e);
    if (!res.headersSent) res.status(500).json({ error: "Server error: " + e.message });
  });
const CATEGORIES = ["Belt", "Screw", "Roller", "Chain", "Loading", "Packaging", "Specialty"];
function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  const out = {};
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) errors.push("Title is required");
    else out.title = body.title.trim();
  }
  if (!partial || body.desc !== undefined) {
    if (typeof body.desc !== "string" || !body.desc.trim()) errors.push("Description is required");
    else out.desc = body.desc.trim();
  }
  if (!partial || body.category !== undefined) {
    if (!CATEGORIES.includes(body.category)) errors.push(`Category must be one of: ${CATEGORIES.join(", ")}`);
    else out.category = body.category;
  }
  if (!partial || body.images !== undefined || body.img !== undefined) {
    let images = Array.isArray(body.images)
      ? body.images.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim())
      : [];
    if (!images.length && typeof body.img === "string" && body.img.trim())
      images = [body.img.trim()];
    if (body.images !== undefined || body.img !== undefined) {
      if (!images.length) {
        if (!partial) errors.push("At least one image is required — upload one");
      } else {
        out.images = images;
        out.img = images[0]; // keep img in sync as the primary image
      }
    }
  }
  if (body.tag !== undefined) out.tag = String(body.tag).trim() || undefined;
  if (body.video !== undefined) {
    const v = String(body.video).trim();
    if (v && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(v))
      errors.push("Video must be a YouTube link (youtube.com or youtu.be)");
    else out.video = v || undefined;
  }
  return { errors, out };
}

// ---------- auth ----------
// Checks the admin_users DB table first (manageable via SQL/phpMyAdmin), then
// falls back to the ICON_ADMIN_USER/PASS env vars or the built-in default.
app.post("/api/login", wrap(async (req, res) => {
  const { userid, password } = req.body || {};
  const hash = crypto.createHash("sha256").update(String(password ?? "")).digest("hex");
  let ok = false;
  if (dbEnabled) {
    const row = await getAdmin(String(userid ?? ""));
    if (row) ok = String(row.pass_sha256).toLowerCase() === hash;
  }
  if (!ok) ok = userid === ADMIN_USER && hash === ADMIN_PASS_SHA256;
  if (!ok) return res.status(401).json({ error: "Invalid user ID or password" });
  const token = crypto.randomBytes(32).toString("hex");
  tokens.set(token, Date.now() + TOKEN_TTL_MS);
  res.json({ token });
}));

// ---------- site content ----------
app.get("/api/content", wrap(async (_req, res) => {
  res.json(await readContent());
}));

app.put("/api/content", auth, wrap(async (req, res) => {
  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ error: "Expected a content object" });
  }
  const merged = deepMerge(await readContent(), req.body);
  await writeContent(merged);
  res.json(merged);
}));

// ---------- products ----------
app.get("/api/products", wrap(async (_req, res) => {
  res.json(await readProducts());
}));

app.post("/api/products", auth, wrap(async (req, res) => {
  const { errors, out } = validateProduct(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });
  const list = await readProducts();
  let id = slugify(out.title);
  while (list.some((p) => p.id === id)) id += "-2";
  const product = { id, ...out };
  list.push(product);
  await writeProducts(list);
  res.status(201).json(product);
}));

app.put("/api/products/:id", auth, wrap(async (req, res) => {
  const list = await readProducts();
  const i = list.findIndex((p) => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: "Product not found" });
  const { errors, out } = validateProduct(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });
  // explicit undefined removes optional fields (tag / video)
  list[i] = { ...list[i], ...out };
  if (req.body.tag === "" || req.body.tag === null) delete list[i].tag;
  if (req.body.video === "" || req.body.video === null) delete list[i].video;
  await writeProducts(list);
  res.json(list[i]);
}));

app.delete("/api/products/:id", auth, wrap(async (req, res) => {
  const list = await readProducts();
  const i = list.findIndex((p) => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: "Product not found" });
  const [removed] = list.splice(i, 1);
  await writeProducts(list);
  res.json(removed);
}));

// reorder: body = array of ids in the new order
app.put("/api/products-order", auth, wrap(async (req, res) => {
  const ids = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: "Expected an array of ids" });
  const list = await readProducts();
  const byId = new Map(list.map((p) => [p.id, p]));
  const next = ids.map((id) => byId.get(id)).filter(Boolean);
  for (const p of list) if (!ids.includes(p.id)) next.push(p);
  await writeProducts(next);
  res.json(next);
}));

// ---------- enquiries and orders ----------
app.post("/api/enquiries", wrap(async (req, res) => {
  // Hidden field that only bots fill in. Answer as if it worked, and store nothing.
  if (req.body?.website) return res.json({ ok: true });
  const { errors, out } = cleanEnquiry(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });
  if (!allowEnquiry(req))
    return res.status(429).json({ error: "Too many enquiries were sent in a short time. Please wait ten minutes or call us." });
  await addEnquiry(out, { source: "website" });
  res.status(201).json({ ok: true });
}));

app.get("/api/enquiries", auth, wrap(async (_req, res) => {
  res.json(await listEnquiries());
}));

app.post("/api/enquiries/manual", auth, wrap(async (req, res) => {
  const { errors, out } = cleanEnquiry(req.body, { manual: true });
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });
  const status = STATUSES.includes(req.body.status) ? req.body.status : "pending";
  res.status(201).json(await addEnquiry(out, { source: "manual", status }));
}));

app.patch("/api/enquiries/:id", auth, wrap(async (req, res) => {
  const { status, note } = req.body || {};
  if (status !== undefined && !STATUSES.includes(status)) return res.status(400).json({ error: "Unknown status" });
  const patch = { status, note: note === undefined ? undefined : String(note).slice(0, 1000) };
  if (!(await updateEnquiry(req.params.id, patch))) return res.status(404).json({ error: "Entry not found" });
  res.json({ ok: true });
}));

app.delete("/api/enquiries/:id", auth, wrap(async (req, res) => {
  if (!(await removeEnquiry(req.params.id))) return res.status(404).json({ error: "Entry not found" });
  res.json({ ok: true });
}));

// ---------- image upload ----------
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = (path.extname(file.originalname) || ".jpg").toLowerCase();
    const base = slugify(req.query.name || path.basename(file.originalname, ext));
    let name = base + ext;
    let n = 2;
    while (fs.existsSync(path.join(UPLOAD_DIR, name))) name = `${base}-${n++}${ext}`;
    cb(null, name);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    /^image\/(jpeg|png|webp|gif|avif)$/.test(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Only image files are allowed (jpg, png, webp, gif, avif)")),
});

app.post("/api/upload", auth, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: "No file received" });
    res.json({ path: "/products/" + req.file.filename });
  });
});

// serve uploaded images directly too (useful if the vite server isn't fronting /products)
app.use("/products", express.static(UPLOAD_DIR));

// ---------- production: serve the built front-end (single-process deploy) ----------
// When a Vite build exists at ../dist, this Node process serves the whole site
// (pages + /api) so it can run standalone behind Cloudflare/Nginx. In local dev
// there is no dist/ and Vite serves the front-end instead.
const DIST_DIR = path.join(__dirname, "..", "dist");
if (!DEV && fs.existsSync(DIST_DIR)) {
  app.get("/sitemap.xml", wrap(async (_req, res) => {
    res.type("application/xml").send(sitemap(await readProducts()));
  }));
  // Built files carry a hash in their name, so browsers may keep them for good.
  app.use("/assets", express.static(path.join(DIST_DIR, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  app.use(express.static(DIST_DIR, { index: false }));
  // Every other address is a page: send the app with that page's own title and status.
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
    wrap(async () => {
      // Read each time: a new build names new files, and an old page held in memory
      // would point at ones that are gone and come up blank.
      const template = await fs.promises.readFile(path.join(DIST_DIR, "index.html"), "utf8");
      const { status, html } = renderPage(template, req.path, await readProducts());
      res.status(status).type("html").set("Cache-Control", "no-cache").send(html);
    })(req, res);
  });
}

async function start() {
  if (dbEnabled) {
    try {
      await initSchema();
      const seeded = await seedDefaultAdmin(ADMIN_USER, ADMIN_PASS_SHA256);
      if (seeded) console.log(`[admin-api] seeded default admin "${ADMIN_USER}"`);
    } catch (e) {
      console.error("[admin-api] DB init failed:", e.message);
    }
  }
  app.listen(PORT, () => {
    console.log(
      `[admin-api] listening on http://localhost:${PORT} — storage: ${
        dbEnabled ? `MySQL (${process.env.DB_NAME}@${process.env.DB_HOST})` : "JSON files"
      }`
    );
  });
}
start();
