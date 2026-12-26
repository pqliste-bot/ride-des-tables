#!/bin/sh
# Prépare la copie du jeu pour l'artefact claude.ai : sh artefact/preparer.sh DOSSIER
set -e
ici=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"
cp "$ici"/base.js "$ici"/son.js "$ici"/decors.js "$ici"/rider.js "$ici"/jeu.js "$ici"/artefact/stockage.js "$1"/
sed -e '/<link rel="manifest"/d' -e '/<link rel="apple-touch-icon"/d' -e '/<link rel="icon"/d' -e '/<meta name="apple-mobile/d' -e '/<meta name="theme-color"/d' \
 -e 's|<title>Ride des tables</title>|&\n<meta name="claude:search" content="Jeu de skate en français, avec sons, pour réviser les tables de multiplication de 2 à 9. Chaque bonne réponse fait avancer le rider avec une figure, chaque erreur le fait reculer. Des combos animés font gagner du temps, et des décors bizarres à collectionner débloquent des accessoires au vestiaire. Dessin animé coloré, sessions de 5 minutes, bilan par table.">|' "$ici"/index.html > "$1"/index.html
