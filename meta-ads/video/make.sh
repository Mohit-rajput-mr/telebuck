#!/bin/bash
# Joins frames and score into the final MP4 (H.264, yuv420p, AAC, about -14 LUFS)
cd "$(dirname "$0")"; F=${FRAMES:-frames}
ffmpeg -y -v error -framerate 30 -i "$F/%04d.jpg" -i score.wav -af "volume=-5.0dB,alimiter=limit=0.82:level=false" -ar 48000 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 17 -c:a aac -b:a 192k -movflags +faststart -t 30 ../Telebuck-film-30s-9x16.mp4
