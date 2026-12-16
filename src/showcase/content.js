export const PAGE = {
  brand: "Escape School",
  title: "Design system de la plateforme",
  lead: "Interface sombre, immersive et premium. Cette identité ne s'applique qu'à la plateforme : chaque univers de jeu garde sa propre direction artistique.",
  skip: "Aller au contenu",
};

export const NAV = [
  { label: "Palette", href: "#palette" },
  { label: "Composants", href: "#buttons" },
  { label: "Univers", href: "#universe" },
];

export const PALETTE = [
  { name: "Navy profond", token: "--navy-900", hex: "#0B132B", role: "Fond de l'application, texte sur cyan et ambre.", dark: false },
  { name: "Bleu nuit", token: "--night-800", hex: "#1C2541", role: "Navigation, menus, panneaux.", dark: false },
  { name: "Bleu ardoise", token: "--slate-600", hex: "#3A506B", role: "Cartes, composants secondaires, séparations.", dark: false },
  { name: "Cyan lumineux", token: "--cyan-400", hex: "#5BC0DE", role: "Interactions, liens, états actifs, progression.", dark: true },
  { name: "Beige sable", token: "--sand-200", hex: "#F4D6B0", role: "Textes importants et lecture.", dark: true },
  { name: "Orange ambré", token: "--amber-600", hex: "#D97706", role: "Appels à l'action, récompenses, badges.", dark: true },
];

export const TYPOGRAPHY = {
  titleSample: "Rajdhani — titres et boutons",
  bodySample: "Inter — corps de texte, lisible et neutre, pour les consignes, les cours et les indications du jeu.",
};

export const BUTTONS = {
  intro: "Trois niveaux de hiérarchie : l'ambre est réservé à l'action importante, le cyan aux interactions, le contour aux actions discrètes.",
  primary: "Lancer la mission",
  secondary: "Voir le détail",
  ghost: "Plus tard",
  disabled: "Indisponible",
};

export const CARDS = {
  intro: "Angles légèrement arrondis, surface différenciée. La lueur cyan n'apparaît qu'au survol ou à l'état actif.",
  items: [
    { title: "Exploration archéologique", text: "Temples anciens, énigmes et objets à manipuler.", state: "interactive" },
    { title: "Mission en cours", text: "Niveau 2 sur 4. La carte active porte un bord cyan.", state: "active" },
    { title: "Univers verrouillé", text: "Disponible après la mission précédente.", state: "raised" },
  ],
};

export const PROGRESS = {
  intro: "La progression utilise le cyan et affiche toujours sa valeur en texte.",
  items: [
    { label: "Expérience", value: 68 },
    { label: "Mission 2", value: 35 },
  ],
};

export const BADGES = {
  intro: "L'ambre signale les récompenses ; le cyan, un statut.",
  reward: "Archéologue",
  status: "En cours",
  neutral: "Verrouillé",
};

export const FORM = {
  intro: "Champs sombres, focus cyan, erreur signalée par une icône et un message.",
  label: "Nom de l'équipe",
  placeholder: "Les Explorateurs",
  errorLabel: "Code de la salle",
  errorValue: "A12",
  errorMessage: "Le code doit contenir 4 caractères.",
};

export const ALERTS = {
  info: "Une nouvelle mission est disponible.",
  success: "Énigme résolue : +120 points d'expérience.",
  error: "Réponse incorrecte, essaie encore.",
};

export const UNIVERSE = {
  intro: "Le conteneur ci-dessous définit ses propres variables : mêmes composants, aucune fuite du cyan ni de l'ambre de la plateforme. Les décors du jeu suivent l'identité de l'univers (pierre, sable, bronze, végétation).",
  title: "Exploration archéologique",
  text: "Les parois du temple sont couvertes de gravures effacées. Une dalle semble mobile.",
  primary: "Examiner la dalle",
  secondary: "Ouvrir le sac",
  badge: "Relique",
  progressLabel: "Salles explorées",
  progressValue: 40,
};
