# slug id times cols
cd /home/claude/om/OpenMontage/remotion-composer; mkdir -p projects/$1; cp ../projects/$1/*.ts* projects/$1/; rm -rf /tmp/b_$2 /tmp/st_$2; mkdir -p /tmp/st_$2; touch ../projects/$1/public/mix.wav
npx remotion bundle projects/$1/index.tsx --public-dir=$PWD/../projects/$1/public --out-dir=/tmp/b_$2 2>&1 | grep -iE "error|warn" -A5 | head -20
node /tmp/still2.mjs $2 $3 2>&1 | grep -iE "error" -A6 | head -20
ffmpeg -v error -y -pattern_type glob -i "/tmp/st_$2/*.jpeg" -vf scale=400:-1,tile=$4 -frames:v 1 /tmp/sh_$2.jpg
