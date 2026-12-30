# eight moments with their times, for a phone screen and for Gemini
cd "$(dirname "$0")/out"; a=""; i=0; for s in 2.4 5.4 13.4 17.2 23.2 26.0 32.0 36.5; do
ffmpeg -loglevel error -y -ss $s -i PROMO_np_r6.mp4 -frames:v 1 -vf "scale=520:-1,pad=520:984:0:60:white,drawtext=fontfile=${FONT}:text='$(python3 -c "print('0\\\\:%04.1f'%$s)")':x=12:y=12:fontsize=36:fontcolor=0x1D1A16" m$i.png; a="$a -i m$i.png"; i=$((i+1)); done
ffmpeg -loglevel error -y $a -filter_complex "xstack=inputs=8:layout=0_0|540_0|1080_0|1620_0|0_1004|540_1004|1080_1004|1620_1004:fill=white" -q:v 2 SHEET_np_promo_r6.jpg
