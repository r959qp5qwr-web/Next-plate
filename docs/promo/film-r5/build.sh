# bash build.sh   from the three pictures to the finished film. Needs node, ffmpeg and Python with opencv-python, numpy, scipy, soundfile.
# The pictures are not in this public repository: put them in in/ as act1.jpg, act2.jpg, act3.jpg (owner's Drive, 02_from_gemini).
# Clips, when they exist, go in public/ as clip1_clearing.mp4, clip2_boundary.mp4, clip3_resizing.mp4 and are used by name.
set -e; cd "$(dirname "$0")"; mkdir -p public out piano
[ -d node_modules ] || npm i
[ -d piano/package ] || (cd piano && npm pack @audio-samples/piano-mp3-velocity8 && tar xzf *.tgz)
cp ../../../hosted/v6/fonts/eb-garamond*.woff2 live/app-*.png public/
python3 parts.py in public; python3 linen.py public
python3 sound.py; bash master.sh
node render.js out/film.mp4
