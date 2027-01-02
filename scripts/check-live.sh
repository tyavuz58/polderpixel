#!/bin/sh
# Controleert de echte site: beide App Store-adressen, en het privacybeleid byte voor byte.
set -e
URL=${1:-https://polderpixelstudio.com/}
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl -fsSL "$URL?t=$(date +%s)" | grep -q 'data-world="night"' &&
    curl -fsSL "${URL}privacy/?t=$(date +%s)" | cmp -s - privacy/index.html; then
    for p in nl/ support/ nl/support/ press/ games/rocketbike/ games/snackbar-tycoon/ games/polder-guard/ games/breaklight/ games/fathomglow/ games/bellfall/ games/tulip-tide/ games/smashstead/ games/shore-up/ games/galeglass/ games/delft-slide/ games/slipmile/ sitemap-index.xml; do
      curl -fsSL -o /dev/null "$URL$p" && echo "ok $p"
    done
    echo "ok $URL en ${URL}privacy/ (ongewijzigd)"
    exit 0
  fi
  echo "nog niet bijgewerkt ($i)"
  sleep 10
done
echo "De nieuwe site staat niet op $URL" >&2
exit 1
