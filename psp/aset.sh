#!/bin/sh
# menyiapkan gambar dan suara PSP. pakai dari akar repo: sh psp/aset.sh keluaran folder_font
set -e
out=$1
mkdir -p "$out/snd"
node scripts/build.js >/dev/null
python3 psp/atlas.py dist/index.html "$out" "$2"
cmp "$out/gfx_ids.h" psp/gfx_ids.h
rm "$out/gfx_ids.h"
for m in menu battle; do ffmpeg -v error -y -i assets/music/$m.mp3 -ac 1 -ar 22050 -f s16le "$out/$m.raw"; done
for f in attack defend giveup pedang pemanah penyihir win lose v_miner1 v_miner2 v_miner3 v_sword1 v_sword2 v_sword3 v_archer1 v_archer2 v_archer3 v_spear1 v_spear2 v_spear3 v_mage1 v_mage2 v_mage3 v_giant1 v_giant2 v_giant3; do
  ffmpeg -v error -y -i assets/sounds/$f.mp3 -ac 1 -ar 22050 -f s16le "$out/snd/$f.raw"
done
# ikon dan latar di menu PSP diambil dari layar judul (sekalian uji coba)
gcc -O2 -o /tmp/psphost psp/game.c psp/host.c -lm
dir=$(mktemp -d)
cp "$out/gfx.bin" "$dir/"
(cd "$dir" && /tmp/psphost gfx.bin >/dev/null)
ffmpeg -v error -y -i "$dir/a1.ppm" psp/PIC1.PNG
ffmpeg -v error -y -i "$dir/a1.ppm" -vf "crop=300:167:90:0,scale=144:80:flags=lanczos" psp/ICON0.PNG
