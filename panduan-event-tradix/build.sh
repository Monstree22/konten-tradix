#!/bin/sh
# One command rebuilds the film: VO placement → events → picture (3D, software WebGL is slow) → mix → subtitles → master (−14 LUFS). Needs ffmpeg 7+.
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
"$LIB/.venv/bin/python" "$HERE/audio/vo_place.py"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --q 'n=3' --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/audio/mix.py"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_id.srt"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/panduan-event-tradix.mp4" 24 0
node core/render/readcheck.mjs "$HERE" --size 1080x1920
