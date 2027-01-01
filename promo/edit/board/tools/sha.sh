#!/bin/bash
# 올릴 것: 경로와 sha
cd ${S:?}; for n in "$@"; do f=up/$n.mp4; [ -f $f ] && [ $f -nt out/$n.mp4 ] && echo "$n $(stat -c%s $f) sha256:$(sha256sum $f | cut -c1-64):$PWD/$f"; [[ $n == *_h ]] && f=out/${n}_cover.jpg && echo "cover sha256:$(sha256sum $f | cut -c1-64):$PWD/$f"; done
