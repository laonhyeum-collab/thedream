cd /tmp/claude-0/s/213663761424/scratchpad/promo
for g in "$@"; do node rec.cjs $g > rec_$g.txt 2>&1; ../py3/bin/python comp.py $g v > comp_$g.txt 2>&1; ../py3/bin/python comp.py $g h >> comp_$g.txt 2>&1; ../py3/bin/python comp.py $g cover >> comp_$g.txt 2>&1; echo "$g: $(tail -1 rec_$g.txt | cut -c1-200) | $(tail -2 comp_$g.txt | tr '\n' ' ')"; done
