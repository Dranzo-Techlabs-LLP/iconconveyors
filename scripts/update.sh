#!/bin/bash
# Put a new build on the server. Run from the unpacked package:  bash update.sh
# Never touches: server/data (products, website text, enquiries), public/products (photos), .env
set -euo pipefail

APP=${APP:-/home/iconconveyors/iconconveyors}
WEB=${WEB:-/home/iconconveyors/public_html}
NAME=${NAME:-iconconveyors}
URL=${URL:-http://127.0.0.1:4321}
PUBLIC=${PUBLIC:-https://iconconveyors.com}
NEW=$(cd "$(dirname "$0")" && pwd)

fail() { echo "STOPPED: $1"; exit 1; }
[ -f "$NEW/dist/index.html" ] || fail "this folder has no build in it"
[ -f "$APP/server/index.mjs" ] || fail "no app found in $APP"
[ -d "$WEB/assets" ] || fail "no assets folder in $WEB"
[ "$NEW" != "$APP" ] || fail "unpack the package outside the app folder"
[ ! -e "$NEW/server/data" ] || fail "this package contains data files and must not be used"

count() { curl -fsS -m 20 "$URL/api/products" | grep -o '"id"' | wc -l; }
before=$(count) || fail "the running site does not answer at $URL"

BACKUP="$(dirname "$APP")/backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP"
chmod 700 "$BACKUP"
cp -a "$APP/dist" "$APP/server" "$APP/package.json" "$BACKUP/"
echo "Backup: $BACKUP"

undo() {
  trap - ERR
  echo "Something went wrong. Putting the old version back."
  rm -rf "$APP/dist"
  cp -a "$BACKUP/dist" "$APP/dist"
  cp -a "$BACKUP"/server/*.mjs "$APP/server/"
  cp -a "$BACKUP/package.json" "$APP/package.json"
  pm2 restart "$NAME" >/dev/null
  echo "The old version is running again."
  exit 1
}
trap undo ERR

# 1. Built files first, so no page ever asks for one that is not there yet.
# Old ones stay: visitors with the old page open still need them.
for f in "$NEW"/dist/assets/*; do
  to="$WEB/assets/$(basename "$f")"
  cp "$f" "$to"
  chmod 644 "$to"
  chown --reference="$APP/server/index.mjs" "$to" 2>/dev/null || true
  cmp -s "$f" "$to"
done
echo "Assets copied and compared: $(ls "$NEW/dist/assets" | wc -l)"

# 2. Server code, then the pages.
mkdir -p "$APP/server/shared"
cp "$NEW"/server/*.mjs "$APP/server/"
cp "$NEW"/server/shared/* "$APP/server/shared/"
cp "$NEW/package.json" "$APP/package.json"
rm -rf "$APP/dist.new"
cp -r "$NEW/dist" "$APP/dist.new"
rm -rf "$APP/dist"
mv "$APP/dist.new" "$APP/dist"
chown -R --reference="$APP/server/data" "$APP/dist" "$APP"/server/*.mjs "$APP/server/shared" "$APP/package.json" 2>/dev/null || true

# 3. Restart and check that it really works.
pm2 restart "$NAME" >/dev/null
after=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  sleep 1
  after=$(count 2>/dev/null) && [ "$after" -gt 0 ] && break
done
[ "$after" = "$before" ]
for page in / /conveyors /privacy /sitemap.xml; do curl -fsS -m 20 -o /dev/null "$URL$page"; done
script=$(curl -fsS "$URL/" | grep -oE '/assets/index-[^"]+\.js' | head -1)
[ -n "$script" ] && [ -f "$WEB$script" ]
trap - ERR

# Seen from outside, through Cloudflare and Apache. Those can change what the app is asked for.
for page in / /conveyors /conveyors/belt-conveyor; do
  got=$(curl -s -m 20 -o /dev/null -w '%{http_code}' "$PUBLIC$page") || true
  [ "$got" = 200 ] || echo "WARNING: $PUBLIC$page answers $got, expected 200. Check the site now."
done

echo "Done. $after products, same as before. Old version kept in $BACKUP"
