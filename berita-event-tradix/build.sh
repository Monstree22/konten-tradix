#!/bin/sh
# One command rebuilds the film (needs ffmpeg 7+ on PATH): events → mix → picture → master → reading check.
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB; HERE=$(cd "$(dirname "$0")" && pwd); cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/audio/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_id.srt"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/berita-event-tradix.mp4" 24 0
node core/render/readcheck.mjs "$HERE" --size 1080x1920
