#!/bin/sh
# Builds a copy of the app for the ad's screen captures and starts it on :3100 (step 1 of README.md).
# Sample mode (no Supabase): /m/demo is the site's own sample menu. Only in this copy, the sample
# menu gets a sample bank account so the payment scene can be filmed; safe.mjs blurs it.
set -e
A=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$A/../.." && pwd)
W="$A/.work"
mkdir -p "$W"
rm -rf "$W/adapp" && mkdir -p "$W/adapp"
tar -C "$ROOT" --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./marketing -cf - . | tar -C "$W/adapp" -xf -
ln -s "$ROOT/node_modules" "$W/adapp/node_modules"
cd "$W/adapp"
sed -i 's|if (slug === "demo") return { ...EXAMPLE_MENU, |if (slug === "demo") return { ...EXAMPLE_MENU, pay: { bank: "970436", acct: "0123456789", name: "NGUYEN VAN A" }, |' "src/app/m/[slug]/load.ts"
grep -q 'acct: "0123456789"' "src/app/m/[slug]/load.ts" || { echo "sample bank account patch failed"; exit 1; }
env -u NEXT_PUBLIC_SUPABASE_URL -u NEXT_PUBLIC_SUPABASE_ANON_KEY npm run build > "$W/adapp-build.log" 2>&1 || { echo "BUILD FAILED"; tail -30 "$W/adapp-build.log"; exit 1; }
pkill -f "next start -p 3100" 2>/dev/null || true
sleep 1
(npx next start -p 3100 > "$W/adapp-start.log" 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null localhost:3100/m/demo && break; sleep 1; done
echo "app up on 3100"
