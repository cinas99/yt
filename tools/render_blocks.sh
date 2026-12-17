# slug id total : takes the next free 300-frame block until none is left
cd /home/claude/om/OpenMontage/remotion-composer; P=/home/claude/om/OpenMontage/projects/$1; O=$P/work/seg; mkdir -p $O
for ((a=0;a<$3;a+=300)); do n=$(printf %05d $a); mkdir $O/$n.lock 2>/dev/null || continue; b=$((a+299)); [ $b -ge $3 ] && b=$(($3-1))
for try in 1 2; do npx remotion render /tmp/fb_$2 $2 $O/$n.mp4 --browser-executable=/usr/bin/google-chrome --frames=$a-$b --concurrency=1 --muted --crf=17 --pixel-format=yuv420p > $O/$n.log 2>&1 && break; done; echo "$n $?" >> $O/done.log; done
