#!/bin/sh
# Recopie dans studio/ la version construite de Studio (dépôt Famickael/atelier-smi-innovation,
# branche claude/atelier-v1). Le code source reste dans son dépôt : à chaque évolution de Studio,
# y lancer « npm ci && npm run build », puis ici : sh outils/importer-studio.sh chemin/vers/dist
set -eu
SOURCE="${1:?Indiquer le dossier dist/ de Studio}"
ICI="$(cd "$(dirname "$0")/.." && pwd)"
CIBLE="$ICI/studio"
[ -f "$SOURCE/index.html" ] || { echo "index.html introuvable dans $SOURCE" >&2; exit 1; }
mkdir -p "$CIBLE"
for f in index.html sw.js site.webmanifest favicon.svg favicon-32.png apple-touch-icon.png \
         safari-pinned-tab.svg icon-192.png icon-512.png icon-maskable-512.png ei-studio-partage-1200x630.png; do
  cp "$SOURCE/$f" "$CIBLE/$f"
done
# Adresse publique du module dans le portail, puis mesure d'usage du tableau de bord (assets/mesure.js).
python3 - "$CIBLE/index.html" <<'PY'
import sys
chemin = sys.argv[1]
page = open(chemin, encoding="utf-8").read()
ancienne = "https://famickael.github.io/atelier-smi-innovation/"
nouvelle = "https://famickael.github.io/etudes-innovation/studio/"
page = page.replace('content="' + ancienne, 'content="' + nouvelle)
mesure = ('<script src="../assets/config.js?v=3" defer></script>'
          '<script src="../assets/mesure.js?v=1" defer></script>')
if "assets/mesure.js" not in page:
    if page.count("</head>") != 1:
        sys.exit("Balise </head> introuvable ou multiple")
    page = page.replace("</head>", "  " + mesure + "\n  </head>")
open(chemin, "w", encoding="utf-8").write(page)
PY
echo "Studio recopié dans $CIBLE"
