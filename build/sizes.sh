#!/bin/sh
# Writes SIZES.md from the files that were built.
set -eu
cd "$(dirname "$0")/.."
{
  echo "# Sizes"; echo
  echo "Bytes, measured by \`build/sizes.sh\` ($(${BLOOD:-../toolchain/0.0.23/blood} --version | cut -d' ' -f1-2), $(wasm-opt --version 2>/dev/null || echo 'no wasm-opt'), brotli -q 11)."; echo
  echo "| File | Plain | Brotli | gzip |"; echo "|---|---|---|---|"
  for f in out/city.wasm out/index.html; do
    [ -f "$f" ] && echo "| \`$f\` | $(wc -c < "$f") | $(brotli -q 11 -w 24 -c "$f" | wc -c) | $(gzip -9 -n -c "$f" | wc -c) |"
  done
} > SIZES.md
cat SIZES.md
