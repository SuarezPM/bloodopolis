#!/bin/sh
# Builds the original engine for the comparison: SRC is the engine's source at the commit of NOTICE, with stray-read.diff.
set -eu
cd "$(dirname "$0")/.."
SRC=${SRC:-../labdata/micropolis/fixed} STUB=${STUB:-../study/pilot/micropolis} OUT=${OUT:-../labdata/micropolis/reference}
clang++ -O2 -ffp-contract=off -std=c++17 -w -I"$STUB/stub" -include "$STUB/quad32.h" -Icheck -I"$SRC" check/reference.cpp $(ls "$SRC"/*.cpp | grep -v /emscripten.cpp) -o "$OUT"
