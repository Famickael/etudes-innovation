#!/bin/sh
# Construit Studio à partir de son code source (studio/source/) et recopie le résultat dans studio/,
# le dossier publié. À lancer à la racine du dépôt après toute modification de studio/source/.
# Ne pas modifier studio/index.html à la main : il est réécrit à chaque construction.
set -eu
ICI="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ICI/studio/source"
[ -d node_modules ] || npm ci
npm test
npm run build
for f in dist/*; do cp "$f" "$ICI/studio/"; done
echo "Studio construit et recopié dans studio/"
