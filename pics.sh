#!/bin/zsh
# Pictures of the real app without a window: pics.sh LIST.json FOLDER
cd "${0:A:h}"
mkdir -p $2/conf $2/root && cp $1 $2/shots.json && cp test_brain.py $2/conf/brain.py
perl -e 'alarm 70; exec @ARGV' "build/Aran-1 Code.app/Contents/MacOS/Aran-1 Code" --test $2 --only none
for f in $2/*.png; do sips -Z 1360 $f > /dev/null; done
