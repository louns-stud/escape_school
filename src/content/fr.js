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
    "universe-load-failed": "Le décor du jeu n'a pas pu être chargé. Vérifie ta connexion, puis recharge la page.",
    "universe-invalid": "Le décor du jeu est illisible ou ne correspond pas au cours. Recharge la page ; si le problème persiste, préviens l'administrateur.",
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
  modelFallback: "Certains objets 3D n'ont pas pu être chargés : des versions simplifiées sont utilisées.",
  lockDenied: "Le navigateur a refusé le contrôle de la souris. Clique à nouveau sur le bouton.",
};

export const CONTROLS = [
  { keys: ["Z", "Q", "S", "D"], alternative: "ou les flèches", action: "Se déplacer" },
  { keys: ["Souris"], alternative: "", action: "Regarder autour de soi" },
  { keys: ["E"], alternative: "", action: "Examiner l'objet visé" },
  { keys: ["I"], alternative: "", action: "Ouvrir le sac" },
  { keys: ["Échap"], alternative: "", action: "Mettre en pause" },
];

export const HUD = {
  hint: "Échap : pause · E : examiner · I : sac · B : Robot 🤖",
  crosshair: "Viseur",
};

export const DIFFICULTY = {
  title: "Difficulté",
  options: {
    easy: { label: "Facile", rule: "−10 PV par erreur · indices à volonté" },
    normal: { label: "Moyen", rule: "−20 PV par erreur · 1 indice par énigme" },
    hard: { label: "Difficile", rule: "−30 PV par erreur · aucun indice" },
  },
};

export const STATS = {
  hp: "Points de vie",
  level: (number, name) => `Niveau ${number} · ${name}`,
  xp: (xp, next) => (next === null ? `${xp} XP` : `${xp} / ${next} XP`),
  hpValue: (hp, max) => `${hp} / ${max}`,
};

export const NOTICES = {
  "nothing-available": "Aucune énigme disponible pour le moment.",
  "course-completed": "Toutes les énigmes sont résolues. Bravo !",
  "door-opening": "La porte du pharaon s'ouvre…",
};

export const PROMPTS = {
  available: (location) => `E · Examiner : ${location}`,
  locked: (location) => `Verrouillé : ${location}`,
  solved: (location) => `Résolu : ${location}`,
};

export const INTERACTION = {
  locked: (titles) => `Pas encore : résous d'abord ${titles.map((title) => `« ${title} »`).join(", ")}.`,
  solved: (title) => `Déjà résolu : « ${title} ».`,
};

export const PUZZLE = {
  typeLabels: { choice: "Choix unique", order: "Remise en ordre", text: "Réponse écrite" },
  chooseLegend: "Choisis une réponse",
  orderHelp: "Remets les étapes dans l'ordre avec les boutons.",
  moveUp: (label) => `Monter « ${label} »`,
  moveDown: (label) => `Descendre « ${label} »`,
  textLabel: "Ta réponse",
  textPlaceholder: "Écris ta réponse ici",
  submit: "Valider",
  hint: "Voir l'indice",
  hintUnavailable: "Indice indisponible",
  hintTitle: "Indice",
  close: "Reprendre l'exploration",
  hp: (hp) => `${hp} PV`,
  xp: (xp) => `${xp} XP`,
  explanationTitle: "À retenir",
  rewardTitle: "Objet trouvé",
  completedTitle: "Cours terminé !",
  completedText: "Tu as résolu toutes les énigmes. Voici tes compétences.",
};

export const FEEDBACK = {
  correct: (xp) => `Bonne réponse ! +${xp.total} XP${xp.bonus > 0 ? ` (dont ${xp.bonus} de bonus sans faute)` : ""}.`,
  levelUp: "Niveau supérieur !",
  incorrect: (lost) => `Mauvaise réponse : −${lost} PV.`,
  placed: (placed, total) => `${placed} étape${placed > 1 ? "s" : ""} bien placée${placed > 1 ? "s" : ""} sur ${total}.`,
  knockedOut: (hp) => `Tes forces t'abandonnent : retour au campement avec ${hp} PV.`,
  rejected: "Cette énigme n'est pas disponible.",
};

export const CONTROLS_EXTRA = { inventory: "Ouvrir le sac" };

export const INVENTORY = {
  title: "Sac d'objets",
  empty: "Ton sac est vide. Résous des énigmes pour y ranger des objets.",
  count: (found, total) => `${found} objet${found > 1 ? "s" : ""} sur ${total}`,
  close: "Reprendre l'exploration",
};

export const VICTORY = {
  title: "Victoire !",
  text: "La porte du pharaon est ouverte : tu as résolu toutes les énigmes du temple.",
  level: (number, name, xp) => `Niveau ${number} · ${name} · ${xp} XP`,
  skillsTitle: "Compétences",
  itemsTitle: "Objets rapportés",
  replay: "Rejouer",
};

export const MINIMAP = { label: "Carte du temple" };
