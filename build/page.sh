#!/bin/sh
# Only the page, when the engine hasn't changed.
cd "$(dirname "$0")/.." && python3 build/page.py && node --check --input-type=module < /dev/null && brotli -q 11 -c out/index.html | wc -c
