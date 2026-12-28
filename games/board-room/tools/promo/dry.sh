for n in "$@"; do timeout 150 node rec.cjs $n dry > t/dry_$n.txt 2>&1 & done; wait
for n in "$@"; do echo "== $n"; tail -n 5 t/dry_$n.txt | cut -c1-600; done
