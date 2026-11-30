#!/bin/sh
# Turn the two scroll clips into the frame sequences the page scrubs through.
# Usage: sh layla/make_frames.sh <clip1: honey pour> <clip2: griddle>
# Then rebuild: python3 layla/build.py
set -e
abs() { echo "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; }
A=$(abs "$1"); B=$(abs "$2")
cd "$(dirname "$0")"
rm -rf frames && mkdir -p frames/a frames/b
ffmpeg -v error -i "$A" -an -vf "fps=16,scale=540:960:flags=lanczos" -c:v libwebp -quality 62 -compression_level 6 frames/a/%03d.webp
ffmpeg -v error -i "$B" -an -vf "fps=12,scale=540:960:flags=lanczos" -c:v libwebp -quality 62 -compression_level 6 frames/b/%03d.webp
# first frame of clip 1 is the poster shown before any frame has loaded
ffmpeg -v error -y -i "$A" -frames:v 1 -vf "scale=540:960:flags=lanczos" -c:v libwebp -quality 70 src/assets/poster.webp
echo "frames/a: $(ls frames/a | wc -l)  frames/b: $(ls frames/b | wc -l)  total: $(du -sh frames | cut -f1)"
