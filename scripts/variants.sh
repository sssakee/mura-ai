#!/bin/sh
# Жәдігер суреттерінің кіші нұсқалары (srcset үшін): 240/480/800 px ені, тек түпнұсқадан кемінде 15 % кіші болса.
# Ереже src/components.tsx-тегі srcSetOf()-пен бірдей. Қолдану: sh scripts/variants.sh
cd "$(dirname "$0")/../public/images/artifacts" || exit 1
for f in *.webp; do
  case "$f" in *-240.webp|*-480.webp|*-800.webp) continue ;; esac
  w=$(webpinfo -summary "$f" | grep -m1 -oE 'Width: [0-9]+' | grep -oE '[0-9]+')
  for v in 240 480 800; do
    out="${f%.webp}-$v.webp"
    if [ $((v * 100)) -lt $((w * 85)) ] && [ ! -f "$out" ]; then
      cwebp -quiet -q 80 -alpha_q 90 -m 6 -resize "$v" 0 "$f" -o "$out"
    fi
  done
done
