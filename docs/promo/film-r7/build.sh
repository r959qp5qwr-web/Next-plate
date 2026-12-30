# bash build.sh   from the clean plates and the saved app screens to the finished film. Needs node, ffmpeg and Python with opencv-python, numpy, scipy, soundfile.
# Not in this public repository: in/ (plates full, small, end322), the approved food clip public/clip1_clearing.mp4, and live/ (app screens; shots.js and learned.js draw them).
set -e; cd "$(dirname "$0")"; mkdir -p public out piano
[ -d node_modules ] || npm i
[ -d piano/package ] || (cd piano && npm pack @audio-samples/piano-mp3-velocity8 && tar xzf *.tgz)
cp ../../../hosted/v6/fonts/eb-garamond*.woff2 live/{app-mast-ink,learned-card,pass-title,pass-next,poori-1-breakfast,idli-4-typed,idli-3-lunch-before,endframe}.png public/
python3 plates.py in public & python3 linen.py public & python3 sound.py & wait
bash master.sh; node render.js out/PROMO_np_r7.mp4
