#!/bin/sh
# Builds out/bloodcity (native), out/city.wasm (what ships) and out/check.wasm (the same with a hash of the state).
set -eu
cd "$(dirname "$0")/.."
BLOOD=${BLOOD:-../toolchain/0.0.23/blood}
FLAGS="--target wasm32-unknown-unknown --emit cdylib --opt ${OPT:-z}"
mkdir -p out
python3 check/fields.py
python3 build/layout.py > out/layout.mjs
(cd engine && "../$BLOOD" build -o ../out/bloodcity)
# bug 4424 of Blood: shifts of u16 go wrong with simd128
export BLOOD_CPU=-mno-simd128
(cd engine && "../$BLOOD" build bloodcity.city_run $FLAGS -o ../out/city.wasm)
rm -rf out/check && cp -r engine out/check && rm -rf out/check/.blood
cat >> out/check/web.blood <<'END'

@export("city_hash")
pub fn city_hash(c: City) -> u64 {
    let out = std.bytes.Bytes.new()
    c.parts(mut out, false)
}
END
(cd out/check && "../../$BLOOD" build bloodcity.city_run $FLAGS -o ../check.wasm)

wasm-opt -Oz --all-features --strip-debug --strip-producers out/city.wasm -o out/city.wasm
python3 build/page.py
ls -l out/*.wasm out/index.html
