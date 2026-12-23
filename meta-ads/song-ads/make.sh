#!/bin/sh
# make.sh <framesDir> <guide.wav> <outName>: silent file for Instagram + preview with guide beat
set -e
V="-c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p -movflags +faststart"
ffmpeg -nostdin -v error -y -framerate 30 -i "$1/%04d.jpg" $V "$3-SILENT.mp4"
ffmpeg -nostdin -v error -y -i "$3-SILENT.mp4" -i "$2" -c:v copy -af "loudnorm=I=-14:TP=-1.5" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$3-guide-beat.mp4"
