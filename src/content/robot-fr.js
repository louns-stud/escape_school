export const LESSONS = {
  "egypte-antique": {
    rosetta: [
      "stèle pierre rosette gravée hiéroglyphes grec démotique écritures champollion déchiffrer",
      "Le même message apparaît dans trois écritures. En lisant le grec connu, on peut chercher les signes qui correspondent dans les autres versions.",
      "Imagine une affiche traduite en trois langues. Si tu en lis une, tu peux repérer un nom qui se répète et comparer ses signes.",
    ],
    nile: [
      "bassin sacré nil fleuve crue limon récoltes agriculture calendrier champs fertile",
      "Le limon est une boue fine qui enrichit la terre. Son arrivée régulière aidait les cultivateurs à prévoir quand semer.",
      "Imagine un champ recouvert d’eau. Quand l’eau repart, elle laisse une couche de terre qui aide les plantes à pousser.",
    ],
    papyrus: [
      "table scribes papyrus feuille lamelles tige presse polir fabrication sève",
      "Les scribes écrivaient sur des feuilles végétales. La sève sert de colle et le polissage rend la surface lisse.",
      "Imagine que tu fabriques du papier avec des rubans de plante. Comment les faire tenir ensemble et éviter que ta plume accroche ?",
    ],
    cartouche: [
      "mur rois anneau ovale protection cartouche nom royal",
      "Pour les Égyptiens, une ligne fermée autour du nom royal symbolisait une protection sans fin.",
      "Imagine un bouclier dessiné autour du nom du roi. Peux-tu suivre son contour sans lever le doigt ?",
    ],
    seal: [
      "sceau porte scellée pharaon grande pyramide gizeh tombeau dynastie khéops",
      "La Grande Pyramide est la plus ancienne des trois grandes pyramides de Gizeh. Elle devait abriter le tombeau d’un souverain.",
      "Imagine trois monuments côte à côte. On cherche le roi associé au plus ancien, construit vers 2600 avant notre ère.",
    ],
  },
};

export const EXAMPLES = {
  status: "mon sac|inventaire|objets collectés|niveau|progression|xp|pv|où en suis je|récompenses",
  locate: "où|trouver|trouve|cherche|localiser|direction|position|perdu|perdue|aller|chemin",
  hint: "indice|aide|aide moi|bloqué|bloquée|solution|réponse|encore|autre indice|je sèche",
  simple: "reformule|plus simple|autrement|je comprends pas|exemple|simplifie|pas compris",
  explain: "explique|cours|pourquoi|définition|comment fonctionne|c est quoi|que signifie",
  next: "objectif|suite|que faire|prochaine étape|mission|commencer",
  controls: "commandes|touches|déplacer|bouger|examiner|jouer|minicarte",
  hello: "bonjour|salut|coucou|merci|qui es tu",
};

export const BOT = {
  name: "Robot",
  open: name => name ? `🤖 Parler à ${name} (B)` : "🤖 Parler au robot (B)",
  choose: "Choisir un nom",
  rename: "Renommer",
  nameLabel: "Nom du robot",
  save: "Valider",
  welcome: "Salut ! Je peux te guider dans le temple ou t’expliquer une notion du cours. Qu’est-ce qui te pose problème ?",
  actions: ["Objectif", "Où aller ?", "Indice", "Explique", "Plus simple", "Mon sac"],
  input: "Pose ta question…",
  send: "Envoyer",
  close: "Fermer",
  directions: ["devant toi", "devant toi à droite", "à droite", "derrière toi à droite", "derrière toi", "derrière toi à gauche", "à gauche", "devant toi à gauche"],
  guide: (place, direction, distance) => `${place} — regarde ${direction}, à environ ${distance} m de toi. Approche-toi, vise l’objet et appuie sur E.`,
  locked: (place, missing) => `${place} — pour accéder à cette énigme, termine d’abord ${missing.join(", ")}.`,
  done: "Bravo, toutes les énigmes sont résolues !",
  solved: "Tu as déjà réussi cette énigme !",
  retry: "Respire, on reprend ensemble.",
  disabled: "Les indices sont désactivés en mode difficile. Je peux t’aider à revoir le cours.",
  more: "Pour consulter l’indice du jeu, ouvre cette énigme avec E et redemande-moi un indice.",
  unknown: "Je ne suis pas sûr de comprendre. Essaie « Où est le bassin ? » ou « Explique le papyrus ».",
  controls: "Déplace-toi avec ZQSD ou les flèches. Regarde autour de toi avec la souris, vise un objet et appuie sur E. I ouvre ton sac, B m’appelle et Échap met le jeu en pause.",
  status: ({ level, xp, hp, inventory, solvedCount, totalCount }) =>
    `Niveau ${level.number} · ${level.name} · ${xp} XP · ${hp} PV. Énigmes résolues — ${solvedCount}/${totalCount}. ` +
    (inventory.length ? inventory.map(item => `${item.name} — ${item.description}`).join(" ") : "Ton sac est encore vide."),
};
