#!/bin/bash
# bash make.sh <1|2|3> <framesDir> : builds the final MP4 for one ad (H.264 + AAC, about -14 LUFS)
cd "$(dirname "$0")"; n=$(ls $1-*.wav); n=${n%.wav}
I=$(ffmpeg -nostdin -hide_banner -i $n.wav -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | awk '{print $2}')
ffmpeg -nostdin -y -v error -framerate 30 -i "$2/%04d.jpg" -i $n.wav -af "volume=$(python3 -c "print(-14-($I))")dB,alimiter=limit=0.84:level=false" -ar 48000 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -movflags +faststart -t 15 $n-15s.mp4
