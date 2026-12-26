# Ride des tables

Jeu web pour réviser les tables de multiplication. HTML, CSS et JavaScript simples : ni dépendance, ni compilation. Les textes sont en français.

## Fichiers
- `index.html` : structure des écrans, styles, scène SVG.
- `base.js` : petits outils partagés.
- `stockage.js` : sauvegarde dans le navigateur (`localStorage`, clé `ride-v2`) et mode hors ligne.
- `decors.js` : zones de paysage (`ZONES`, `RELIEFS`) et décors à collectionner (`WEIRD`).
- `rider.js` : personnage articulé, accessoires (`ACCESSOIRES`), figures (`FIGURES`).
- `jeu.js` : caméra, météo, effets, écrans, questions.
- `artefact/stockage.js` : variante de sauvegarde pour la copie publiée sur claude.ai. C'est le seul fichier lié à Claude.

L'ordre de chargement compte : base, stockage, decors, rider, jeu.

## Règles
- Chaque `id` de `WEIRD` doit avoir une entrée du même `id` dans `ACCESSOIRES` : trouver le décor débloque l'accessoire.
- Ne jamais renommer un `id` ni la clé `ride-v2` : les joueurs perdraient leur progression.
- Tout nouveau champ d'un profil doit être facultatif. L'apparence passe par `lookPropre`, qui complète les anciennes sauvegardes.
- À chaque publication, augmenter `CACHE` dans `sw.js`. Tout nouveau fichier du jeu doit être ajouté à `FILES`.
- Respecter `prefers-reduced-motion` : pas de figures, pas de défilement animé.

## Essayer
`python3 -m http.server 8000`, puis ouvrir http://localhost:8000.
