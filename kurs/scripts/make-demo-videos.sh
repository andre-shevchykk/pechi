#!/usr/bin/env bash
# Робить 5 демо-уроків (по 40 с) як зашифрований HLS (AES-128) у kurs/media/<n>/.
# Справжні уроки кодуються так само: замініть -f lavfi ... на -i ваш_файл.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
for n in 1 2 3 4 5; do
  d="media/$n"; rm -rf "$d"; mkdir -p "$d"
  openssl rand 16 > "$d/enc.key"
  printf 'key\n%s\n%s\n' "$d/enc.key" "$(openssl rand -hex 16)" > "$d/keyinfo"
  ffmpeg -loglevel error -y \
    -f lavfi -i "testsrc2=size=1280x720:rate=25:duration=40" \
    -f lavfi -i "sine=frequency=$((300+n*60)):duration=40" \
    -vf "drawtext=text='Урок $n':fontsize=96:fontcolor=white:box=1:boxcolor=black@0.5:x=(w-tw)/2:y=(h-th)/2" \
    -c:v libx264 -preset veryfast -crf 28 -c:a aac -b:a 96k \
    -hls_time 6 -hls_playlist_type vod -hls_key_info_file "$d/keyinfo" \
    -hls_segment_filename "$d/seg%03d.ts" "$d/index.m3u8" 2>/dev/null || \
  ffmpeg -loglevel error -y \
    -f lavfi -i "testsrc2=size=1280x720:rate=25:duration=40" \
    -f lavfi -i "sine=frequency=$((300+n*60)):duration=40" \
    -c:v libx264 -preset veryfast -crf 28 -c:a aac -b:a 96k \
    -hls_time 6 -hls_playlist_type vod -hls_key_info_file "$d/keyinfo" \
    -hls_segment_filename "$d/seg%03d.ts" "$d/index.m3u8"
  rm "$d/keyinfo"
  echo "урок $n: $(ls "$d" | wc -l) файлів"
done
