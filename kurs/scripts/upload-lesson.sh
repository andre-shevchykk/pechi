#!/usr/bin/env bash
# Шифрує урок у HLS (AES-128) і завантажує в R2.
#   bash scripts/upload-lesson.sh <id уроку> урок.mp4 --remote   (id видно в адмінці: "відео: lessons/<id>")
#   bash scripts/upload-lesson.sh 1 урок1.mp4 --local    # для локальної перевірки
set -euo pipefail
n="$1"; src="$2"; where="${3:---local}"
[[ "$n" =~ ^[0-9]+$ ]] || { echo "id уроку має бути числом"; exit 1; }
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
openssl rand 16 > "$tmp/enc.key"
printf 'key\n%s\n%s\n' "$tmp/enc.key" "$(openssl rand -hex 16)" > "$tmp/keyinfo"
ffmpeg -loglevel error -y -i "$src" \
  -vf "scale=-2:'min(720,ih)'" -c:v libx264 -preset medium -crf 23 -profile:v main \
  -c:a aac -b:a 128k -ac 2 \
  -hls_time 6 -hls_playlist_type vod -hls_key_info_file "$tmp/keyinfo" \
  -hls_segment_filename "$tmp/seg%04d.ts" "$tmp/index.m3u8"
rm "$tmp/keyinfo"
count=0
for f in "$tmp"/*; do
  name="$(basename "$f")"
  type="video/mp2t"; [[ "$name" == index.m3u8 ]] && type="application/vnd.apple.mpegurl"; [[ "$name" == enc.key ]] && type="application/octet-stream"
  npx wrangler r2 object put "kurs-grubka-video/lessons/$n/$name" --file "$f" --content-type "$type" "$where" >/dev/null 2>&1
  count=$((count+1))
done
echo "Урок $n завантажено ($count файлів, $where)"
