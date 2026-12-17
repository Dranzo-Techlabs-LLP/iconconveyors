// Enquiries from the website form, plus orders typed in by hand in the admin panel.
// Stored in MySQL when the site uses it, otherwise in server/data/enquiries.json.
// That file holds customers' details: it is git-ignored and must never be deployed over.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbEnabled, getPool } from "./db.mjs";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "data", "enquiries.json");
export const STATUSES = ["new", "pending", "completed", "closed"];
const LIMITS = {
  name: 120,
  phone: 40,
  company: 160,
  email: 160,
  address: 240,
  product: 160,
  conveyorType: 160,
  material: 200,
  dimensions: 160,
  message: 2000,
  page: 200,
};

export function cleanEnquiry(body, { manual = false } = {}) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = body?.[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().slice(0, max);
  }
  const errors = [];
  if (!out.name) errors.push("Please give your name.");
  const digits = (out.phone || "").replace(/\D/g, "").length;
  if ((!manual || out.phone) && (digits < 7 || digits > 15)) errors.push("Please give a phone number we can call.");
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) errors.push("That email address does not look right.");
  return { errors, out };
}

// ---------- storage ----------
let ready;
function table() {
  // Created on first use, so starting the server never changes the database.
  ready ??= getPool()
    .query(
      `CREATE TABLE IF NOT EXISTS enquiries (
        id      VARCHAR(40) PRIMARY KEY,
        created DATETIME(3) NOT NULL,
        status  VARCHAR(20) NOT NULL,
        data    JSON        NOT NULL,
        INDEX (created)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    )
    .catch((e) => {
      ready = undefined;
      throw e;
    });
  return ready;
}

function readFile() {
  if (!fs.existsSync(FILE)) return [];
  // A damaged file must raise an error here, not be replaced by an empty list.
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}
function writeFile(list) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE); // all or nothing, even if the process dies half way
}

export async function listEnquiries() {
  if (!dbEnabled) return readFile().sort((a, b) => b.created.localeCompare(a.created));
  await table();
  const [rows] = await getPool().query("SELECT id, created, status, data FROM enquiries ORDER BY created DESC LIMIT 5000");
  return rows.map((r) => ({
    ...(typeof r.data === "string" ? JSON.parse(r.data) : r.data),
    id: r.id,
    created: new Date(r.created).toISOString(),
    status: r.status,
  }));
}

export async function addEnquiry(data, { source, status = "new" }) {
  const row = { ...data, id: crypto.randomUUID(), created: new Date().toISOString(), status, source };
  if (!dbEnabled) {
    writeFile([...readFile(), row]);
    return row;
  }
  await table();
  const { id, created, status: s, ...rest } = row;
  await getPool().query("INSERT INTO enquiries (id, created, status, data) VALUES (?, ?, ?, ?)", [
    id,
    new Date(created),
    s,
    JSON.stringify(rest),
  ]);
  return row;
}

/** Change the status or the private note. Returns false if it does not exist. */
export async function updateEnquiry(id, { status, note }) {
  if (!dbEnabled) {
    const list = readFile();
    const row = list.find((r) => r.id === id);
    if (!row) return false;
    if (status) row.status = status;
    if (note !== undefined) row.note = note;
    writeFile(list);
    return true;
  }
  await table();
  const [rows] = await getPool().query("SELECT status, data FROM enquiries WHERE id = ?", [id]);
  if (!rows[0]) return false;
  const data = typeof rows[0].data === "string" ? JSON.parse(rows[0].data) : rows[0].data;
  if (note !== undefined) data.note = note;
  await getPool().query("UPDATE enquiries SET status = ?, data = ? WHERE id = ?", [status || rows[0].status, JSON.stringify(data), id]);
  return true;
}

export async function removeEnquiry(id) {
  if (!dbEnabled) {
    const list = readFile();
    const next = list.filter((r) => r.id !== id);
    if (next.length === list.length) return false;
    writeFile(next);
    return true;
  }
  await table();
  const [r] = await getPool().query("DELETE FROM enquiries WHERE id = ?", [id]);
  return r.affectedRows > 0;
}

// ---------- flood protection ----------
const WINDOW = 10 * 60 * 1000;
const hits = new Map();
/** At most 5 enquiries per visitor, and 60 in total, every ten minutes. */
export function allowEnquiry(req) {
  const now = Date.now();
  const who = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?")
    .split(",")[0]
    .trim();
  for (const [k, times] of hits) {
    const live = times.filter((t) => now - t < WINDOW);
    if (live.length) hits.set(k, live);
    else hits.delete(k);
  }
  const mine = hits.get(who) || [];
  const total = [...hits.values()].reduce((n, t) => n + t.length, 0);
  // The visitor address can be forged in a header, so the overall cap matters too.
  if (mine.length >= 5 || total >= 60) return false;
  hits.set(who, [...mine, now]);
  return true;
}
