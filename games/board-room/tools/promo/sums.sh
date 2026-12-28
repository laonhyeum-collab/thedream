cd /tmp/claude-0/s/213663761424/scratchpad/promo/out; for g in "$@"; do for x in v.mp4 h.mp4 cover.jpg; do echo "$(sha256sum ${g}_$x | cut -c1-64) ${g}_$x $(stat -c %s ${g}_$x)"; done; done
