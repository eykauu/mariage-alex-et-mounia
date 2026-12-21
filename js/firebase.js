/* ============================================================
   Mariage Mounia et Alexis 2028 — firebase.js
   ------------------------------------------------------------
   Ce fichier contiendra, quand Maxime aura créé le projet
   Firebase dédié au mariage (nouveau projet, même compte Google
   que Mon Espace Pro, pour ne pas le polluer) :

   1. La configuration Firebase du projet mariage.
   2. L'écran de connexion à l'ouverture du site
      (nom d'utilisateur + mot de passe, comptes enregistrés
      dans Firebase Authentication, comme Mon Espace Pro).
   3. Les sessions : Alexis, Mounia et l'organisatrice du
      mariage auront chacun leur compte.
   4. Les signatures : chaque action sera signée par la
      personne connectée (« Signé par Alexis »,
      « Signé par Mounia », « Signé par l'organisatrice »).
   5. La sauvegarde partagée des données (Firestore),
      à la place du stockage local actuel de script.js.

   Tant que la configuration ci-dessous n'est pas remplie,
   ce fichier ne fait RIEN : aucun appel réseau, aucun
   changement de comportement. Le site fonctionne comme avant.
   ============================================================ */

/* =========================================
   --- CONFIGURATION FIREBASE (à remplir par Maxime) ---
   ========================================= */
// Configuration Firebase du projet mariage — à remplir par Maxime
// (console Firebase > Paramètres du projet > Vos applications > Web).
const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

/* =========================================
   --- ACTIVATION (uniquement si la config est complète) ---
   ========================================= */
// Firebase reste INACTIF tant que le vrai code de connexion n'est pas
// écrit ci-dessous, même si la configuration est remplie : pas de
// fausse impression de branchement.
const FIREBASE_CONFIG_REMPLIE =
  FIREBASE_CONFIG.apiKey !== "" && FIREBASE_CONFIG.projectId !== "";
const FIREBASE_ACTIF = false;

if (FIREBASE_CONFIG_REMPLIE && !FIREBASE_ACTIF) {
  console.warn("Firebase : configuration remplie mais branchement pas encore écrit, le site reste en stockage local.");
}
if (FIREBASE_ACTIF) {
  /* --- À FAIRE quand la config sera remplie ---
     Écran de connexion, sessions Alexis / Mounia / organisatrice,
     signatures « Signé par … », sauvegarde Firestore. */
  // - charger le SDK Firebase,
  // - afficher l'écran de connexion,
  // - brancher les sessions et les signatures,
  // - remplacer la sauvegarde locale par Firestore.
}
