# bash build.sh   from the clean plates to the finished film. Needs node, ffmpeg and Python with opencv-python, numpy, scipy, soundfile.
# The plates are not in this public repository: put them in in/ as act1, act2, full, small, end322 (owner's Drive, 02_from_gemini).
# The approved clip, when it is here, goes in public/ as clip1_clearing.mp4 (sound taken off with ffmpeg -an) and is used by name.
set -e; cd "$(dirname "$0")"; mkdir -p public out piano
[ -d node_modules ] || npm i
[ -d piano/package ] || (cd piano && npm pack @audio-samples/piano-mp3-velocity8 && tar xzf *.tgz)
cp ../../../hosted/v6/fonts/eb-garamond*.woff2 live/app-mast-ink.png public/
python3 plates.py in public parts & python3 plates.py in public act1 & python3 plates.py in public rice & wait
python3 linen.py public; python3 sound.py; bash master.sh
node render.js out/PROMO_np_r6.mp4
