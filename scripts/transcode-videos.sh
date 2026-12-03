#!/usr/bin/env bash
# Web-sized derivatives of the generated clips: H.264 everywhere (universal),
# a VP9 WebM for the hero, and a poster frame for each.
# Usage: bash scripts/transcode-videos.sh
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=terminal-40-assets/videos
OUT=public/videos
mkdir -p "$OUT"

h264() { # <in> <out> <crf>
  ffmpeg -y -hide_banner -loglevel error -i "$1" -an \
    -c:v libx264 -preset slow -crf "$3" -profile:v high -pix_fmt yuv420p \
    -g 31 -keyint_min 31 -sc_threshold 0 -movflags +faststart "$2"
}

poster() { # <in> <out>
  ffmpeg -y -hide_banner -loglevel error -i "$1" -frames:v 1 -q:v 4 "$2"
}

h264 "$SRC/hero.mp4" "$OUT/hero.mp4" 27
h264 "$SRC/enter.mp4" "$OUT/enter.mp4" 26
h264 "$SRC/concourse.mp4" "$OUT/concourse.mp4" 28
h264 "$SRC/mezzanine.mp4" "$OUT/mezzanine.mp4" 28

for id in hero enter concourse mezzanine; do
  poster "$SRC/$id.mp4" "$OUT/$id-poster.jpg"
done

ffmpeg -y -hide_banner -loglevel error -i "$SRC/hero.mp4" -an \
  -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 2 -g 62 "$OUT/hero.webm"

ls -la "$OUT"
