#!/usr/bin/env bash
# 5 тестових уроків по 40 с у локальне R2 (для перевірки без справжніх відео).
set -euo pipefail
cd "$(dirname "$0")/.."
where="${1:---local}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
for n in 1 2 3 4 5; do
  ffmpeg -loglevel error -y -f lavfi -i "testsrc2=size=1280x720:rate=25:duration=40" \
    -f lavfi -i "sine=frequency=$((300+n*60)):duration=40" -shortest "$tmp/l$n.mp4"
  bash scripts/upload-lesson.sh "$n" "$tmp/l$n.mp4" "$where"
done
