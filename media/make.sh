#!/bin/sh
# Makes every picture of the readme and the film, from the game itself.
#   PLAYWRIGHT=... [CHROMIUM=...] sh media/make.sh WORK [film] [pictures]
# Needs the build, out/mayors, the original engine (build/original.sh), ffmpeg with libx264 and libwebp, and for the film
# WORK/mountain-king.flac: Grieg, Peer Gynt Suite no. 1, IV, by the Musopen Symphony, public domain,
#   https://commons.wikimedia.org/wiki/File:Grieg_-_Peer_Gynt_Suite_No._1,_Op._46_-_IV._In_the_Hall_of_the_Mountain_King_(Musopen_Symphony).flac
#   sha256 1c1be6b3e0042ee031cee42a8d151b04c78bfccf3126c4de6271e7b2fdcb6937
set -eu
work=$(realpath "$1"); cd "$(dirname "$0")/.."; shoot() { node media/shoot.mjs "$@"; }
case " $* " in *" film "*)
  echo "1c1be6b3e0042ee031cee42a8d151b04c78bfccf3126c4de6271e7b2fdcb6937  $work/mountain-king.flac" | sha256sum -c --quiet
  i=0; for r in "0 397" "397 564" "564 1243" "1243 1910"; do [ -n "${ONLY:-}" ] && ! echo " $ONLY " | grep -q " $i " || shoot film "$work/part$i.mp4" $r & i=$((i+1)); done; wait
  for i in 0 1 2 3; do echo "file 'part$i.mp4'"; done > "$work/parts.txt"
  ffmpeg -v error -y -ss 88.35 -t 63.65 -i "$work/mountain-king.flac" -af "afade=in:d=0.8,loudnorm=I=-15:TP=-1.5:LRA=14,aresample=48000" -ac 2 "$work/cut.wav"
  v="-map 0:v -c:v libx264 -preset slow -pix_fmt yuv420p"; a="-map 1:a -c:a aac -b:a 160k -movflags +faststart -metadata title=Bloodopolis -shortest"
  ffmpeg -v error -y -f concat -i "$work/parts.txt" -i "$work/cut.wav" $v -b:v 960k -pass 1 -passlogfile "$work/pass" -an -f null -
  ffmpeg -v error -y -f concat -i "$work/parts.txt" -i "$work/cut.wav" $v -b:v 960k -pass 2 -passlogfile "$work/pass" $a docs/bloodopolis.mp4 # under GitHub's 10 MB
  ffmpeg -v error -y -f concat -i "$work/parts.txt" -i "$work/cut.wav" $v -crf 19 $a "$work/bloodopolis-large.mp4"
  # what the readme shows before a click: six moments of the film
  f=""; n=0; for t in 9 13.6 27.6 31.5 42.5 60.4; do f="$f[0:v]trim=$t:$(echo "$t" | awk '{print $1+1.3}'),setpts=PTS-STARTPTS[v$n];"; n=$((n+1)); done
  ffmpeg -v error -y -i "$work/bloodopolis-large.mp4" -filter_complex "$f[v0][v1][v2][v3][v4][v5]concat=n=6:v=1,fps=11,scale=960:-1[v]" -map "[v]" -c:v libwebp_anim -q:v 42 -compression_level 6 -loop 0 docs/film.webp ;;
esac
case " $* " in *" pictures "*)
  o=out/original; bwrap --unshare-all --ro-bind /usr /usr --symlink usr/lib /lib --symlink usr/lib64 /lib64 --dev /dev --ro-bind $o /o --setenv MAPS 32 \
    /o/reference 3072 42 1 /o/core/content/micropolis/cities/kyoto.cty > out/kyoto.maps
  Q=40 shoot wordmark docs/wordmark.webp & Q=42 WIDTH=1000 shoot strips docs/1989-or-blood.webp & Q=40 WIDTH=1000 shoot lands docs/same-land.webp & Q=42 WIDTH=1000 shoot monster docs/monster.webp & wait
  node media/card.mjs "$work/card.png"; magick "$work/card.png" -colors 200 docs/social-card.png; python3 media/badges.py ;;
esac
ls -l docs
