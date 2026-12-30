#!/bin/bash
# The sound: the approved film's own voice takes, piano and chimes, with room for the new part. Needs numpy and soundfile ($PY) and the motion-reel scripts ($S).
# Nothing is generated here: the takes are in demo/reel, the new one is learns.mp3. Run from this folder.
set -e; R=../../../demo/reel
# the closing line is a take of its own, laid at 21.0 s behind the first
ffmpeg -v error -y -i $R/film4/audio/vo/take-a.mp3 -i $R/film4/audio/vo/end-a.mp3 -filter_complex "[0:a]atrim=0:21,asetpts=PTS-STARTPTS[a];[a][1:a]concat=n=2:v=0:a=1" -ar 44100 -ac 1 audio/vo/calm-a.wav
cp $R/film4/audio/place.py $R/film4/audio/words-calm-a.json audio/
python3 -c "import json;s=json.load(open('$R/film4/audio/segments.json'));json.dump([[a,b,t+(14 if t>18 else 0)] for a,b,t in s],open('audio/segments.json','w'))"
$PY audio/place.py 45.5
# the new part, voiced on 30 December 2026 in the same voice
$PY learns.py
# the same 60 s piano piece: from its start, then into its own closing bars, as in the 31.5 s film
ffmpeg -v error -y -i $R/promo3/audio/src/score-b.mp3 -filter_complex "[0:a]atrim=0:40.5,asetpts=PTS-STARTPTS[a];[0:a]atrim=53.5:60,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=1.5:c1=tri:c2=tri,volume='1-0.27*min(1,max(0,(t-18)/0.8))*min(1,max(0,(32-t)/1.2))':eval=frame" -ar 48000 -ac 2 audio/music.wav
cd ..; node $S/sfx.mjs film-r8; node $S/mix.mjs film-r8 --no-mux
# -16 LUFS, a plain gain after the mix
ffmpeg -v error -y -i film-r8/audio/mix.wav -af volume=-2dB -c:a pcm_s24le film-r8/audio/sound.wav
ffmpeg -hide_banner -nostats -i film-r8/audio/sound.wav -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|Peak:' | tail -2
