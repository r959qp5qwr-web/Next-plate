# level to -16 LUFS with a plain gain and a peak stop; silence stays silence
i=$(ffmpeg -hide_banner -nostats -i mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
g=$(python3 -c "print(round(-15.7-($i),2))")
ffmpeg -loglevel error -y -i mix.wav -af "volume=${g}dB,aresample=192000,alimiter=limit=0.70:attack=3:release=90:level=0,aresample=48000" -c:a pcm_s16le public/sound.wav
ffmpeg -hide_banner -nostats -i public/sound.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|LRA:" | tail -4
