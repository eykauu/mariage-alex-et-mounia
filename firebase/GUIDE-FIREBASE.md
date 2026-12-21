# Brancher Firebase — guide pas à pas pour Maxime

ÉTAT AU 2026-12-21 : configuration BRANCHÉE dans
`js/firebase.js` (projet « MariageA-M », mariagea-m).
Les 5 premiers comptes sont créés et vérifiés dans Authentication ; le 6e, Kiki, reste à créer et les règles à republier,
les règles Firestore sont publiées, Firestore est en
production sur eur3, le domaine eykauu.github.io est
autorisé, forfait Spark, Storage NON activé (photos en
repli base64 pour l'instant). Dès que le site branché est
repoussé en ligne, l'écran de connexion apparaît et les
données deviennent partagées.
Premier branchement : se connecter D'ABORD depuis
l'appareil qui contient déjà le plus de données (espace
robe compris), car les documents partagés sont créés
depuis les données locales du premier appareil connecté.

## 1. Créer le projet (nouveau, séparé de Mon Espace Pro)

1. Aller sur https://console.firebase.google.com avec le même
   compte Google que Mon Espace Pro.
2. « Ajouter un projet » → nom d'affichage « MariageA-M » (le & de MariageA&M était
   refusé), project ID `mariagea-m`, Google Analytics
   désactivé, Mon Espace Pro intact. DÉJÀ CRÉÉ le 2026-12-21.
   Google Analytics : inutile, on peut le décocher.
3. Le projet est totalement séparé de Mon Espace Pro :
   autre base, autres comptes, autres quotas. Aucune pollution.

## 2. Application Web et configuration — FAIT le 2026-12-21

1. Dans le projet : icône `</>` (Web) → nom `site-mariage`
   → « Enregistrer l'application » (pas besoin de Firebase Hosting).
2. Firebase affiche un bloc `firebaseConfig` avec 6 valeurs :
   apiKey, authDomain, projectId, storageBucket,
   messagingSenderId, appId.
3. Ces 6 valeurs sont collées dans `js/firebase.js`
   (`FIREBASE_CONFIG`). Ce ne sont pas des mots de passe :
   c'est l'adresse publique du projet, la sécurité vient
   des règles (étape 5) et des comptes.

## 3. Connexion e-mail / mot de passe — ACTIVÉE le 2026-12-21

1. Menu de gauche : « Authentication » → « Commencer ».
2. Onglet « Sign-in method » → « Adresse e-mail/Mot de passe »
   → activer le premier interrupteur → « Enregistrer ».
   (Ne pas activer le lien e-mail sans mot de passe.)

## 4. Les comptes — 5 CRÉÉS ET VÉRIFIÉS le 2026-12-21, Kiki à créer

Onglet « Users » → « Ajouter un utilisateur ». Sixième compte
« Kiki » demandé par Maxime le 2026-12-21 17:43 : compte
kiki@mariage.local à créer dans la console et règles Firestore
mises à jour à republier (étapes console à confirmer).
Les adresses sont internes et ne seront jamais affichées
sur le site : chacun tape juste son nom d'utilisateur.

| Adresse à créer dans la console | Mot de passe | Nom tapé sur le site |
|---|---|---|
| maxime@mariage.local | date de naissance de Maxime | Maxime |
| pauline@mariage.local | date de naissance de Pauline | Pauline |
| mounia@mariage.local | date de naissance de Mounia | Mounia |
| alexis@mariage.local | date de naissance d'Alexis | Alexis |
| organisatrice@mariage.local | à définir avec elle | Organisatrice |
| kiki@mariage.local | à définir avec Maxime | Kiki |

Aucun mot de passe n'est écrit dans le code du site, dans
ce guide ni dans la mémoire de Muse.
Pas de « mot de passe oublié » par e-mail possible avec ces
adresses internes : si quelqu'un oublie, Maxime supprime et
recrée le compte dans cet onglet « Users » avec un nouveau
mot de passe. En revanche, chacun peut changer son propre
mot de passe depuis le site (voir section 8), comme dans
Mon Espace Pro : les mots de passe vivent dans Firebase Auth
(chiffrés), jamais dans Firestore ni dans le code.

Le compte organisatrice est déjà créé ; son mot de passe
pourra être changé depuis le site (section 8) quand elle
sera choisie.

## 5. Firestore et règles — FAIT le 2026-12-21 (eur3, production, règles publiées)

1. Menu de gauche : « Firestore Database » → « Créer une base
   de données » → mode **production** → emplacement `eur3`
   (Europe) de préférence → « Activer ».
2. Onglet « Règles » : tout effacer, coller le contenu de
   `firebase/regles-firestore.txt` (la partie entre les lignes
   de tirets), puis « Publier ».
3. Ne rien créer d'autre à la main : les documents
   `mariage/partage` et `mariage/robe` se créent tout seuls
   à la première connexion, depuis les données de l'appareil
   qui se connecte en premier. Astuce : se connecter d'abord
   depuis l'appareil qui contient déjà le plus de données
   (robe comprise : se connecter d'abord depuis l'appareil
   qui contient déjà l'espace robe de Mounia).

## 6. Photos : Storage NON activé pour l'instant (repli base64)

État au 2026-12-21 : Storage n'est pas activé, forfait
Spark. `STORAGE_ACTIF = false` dans `js/firebase.js` :
aucun téléversement n'est tenté, les photos restent en
base64 dans les données partagées. Pour activer plus tard :

1. Menu de gauche : « Storage » → « Commencer ».
2. Attention : sur les nouveaux projets, Firebase demande
   souvent le plan **Blaze** (carte bancaire demandée, même si
   l'usage d'un mariage reste très largement dans les quotas
   gratuits : 5 Go de stockage, téléchargements quotidiens
   gratuits). C'est à Maxime de décider.
3. Si Storage est activé : onglet « Règles », coller le contenu
   de `firebase/regles-storage.txt`, puis « Publier ».
4. Après activation, passer `STORAGE_ACTIF` à `true` dans
   `js/firebase.js`. Tant qu'il n'est pas activé : le site fonctionne quand même,
   les photos restent en base64 dans les données partagées
   (plus lourd, limite Firestore de 1 Mo par document :
   au bout de quelques photos, l'enregistrement partagé peut
   échouer en silence côté cloud, le cache local et l'export
   JSON restent là). Storage est donc recommandé dès qu'il y
   aura beaucoup de photos.

## 7. Vérifier après branchement

1. Ouvrir le site : l'écran de connexion Terrasse apparaît.
2. Se connecter « Alexis » : l'onglet Robe est visible mais
   verrouillé par le code secret ; sans le code, rien ne
   s'affiche. Idem pour Maxime, Pauline, l'organisatrice, Kiki.
3. Se connecter « Mounia » : même code secret demandé,
   reverrouillage en quittant l'onglet ou en actualisant.
4. Modifier une tâche sur un appareil : elle apparaît sur
   l'autre, et l'accueil affiche « Dernière modification
   signée par … ».
5. Actualiser sur un onglet : on reste sur cet onglet,
   Robe reverrouillée.

## 8. Changer son mot de passe depuis le site

Comme dans Mon Espace Pro, pas besoin de la console pour
changer un mot de passe qu'on connaît :

1. Se connecter au site avec son nom d'utilisateur.
2. Dans la barre de session sous « JUIN 2028 »
   (« Connecté : … »), cliquer « Changer mon mot de passe ».
3. Taper le mot de passe actuel, le nouveau (6 caractères
   minimum) et le confirmer, puis valider.
4. Le site ré-authentifie le compte puis met à jour le mot
   de passe dans Firebase Auth. À la prochaine connexion,
   utiliser le nouveau.

Si le mot de passe actuel est oublié, le changement depuis
le site est impossible : Maxime supprime et recrée le compte
dans la console (section 4).

## Questions ouvertes pour Maxime

- Robe : tranché par Maxime le 2026-12-21, tout le monde
  peut voir avec le code secret, pas de restriction par
  compte. Limite : un compte connecté techniquement
  débrouillard pourrait lire le document robe via Firestore
  sans le code. Option plus stricte (Mounia seule dans les
  règles) possible plus tard, non imposée.
- Plan Blaze pour Storage : oui ou non (non activé au
  2026-12-21, photos en repli base64).
- Domaine .fr/.com plus tard : penser à ajouter le domaine
  dans Authentication > Settings > Authorized domains
  (`eykauu.github.io` est déjà autorisé, vérifié le
  2026-12-21).
