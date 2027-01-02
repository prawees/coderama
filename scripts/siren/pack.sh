#!/bin/bash
# bash scripts/siren/pack.sh : puts the newest game files into the built site, stamps them, and pushes the result to the branch coderama-site
set -e
cd "$(dirname "$0")/../.."
[ -d out/_next ] || { echo "build first: NEXT_PUBLIC_SHARE_URL=coderama.online npm run build"; exit 1; }
rm -rf out/game && cp -r public/game out/game && cp public/index.html public/teach.html public/room.php public/sw.js public/privacy.html public/moved.html public/welcome.html public/og.jpg public/icon-*.png public/favicon.png public/manifest.json public/.htaccess out/
node scripts/stamp-game.mjs
printf '<IfModule mod_headers.c>\n  Header set Cache-Control "public, max-age=31536000, immutable"\n</IfModule>\n' > out/_next/static/.htaccess
echo coderama > out/.coderama-site
S=$(mktemp -d); cp -a out/. $S/; cd $S; git init -q -b coderama-site; git config user.name prawees; git config user.email smprawee@gmail.com; git add -A -f; git commit -q -m "Code Rama, built site $(TZ=Asia/Bangkok date '+%d %b %H:%M')"; git remote add origin https://github.com/prawees/coderama; git push -q -f origin coderama-site && git rev-parse HEAD
