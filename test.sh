#!/bin/zsh
# All tests at once. The parts run side by side, and the app's own window stays invisible. test.sh [part ...]
cd "${0:A:h}"
./build.sh | tail -1
T=$(mktemp -d)
# all scripts share one space: no name may be used twice
for f in $(sed -n 's/.*src="\/\(.*\.js\)".*/\1/p' app.html); do cat $f; echo; done > $T/all.js
node --check $T/all.js || exit 1
B="$PWD/build/Aran-1 Code.app/Contents/MacOS/Aran-1 Code"
if [[ $# -eq 0 ]]; then
  (python3 test_server.py > $T/server.log 2>&1) &
  (node test_mind.js > $T/mind.log 2>&1) &
  (node test_patch.js > $T/patch.log 2>&1) &
  (node test_lessons.js > $T/lessons-py.log 2>&1) &
fi
P=($@); [[ $# -eq 0 ]] && P=(website website2 battle projects mistakes python editor lessons files desk more)
for p in $P; do
  mkdir -p $T/$p/conf $T/$p/root; cp test_brain.py $T/$p/conf/brain.py
  (perl -e 'alarm 112; exec @ARGV' "$B" --test $T/$p --only $p > $T/$p.log 2>&1) &
done
wait
for f in $T/*.log; do echo "${f:t:r}: $(grep -v '^ok' $f | tail -12)"; done
echo "logs in $T"
