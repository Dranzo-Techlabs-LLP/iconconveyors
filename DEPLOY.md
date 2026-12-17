# Putting a new version live

The live site is one Node process (PM2 name `iconconveyors`, port 4321) behind Apache and
Cloudflare. Apache serves `/assets/` and `/products/` from `public_html`; everything else
goes to Node.

| What | Where | Who changes it |
| --- | --- | --- |
| Products, text, enquiries | `iconconveyors/server/data/*.json` | the admin panel only |
| Product photos | `public_html/products` (linked from `public/products`) | the admin panel only |
| Pages and server code | `iconconveyors/dist`, `iconconveyors/server/*.mjs` | a deploy |
| Built files | `public_html/assets` | a deploy |

**Never copy `server/data` or `public/products` from a computer to the server.** That would
replace what the client has published and delete customer enquiries.

## Steps

1. On your computer: `npm run package`. This builds the site and makes `icon-update.tar.gz`.
2. In cPanel File Manager, upload it to `/home/iconconveyors/` (not into `public_html`).
3. In the WHM terminal:

   ```bash
   cd /home/iconconveyors && tar -xzf icon-update.tar.gz && bash icon-update/update.sh
   ```

The script makes a backup, copies the new version, restarts the site and checks it. If a check
fails it puts the old version back. It ends with `Done.` or says what stopped it.

4. Open https://iconconveyors.com/ and send one test enquiry. It should appear in
   `/admin` under "Enquiries & Orders". Delete it there afterwards.

No `npm install` is needed unless a server package changed (`express`, `multer`, `mysql2`, `dotenv`).

## Local work

- `npm run dev:local` runs the site on your computer with the JSON files in the repo.
- `npm run dev` uses the database in `.env`. If that is a live database, edits are live.
- `npm run sync:live` refreshes the repo copy of products and photos from the live site. It only reads.
