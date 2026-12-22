/* ============================================================
   Mariage Mounia et Alexis 2028 — firebase.js
   ------------------------------------------------------------
   Connexion, sessions, signatures et données partagées.

   CONFIGURATION BRANCHÉE le 2026-12-21 : projet Firebase
   dédié « MariageA-M » (mariagea-m, même compte Google que
   Mon Espace Pro, projet séparé), 5 comptes créés et vérifiés + Kiki (6e, à créer en console),
   règles Firestore publiées, domaine eykauu.github.io autorisé,
   Firestore eur3 en mode production, forfait Spark.
   Storage n'est pas activé : les photos restent en repli
   base64 pour l'instant (voir STORAGE_ACTIF plus bas).
   Si la configuration était vidée, ce fichier redeviendrait
   inactif : aucun appel réseau, aucun écran de connexion,
   site en localStorage comme avant.

   Comptes (créés par Maxime dans la console Firebase,
   Authentication > E-mail/Mot de passe) :
     maxime@mariage.local        -> nom d'utilisateur « Maxime »
     pauline@mariage.local       -> nom d'utilisateur « Pauline »
     mounia@mariage.local        -> nom d'utilisateur « Mounia »
     alexis@mariage.local        -> nom d'utilisateur « Alexis »
     organisatrice@mariage.local -> nom d'utilisateur « Organisatrice »
     kiki@mariage.local          -> nom d'utilisateur « Kiki »
     guest@mariage.local         -> nom d'utilisateur « Guest » :
       SESSION INVITÉ en LECTURE SEULE (demande de Mounia,
       2026-12-22). Le compte guest peut consulter tout le
       site SAUF l'espace robe (aucun accès, même avec le
       code), ne peut RIEN modifier (interface verrouillée
       dans js/script.js, enregistrement refusé ici, et
       règles Firestore à jour dans firebase/regles-firestore.txt
       qui refusent toute écriture à ce compte). Compte créé
       dans la console Firebase par Maxime, comme les autres ;
       aucun mot de passe dans ce code.
   Les adresses internes ne sont JAMAIS affichées : on tape
   juste son nom d'utilisateur et son mot de passe.
   Aucun mot de passe n'est écrit dans ce code.

   Données Firestore (collection « mariage ») :
     document « partage » : tout le site SAUF l'espace robe,
       lisible/modifiable par les 6 comptes seulement, et
       lisible (jamais modifiable) par le compte guest.
     document « robe » : l'espace robe seul, lisible/modifiable
       par les 6 comptes connectés ; la protection est le code
       secret Robe côté interface (décision Maxime 2026-12-21 :
       « tout le monde peut voir du moment qu'on a le mot de
       passe »). Alexis sans le code ne voit rien dans le site.
   Chaque enregistrement est signé : « Signé par Maxime », « Signé par Pauline »,
   « Signé par Mounia », « Signé par Alexis »,
   « Signé par l'organisatrice », « Signé par Kiki ».
   Photos : repli base64 dans les données pour l'instant,
   Storage n'étant pas activé (forfait Spark, décision
   éventuelle de Maxime, voir le guide). Le téléversement
   Storage (dossier photos/) est prêt mais désactivé par
   STORAGE_ACTIF tant que Storage n'existe pas côté console.
   ============================================================ */

/* =========================================
   --- CONFIGURATION FIREBASE (branchée le 2026-12-21) ---
   Projet « MariageA-M », application Web de la console
   Firebase. Ce ne sont pas des secrets : c'est l'adresse
   publique du projet, la sécurité vient des règles
   Firestore et des comptes Authentication.
   ========================================= */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyADsjZUDMZA5zaMrzXxQpqSyGDbHsuYPfA",
  authDomain: "mariagea-m.firebaseapp.com",
  projectId: "mariagea-m",
  storageBucket: "mariagea-m.firebasestorage.app",
  messagingSenderId: "847080691516",
  appId: "1:847080691516:web:9dba81e8b22b77d6d67039"
};
/* Storage non activé côté console (forfait Spark) : ne pas
   tenter de téléversement, photos en repli base64. Passer
   à true seulement après activation de Storage + règles
   firebase/regles-storage.txt publiées. */
const STORAGE_ACTIF = false;

/* =========================================
   --- COMPTES & NOMS D'UTILISATEUR ---
   ========================================= */
const COMPTES = {
  "maxime@mariage.local":        { nom: "Maxime",        role: "maxime" },
  "pauline@mariage.local":       { nom: "Pauline",       role: "pauline" },
  "mounia@mariage.local":        { nom: "Mounia",        role: "mounia" },
  "alexis@mariage.local":        { nom: "Alexis",        role: "alexis" },
  "organisatrice@mariage.local": { nom: "l'organisatrice", role: "organisatrice" },
  "kiki@mariage.local":          { nom: "Kiki",          role: "kiki" },
  "guest@mariage.local":         { nom: "Invité",        role: "guest" }
};
/* Nom tapé -> adresse interne (jamais affichée). Tolère accents,
   majuscules et quelques surnoms évidents. */
function emailPourNom(nomTape) {
  const n = String(nomTape || "").trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  const alias = {
    "maxime": "maxime@mariage.local",
    "pauline": "pauline@mariage.local",
    "alexis": "alexis@mariage.local", "alex": "alexis@mariage.local",
    "mounia": "mounia@mariage.local",
    "organisatrice": "organisatrice@mariage.local",
    "organisateur": "organisatrice@mariage.local",
    "wedding planner": "organisatrice@mariage.local",
    "planner": "organisatrice@mariage.local",
    "kiki": "kiki@mariage.local",
    "guest": "guest@mariage.local", "invite": "guest@mariage.local",
    "invité": "guest@mariage.local"
  };
  return alias[n] || null;
}
function comptePourEmail(email) {
  return COMPTES[String(email || "").toLowerCase()] || null;
}
/* L'espace robe (décision Maxime, 2026-12-21) : tout compte
   connecté peut y accéder SI ET SEULEMENT SI il connaît le
   code secret Robe (verrouillage actuel côté interface,
   reverrouillage en quittant l'onglet et à l'actualisation).
   Pas de restriction par compte : Alexis sans le code ne voit
   rien. Limite honnête : les règles Firestore autorisent les
   6 comptes à lire le document robe, donc un compte connecté
   techniquement débrouillard pourrait le lire hors interface.
   Option plus stricte possible plus tard (Mounia seule dans
   les règles), non imposée. */
function rolePeutVoirRobe(role) {
  return ["maxime","pauline","mounia","alexis","organisatrice","kiki"].includes(role);
}
/* Session invité (guest) : lecture seule stricte, décidée par
   Mounia le 2026-12-22. Le rôle « guest » n'est volontairement
   PAS dans rolePeutVoirRobe : pour guest, la Robe est
   totalement inaccessible (pas d'écran de code, aucun
   déverrouillage possible, même avec le code secret). */
function estGuest(role) {
  return role === "guest";
}
/* Validation pure du changement de mot de passe (testable).
   Rend un message d'erreur en français, ou null si tout va bien.
   Aucun mot de passe n'est stocké, loggé ni affiché. */
function validerChangementMdp(actuel, nouveau, confirmation) {
  if (!actuel) return "Tapez votre mot de passe actuel.";
  if (!nouveau || nouveau.length < 6)
    return "Le nouveau mot de passe doit faire au moins 6 caractères.";
  if (nouveau !== confirmation)
    return "La confirmation ne correspond pas au nouveau mot de passe.";
  if (nouveau === actuel)
    return "Le nouveau mot de passe doit être différent de l'actuel.";
  return null;
}

/* =========================================
   --- ÉTAT & ACTIVATION ---
   ========================================= */
const FIREBASE_CONFIG_REMPLIE =
  FIREBASE_CONFIG.apiKey !== "" && FIREBASE_CONFIG.projectId !== "" &&
  FIREBASE_CONFIG.authDomain !== "" && FIREBASE_CONFIG.appId !== "";
/* Actif uniquement si la config est complète. Config vide =
   comportement actuel inchangé, aucun appel réseau. */
const FIREBASE_ACTIF = FIREBASE_CONFIG_REMPLIE;

const MariageFirebase = {
  actif: FIREBASE_ACTIF,
  utilisateur: null,          /* { nom, role, email } quand connecté */
  derniereSignature: null,    /* { par, le } du document « partage » */
  _callbacks: null,
  _db: null, _auth: null, _storage: null,
  _desabonner: [],
  _pret: false,

  peutVoirRobe() {
    return !!(this.utilisateur && rolePeutVoirRobe(this.utilisateur.role));
  },
  /* Session invité : lecture seule (voir estGuest plus haut). */
  lectureSeule() {
    return !!(this.utilisateur && estGuest(this.utilisateur.role));
  },
  signature() {
    return this.utilisateur ? "Signé par " + this.utilisateur.nom : "";
  },

  /* =========================================
     --- DÉMARRAGE (appelé par script.js) ---
     callbacks : { donneesLocales(), onConnecte(u),
       onDeconnecte(), onDonnees(partage, robe, meta) }
     ========================================= */
  demarrer(callbacks) {
    if (!this.actif) return;               /* config vide : rien, jamais */
    this._callbacks = callbacks;
    this._afficherConnexion("Chargement de la connexion…");
    this._chargerSdk()
      .then(() => this._initialiser())
      .catch(() => this._afficherConnexion(
        "La connexion n'a pas pu se charger (réseau ?). Rechargez la page."));
  },

  _chargerSdk() {
    const base = "https://www.gstatic.com/firebasejs/10.14.1/";
    const fichiers = ["firebase-app-compat.js", "firebase-auth-compat.js",
                      "firebase-firestore-compat.js", "firebase-storage-compat.js"];
    return fichiers.reduce((p, f) => p.then(() => new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = base + f; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    })), Promise.resolve());
  },

  _initialiser() {
    firebase.initializeApp(FIREBASE_CONFIG);
    this._auth = firebase.auth();
    this._db = firebase.firestore();
    try { this._storage = STORAGE_ACTIF ? firebase.storage() : null; }
    catch (e) { this._storage = null; }
    /* Session conservée sur l'appareil (comme Mon Espace Pro). */
    this._auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
    /* Cache hors-ligne Firestore, best effort (Safari parfois réticent). */
    this._db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    this._auth.onAuthStateChanged(user => this._surChangementSession(user));
  },

  /* =========================================
     --- SESSION : connexion / déconnexion ---
     ========================================= */
  _surChangementSession(user) {
    const compte = user ? comptePourEmail(user.email) : null;
    if (user && !compte) {   /* compte inconnu : refusé, jamais d'accès */
      this._auth.signOut().catch(() => {});
      this._afficherConnexion("Ce compte n'est pas autorisé sur ce site.");
      return;
    }
    this.utilisateur = compte
      ? { nom: compte.nom, role: compte.role, email: user.email } : null;
    this._desabonner.forEach(f => { try { f(); } catch (e) {} });
    this._desabonner = [];
    this._pret = false;
    if (!this.utilisateur) {
      this._afficherConnexion("");
      if (this._callbacks) this._callbacks.onDeconnecte();
      return;
    }
    this._cacherConnexion();
    if (this._callbacks) this._callbacks.onConnecte(this.utilisateur);
    this._ecouterDonnees();
  },

  connecter(nomTape, motDePasse) {
    const email = emailPourNom(nomTape);
    if (!email) return Promise.reject(new Error("nom-inconnu"));
    return this._auth.signInWithEmailAndPassword(email, motDePasse);
  },
  deconnecter() {
    if (this._auth) this._auth.signOut().catch(() => {});
  },
  /* Changer mon mot de passe, comme Mon Espace Pro :
     ré-authentification avec le mot de passe actuel, puis
     updatePassword sur le compte Firebase Auth. Les mots de
     passe ne vivent que dans Firebase Auth (chiffrés) :
     jamais dans Firestore, jamais dans ce code. */
  changerMotDePasse(actuel, nouveau, confirmation) {
    /* La session invité est partagée : pas de changement de
       mot de passe depuis le site pour ce compte. */
    if (this.lectureSeule())
      return Promise.reject(new Error("validation:La session invité ne peut pas changer de mot de passe."));
    const erreur = validerChangementMdp(actuel, nouveau, confirmation);
    if (erreur) return Promise.reject(new Error("validation:" + erreur));
    const user = this._auth && this._auth.currentUser;
    if (!this.actif || !this.utilisateur || !user)
      return Promise.reject(new Error("non-connecte"));
    const identifiant = firebase.auth.EmailAuthProvider.credential(
      this.utilisateur.email, actuel);
    return user.reauthenticateWithCredential(identifiant)
      .then(() => user.updatePassword(nouveau));
  },
  messageErreurMdp(err) {
    const code = (err && err.code) || (err && err.message) || "";
    if (code.indexOf("validation:") === 0) return code.slice("validation:".length);
    if (code === "non-connecte")
      return "Vous n'êtes plus connecté. Reconnectez-vous puis réessayez.";
    if (/wrong-password|invalid-credential|invalid-login-credentials/.test(code))
      return "Mot de passe actuel incorrect.";
    if (/weak-password/.test(code))
      return "Le nouveau mot de passe doit faire au moins 6 caractères.";
    if (/requires-recent-login/.test(code))
      return "Par sécurité, déconnectez-vous, reconnectez-vous, puis réessayez.";
    if (/too-many-requests/.test(code))
      return "Trop d'essais. Attendez quelques minutes puis réessayez.";
    if (/network/.test(code))
      return "Pas de réseau. Vérifiez la connexion puis réessayez.";
    return "Le changement n'a pas pu se faire. Réessayez.";
  },
  messageErreur(err) {
    const code = (err && err.code) || (err && err.message) || "";
    if (code === "nom-inconnu")
      return "Nom d'utilisateur inconnu. Essayez Maxime, Pauline, Mounia, Alexis, Organisatrice, Kiki ou Guest.";
    if (/wrong-password|invalid-credential|invalid-login-credentials/.test(code))
      return "Mot de passe incorrect.";
    if (/user-not-found/.test(code))
      return "Ce compte n'existe pas encore dans Firebase (à créer dans la console).";
    if (/too-many-requests/.test(code))
      return "Trop d'essais. Attendez quelques minutes puis réessayez.";
    if (/network/.test(code))
      return "Pas de réseau. Vérifiez la connexion puis réessayez.";
    return "Connexion impossible pour l'instant. Réessayez.";
  },

  /* =========================================
     --- DONNÉES PARTAGÉES (Firestore) ---
     « partage » : tout sauf la robe. « robe » : Mounia seule.
     Premier branchement : si les documents n'existent pas,
     on les crée depuis les données locales de l'appareil
     qui se connecte en premier (robe comprise : penser à se
     connecter d'abord depuis l'appareil qui contient déjà
     l'espace robe de Mounia).
     ========================================= */
  _doc(nom) { return this._db.collection("mariage").doc(nom); },

  _ecouterDonnees() {
    const cb = this._callbacks;
    let partageRecu = false, robeRecue = !this.peutVoirRobe();
    let dernierPartage = null, derniereRobe = null, dernierMeta = null;
    const livrer = () => {
      if (partageRecu && robeRecue && cb)
        cb.onDonnees(dernierPartage, derniereRobe, dernierMeta);
    };
    const semer = (nom, donnees) => {
      if (!donnees) return;
      if (this.lectureSeule()) return;   /* guest ne sème jamais de données */
      this._doc(nom).set({
        donnees: donnees,
        signePar: this.utilisateur.nom,
        majLe: new Date().toISOString()
      }).catch(() => {});
    };
    this._desabonner.push(this._doc("partage").onSnapshot(snap => {
      if (!snap.exists) {
        const local = cb ? cb.donneesLocales() : null;
        if (local) { const p = Object.assign({}, local); delete p.robe; semer("partage", p); }
        partageRecu = true; this._pret = true; livrer(); return;
      }
      const d = snap.data() || {};
      dernierPartage = d.donnees || null;
      dernierMeta = { par: d.signePar || "", le: d.majLe || "" };
      this.derniereSignature = dernierMeta;
      partageRecu = true; this._pret = true; livrer();
    }, () => { /* règles pas encore collées ou hors-ligne : le local reste affiché */ }));
    if (this.peutVoirRobe()) {
      this._desabonner.push(this._doc("robe").onSnapshot(snap => {
        if (!snap.exists) {
          const local = cb ? cb.donneesLocales() : null;
          if (local && local.robe) semer("robe", local.robe);
          robeRecue = true; livrer(); return;
        }
        derniereRobe = (snap.data() || {}).donnees || null;
        robeRecue = true; livrer();
      }, () => {}));
    }
  },

  /* Enregistre (appelé par script.js, déjà temporisé là-bas).
     robe = null : on ne touche pas au document robe
     (tous les comptes connectés peuvent l'écrire,
     la protection est le code secret côté interface). */
  enregistrer(partage, robe) {
    if (!this.actif || !this.utilisateur || !this._db) return Promise.resolve(false);
    /* Lecture seule : la session invité n'écrit JAMAIS dans
       Firestore (les règles Firestore refusent aussi de leur
       côté, voir firebase/regles-firestore.txt). */
    if (this.lectureSeule()) return Promise.resolve(false);
    const meta = { signePar: this.utilisateur.nom, majLe: new Date().toISOString() };
    const taches = [this._doc("partage").set(
      Object.assign({ donnees: partage }, meta))];
    if (robe && this.peutVoirRobe())
      taches.push(this._doc("robe").set(Object.assign({ donnees: robe }, meta)));
    this.derniereSignature = { par: meta.signePar, le: meta.majLe };
    return Promise.all(taches).then(() => true).catch(() => false);
  },

  /* =========================================
     --- PHOTOS (repli base64, Storage non activé) ---
     Storage n'est pas activé côté console : on rend la
     photo en base64, le site continue de fonctionner,
     juste plus lourd. Si Storage est activé plus tard
     (STORAGE_ACTIF = true) et que l'envoi échoue, même
     repli automatique.
     ========================================= */
  televerserPhoto(dataUrl, dossier) {
    if (!STORAGE_ACTIF || !this.actif || !this.utilisateur || this.lectureSeule() || !this._storage ||
        !FIREBASE_CONFIG.storageBucket ||
        typeof dataUrl !== "string" || dataUrl.indexOf("data:") !== 0)
      return Promise.resolve(dataUrl);
    const nom = "photos/" + (dossier || "divers") + "/" + this.utilisateur.role +
                "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    const ref = this._storage.ref(nom);
    return ref.putString(dataUrl, "data_url")
      .then(() => ref.getDownloadURL())
      .catch(() => dataUrl);
  },

  /* =========================================
     --- ÉCRAN DE CONNEXION (style Terrasse) ---
     Créé uniquement si Firebase est actif : config vide =
     aucun écran, site inchangé.
     ========================================= */
  _afficherConnexion(message) {
    let voile = document.getElementById("login-voile");
    if (!voile) {
      voile = document.createElement("div");
      voile.id = "login-voile";
      voile.innerHTML =
        '<div class="login-carte" role="dialog" aria-label="Connexion">' +
        '<p class="login-eyebrow">ORGANISATION DU MARIAGE</p>' +
        '<h1 class="hand login-titre">Mariage<br>Mounia et Alexis <span class="yr">2028</span></h1>' +
        '<form id="login-form">' +
        '<label>Nom d\'utilisateur' +
        '<input id="login-nom" autocomplete="username" autocapitalize="words" ' +
        'placeholder="Maxime, Pauline, Mounia, Alexis, Kiki, Guest…"></label>' +
        '<label>Mot de passe' +
        '<input id="login-mdp" type="password" autocomplete="current-password" ' +
        'placeholder="Votre mot de passe"></label>' +
        '<p class="login-erreur" id="login-erreur" role="alert"></p>' +
        '<button class="btn login-btn" type="submit">Se connecter</button>' +
        '</form></div>';
      document.body.appendChild(voile);
      voile.querySelector("#login-form").addEventListener("submit", e => {
        e.preventDefault();
        const nom = voile.querySelector("#login-nom").value;
        const mdp = voile.querySelector("#login-mdp").value;
        const bouton = voile.querySelector(".login-btn");
        bouton.disabled = true; bouton.textContent = "Connexion…";
        this.connecter(nom, mdp).catch(err => {
          bouton.disabled = false; bouton.textContent = "Se connecter";
          this._afficherConnexion(this.messageErreur(err));
        });
      });
    }
    voile.style.display = "flex";
    const err = voile.querySelector("#login-erreur");
    if (err) err.textContent = message || "";
  },
  /* =========================================
     --- CHANGER MON MOT DE PASSE (style Terrasse) ---
     Même carte que la connexion. N'existe que connecté
     avec Firebase actif : config vide = aucun accès.
     ========================================= */
  afficherChangerMotDePasse() {
    if (!this.actif || !this.utilisateur) return false;
    if (this.lectureSeule()) return false;   /* pas de carte mot de passe pour guest */
    let voile = document.getElementById("mdp-voile");
    if (!voile) {
      voile = document.createElement("div");
      voile.id = "mdp-voile";
      voile.innerHTML =
        '<div class="login-carte mdp-carte" role="dialog" aria-label="Changer mon mot de passe">' +
        '<p class="login-eyebrow">MON COMPTE</p>' +
        '<h2 class="hand mdp-titre">Changer mon<br>mot de passe</h2>' +
        '<form id="mdp-form">' +
        '<label>Mot de passe actuel' +
        '<input id="mdp-actuel" type="password" autocomplete="current-password" ' +
        'placeholder="Votre mot de passe actuel"></label>' +
        '<label>Nouveau mot de passe' +
        '<input id="mdp-nouveau" type="password" autocomplete="new-password" ' +
        'placeholder="6 caractères minimum"></label>' +
        '<label>Confirmer le nouveau mot de passe' +
        '<input id="mdp-confirmation" type="password" autocomplete="new-password" ' +
        'placeholder="Le même, encore une fois"></label>' +
        '<p class="login-erreur" id="mdp-erreur" role="alert"></p>' +
        '<p class="mdp-succes" id="mdp-succes" role="status"></p>' +
        '<button class="btn login-btn" type="submit">Changer mon mot de passe</button>' +
        '<button class="linkbtn mdp-annuler" type="button">Annuler</button>' +
        '</form></div>';
      document.body.appendChild(voile);
      const fermer = () => {
        voile.style.display = "none";
        voile.querySelectorAll("input").forEach(i => { i.value = ""; });
        voile.querySelector("#mdp-erreur").textContent = "";
        voile.querySelector("#mdp-succes").textContent = "";
      };
      voile.querySelector(".mdp-annuler").addEventListener("click", fermer);
      voile.addEventListener("click", e => { if (e.target === voile) fermer(); });
      voile.querySelector("#mdp-form").addEventListener("submit", e => {
        e.preventDefault();
        const bouton = voile.querySelector(".login-btn");
        const erreur = voile.querySelector("#mdp-erreur");
        const succes = voile.querySelector("#mdp-succes");
        erreur.textContent = ""; succes.textContent = "";
        bouton.disabled = true; bouton.textContent = "Changement…";
        this.changerMotDePasse(
          voile.querySelector("#mdp-actuel").value,
          voile.querySelector("#mdp-nouveau").value,
          voile.querySelector("#mdp-confirmation").value
        ).then(() => {
          voile.querySelectorAll("input").forEach(i => { i.value = ""; });
          bouton.disabled = false; bouton.textContent = "Changer mon mot de passe";
          succes.textContent = "Mot de passe changé. Utilisez le nouveau à la prochaine connexion.";
          voile.querySelector(".mdp-annuler").textContent = "Fermer";
        }).catch(err => {
          bouton.disabled = false; bouton.textContent = "Changer mon mot de passe";
          erreur.textContent = this.messageErreurMdp(err);
        });
      });
    }
    voile.querySelector(".mdp-annuler").textContent = "Annuler";
    voile.style.display = "flex";
    const premier = voile.querySelector("#mdp-actuel");
    if (premier) premier.focus();
    return true;
  },
  _cacherConnexion() {
    const voile = document.getElementById("login-voile");
    if (voile) voile.style.display = "none";
  }
};
window.MariageFirebase = MariageFirebase;

/* Fonctions pures exposées pour les tests de simulation. */
window.MariageFirebaseTest = { emailPourNom, comptePourEmail, rolePeutVoirRobe, estGuest, validerChangementMdp,
                               FIREBASE_CONFIG, FIREBASE_CONFIG_REMPLIE, FIREBASE_ACTIF,
                               STORAGE_ACTIF, COMPTES };
