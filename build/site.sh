#!/bin/sh
# The folder to put on a host: the page, its mayors and its cities. Run it after build/build.sh.
# build/site.sh FOLDER, with SOURCE=address of the repository for the link in the page.
set -e
cd "$(dirname "$0")/.."
: "${1:?give the folder}"
SOURCE="${SOURCE:-https://github.com/SuarezPM/bloodopolis}" sh build/page.sh
mkdir -p "$1/mayors" "$1/cities"
python3 build/site.py "$1"; cp build/vercel.json "$1/"
cp docs/social-card.png "$1/card.png"
cp out/mayors/*.wasm out/mayors/index.json "$1/mayors/"
cp out/cities/*.cty "$1/cities/"
cp LICENSE "$1/LICENSE.txt"; cp NOTICE "$1/NOTICE.txt"
