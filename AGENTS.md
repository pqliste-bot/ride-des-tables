# Ride des tables

Jeu web pour réviser les tables de multiplication. HTML, CSS et JavaScript simples : ni dépendance, ni compilation. Les textes sont en français.

## Fichiers
- `index.html` : structure des écrans, styles, scène SVG.
- `base.js` : petits outils partagés.
- `stockage.js` : sauvegarde dans le navigateur (`localStorage`, clé `ride-v2`) et mode hors ligne.
- `son.js` : sons fabriqués avec Web Audio, sans fichier ; réglage gardé sous la clé `ride-son`. Sur iPhone, le son démarre seulement dans un geste (`touchend`, `click`) et une session « lecture » le garde audible en mode silencieux.
- `decors.js` : zones de paysage (`ZONES`, `RELIEFS`) et décors à collectionner (`WEIRD`).
- `rider.js` : personnage articulé, accessoires (`ACCESSOIRES`), figures (`FIGURES`).
- `jeu.js` : caméra, météo, effets, écrans, questions.
- `artefact/stockage.js` : variante de sauvegarde pour la copie publiée sur claude.ai. C'est le seul fichier lié à Claude.
- `artefact/preparer.sh` : assemble cette copie dans un dossier.

L'ordre de chargement compte : base, stockage, son, decors, rider, jeu.

## Règles
- Chaque `id` de `WEIRD` doit avoir une entrée du même `id` dans `ACCESSOIRES` : trouver le décor débloque l'accessoire.
- Ne jamais renommer un `id` ni la clé `ride-v2` : les joueurs perdraient leur progression.
- Tout nouveau champ d'un profil doit être facultatif. L'apparence passe par `lookPropre`, qui complète les anciennes sauvegardes.
- À chaque publication, augmenter `CACHE` dans `sw.js`. Tout nouveau fichier du jeu doit être ajouté à `FILES`.
- Les choix et le clavier de réponse gardent la même hauteur, sinon le paysage change de cadrage entre deux questions.
- Respecter `prefers-reduced-motion` : pas de figures, pas de défilement animé.

## Essayer
`python3 -m http.server 8000`, puis ouvrir http://localhost:8000.
