# Mariage Alex et Mounia

Application d'organisation du mariage d'Alex et Mounia — juin 2028.

## Le site

Fichiers séparés (depuis le 2026-12-21) :
- `index.html` : la structure de la page
- `css/style.css` : tout le visuel (blocs iPad et iPhone dédiés en fin de fichier,
  sans toucher au PC)
- `js/script.js` : le fonctionnement du site
- `js/firebase.js` : préparé pour la connexion, les sessions et les signatures
  (inactif tant que la configuration Firebase n'est pas remplie)
- `img/photo.jpg` : la photo du couple sur l'accueil

Ouvrir `index.html` dans un navigateur suffit. Le site est prévu pour
iPhone, iPad et PC (Safari iOS en priorité), avec des affichages séparés.

Catégories, dans l'ordre : Robe (espace privé protégé par code), Nourriture
(buffet ou menu), Décoration (lien Pinterest), Budget, Lieu, Idées & sketchs,
Invités (120 lignes + plan de table), Tâches, Prestataires, Jour J
(planning 24 h), Musique (100 lignes, lien Spotify, chansons interdites).

## Données

Pour l'instant, les données sont sauvegardées dans le navigateur
(`localStorage`), donc sur chaque appareil séparément. La connexion
utilisateurs et la base partagée (Firebase) seront branchées plus tard :
brancher Firebase dans `js/firebase.js` (connexion, sessions, signatures),
puis remplacer la sauvegarde locale de `js/script.js` par Firestore.

## Objectif

Finir par un site en `.com` : héberger ce dossier tel quel (par exemple
GitHub Pages) puis pointer le nom de domaine dessus.
