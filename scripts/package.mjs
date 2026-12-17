// Pack the current build for the server:  npm run package
// Data files and product photos stay out on purpose: the live ones are the real ones.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const name = "icon-update";
const out = path.join(root, name);
const copy = (from, to = from) => fs.cpSync(path.join(root, from), path.join(out, to), { recursive: true });

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "server"), { recursive: true });
copy("dist");
fs.rmSync(path.join(out, "dist", "products"), { recursive: true, force: true });
for (const f of fs.readdirSync(path.join(root, "server"))) if (f.endsWith(".mjs")) copy(`server/${f}`);
copy("server/shared");
copy("package.json");
// Linux refuses a script with Windows line endings, and Git on Windows may add them.
const script = fs.readFileSync(path.join(root, "scripts", "update.sh"), "utf8").replace(/\r\n/g, "\n");
fs.writeFileSync(path.join(out, "update.sh"), script);
execFileSync("tar", ["-czf", `${name}.tar.gz`, name], { cwd: root });
fs.rmSync(out, { recursive: true, force: true });
console.log(`${name}.tar.gz  ${(fs.statSync(path.join(root, `${name}.tar.gz`)).size / 1e6).toFixed(1)} MB`);
