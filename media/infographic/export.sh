#!/bin/sh
# taykazan.html → PNG (1080×1350) және PDF. Тек жергілікті Chrome, интернет керек емес.
cd "$(dirname "$0")"
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
P=$(mktemp -d)
"$C" --headless=new --user-data-dir="$P" --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1080,1350 --virtual-time-budget=3000 --screenshot="$PWD/taykazan.png" "file://$PWD/taykazan.html"
"$C" --headless=new --user-data-dir="$P" --allow-file-access-from-files --no-pdf-header-footer \
  --virtual-time-budget=3000 --print-to-pdf="$PWD/taykazan.pdf" "file://$PWD/taykazan.html"
rm -rf "$P"
