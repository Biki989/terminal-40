#!/usr/bin/env bash
# Sequenced media pipeline: architecture stills -> videos -> remaining stills.
# Keeps requests under the image API's ~10/min ceiling.
set -u
cd /home/z/my-project
LOG=terminal-40-assets/pipeline.log
: > "$LOG"
echo "== arch stills $(date -u +%H:%M:%S)" >> "$LOG"
bun scripts/gen/run-images.ts --only=arch/ --concurrency=3 >> "$LOG" 2>&1
echo "== videos $(date -u +%H:%M:%S)" >> "$LOG"
bun scripts/gen/run-videos.ts >> "$LOG" 2>&1 &
VIDEOS=$!
echo "== remaining stills $(date -u +%H:%M:%S)" >> "$LOG"
bun scripts/gen/run-images.ts --only=life/,gallery/,events/,outlets/ --concurrency=4 >> "$LOG" 2>&1
echo "== stills done $(date -u +%H:%M:%S)" >> "$LOG"
wait "$VIDEOS"
echo "== videos done $(date -u +%H:%M:%S)" >> "$LOG"
echo "== pipeline finished" >> "$LOG"
