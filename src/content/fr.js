export const ERRORS = {
  title: "Impossible de lancer le jeu",
  reload: "Recharger la page",
  fallback: "Une erreur inattendue est survenue.",
  messages: {
    "webgl-unavailable":
      "Ton navigateur ne permet pas l'affichage 3D (WebGL). Essaie un navigateur récent ou active l'accélération matérielle.",
    "webgl-context-lost": "L'affichage 3D a été interrompu par ton navigateur. Recharge la page pour reprendre.",
    "scene-init-failed": "La salle n'a pas pu être préparée. Recharge la page pour réessayer.",
    "content-load-failed": "Le contenu du cours n'a pas pu être chargé. Vérifie ta connexion, puis recharge la page.",
    "content-invalid": "Le fichier du cours est illisible ou incomplet. Recharge la page ; si le problème persiste, préviens l'administrateur.",
  },
};

export const LOADING = {
  text: "Préparation de la salle…",
};

export const MENU = {
  startTitle: "Prêt à explorer ?",
  pauseTitle: "Jeu en pause",
  start: "Commencer",
  resume: "Reprendre",
  controlsTitle: "Contrôles",
  qwertyNote: "Sur un clavier QWERTY, utilise W A S D.",
  lockDenied: "Le navigateur a refusé le contrôle de la souris. Clique à nouveau sur le bouton.",
};

export const CONTROLS = [
  { keys: ["Z", "Q", "S", "D"], alternative: "ou les flèches", action: "Se déplacer" },
  { keys: ["Souris"], alternative: "", action: "Regarder autour de soi" },
  { keys: ["Échap"], alternative: "", action: "Mettre en pause" },
];

export const HUD = {
  hint: "Échap pour mettre en pause",
  crosshair: "Viseur",
};
