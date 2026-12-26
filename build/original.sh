#!/bin/sh
# Fetches the original engine at the commit of NOTICE into out/original, repairs one read outside an array
# (check/original/stray-read.diff) and builds it for the comparison. Needs git, patch and clang.
set -eu
cd "$(dirname "$0")/.."
O=out/original; COMMIT=7fc3e6fc23e9a78a0050a97c1a9f525b06ff4497
if [ ! -d $O/core ]; then
  git clone -q --filter=blob:none --no-checkout https://github.com/SimHacker/MicropolisCore $O/core
  git -C $O/core sparse-checkout set --no-cone /packages/micropolis-engine/src/ /content/micropolis/cities/
  git -C $O/core checkout -q $COMMIT
fi
rm -rf $O/src; cp -r $O/core/packages/micropolis-engine/src $O/src
patch -s -d $O/src -p1 < check/original/stray-read.diff
clang++ -O2 -ffp-contract=off -std=c++17 -w -Icheck/original/stub -include check/original/quad32.h -Icheck -I$O/src check/reference.cpp \
  $(ls $O/src/*.cpp | grep -v /emscripten.cpp) -o $O/reference
echo "$O/reference; the cities are in $O/core/content/micropolis/cities"
