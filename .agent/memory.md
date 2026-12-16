# memory.md — Contexte & Décisions

## Décisions validées
- [2026-12-16] Stack : **Vite + JavaScript + three.js**, application web. Pourquoi : démarrage rapide, rechargement à chaud pour itérer sur la scène 3D, pas de surcoût TypeScript au lancement.
- [2026-12-16] Règles de code validées et écrites dans `rules.md` (style, nommage, architecture, performance 3D, erreurs, sécurité, accessibilité, interdictions).
- [2026-12-16] Chantier direction artistique : le design system est construit dans ce dépôt Vite, source de vérité des tokens. L'app PHP `escapeschool_test` (thème clair, hors git) n'est pas modifiée ici ; son restyle est au backlog (`todo.md`).
- [2026-12-16] Typographie : Inter (corps) et Rajdhani (titres), via `@fontsource`. Pourquoi : lisibilité moderne et touche gaming sans excès futuriste (Orbitron écarté). Pas de CDN.
- [2026-12-16] Dépendances ajoutées, justifiées : `vite` (bundler, déjà décidé), `@fontsource-variable/inter` et `@fontsource/rajdhani` (polices auto-hébergées, pas de requête vers un CDN tiers).

## Charte visuelle de la plateforme

Identité : sombre, premium, immersive, inspirée gaming/RPG, épurée. Elle concerne **uniquement la plateforme** (menus, tableaux de bord, navigation, HUD de plateforme), jamais les décors ni les objets d'un univers de jeu.

### Palette officielle
| Token | Hex | Rôle |
|---|---|---|
| navy | `#0B132B` | fond principal, zones structurantes ; texte sur cyan et ambre |
| night (bleu nuit) | `#1C2541` | navigation, menus, panneaux, surfaces principales |
| slate (ardoise) | `#3A506B` | cartes, composants secondaires, encadrés, séparations |
| cyan | `#5BC0DE` | interactions, boutons secondaires, liens, états actifs, progression |
| sand (sable) | `#F4D6B0` | textes importants, contenu, lecture |
| amber (ambre) | `#D97706` | appels à l'action, récompenses, badges, éléments stratégiques |

### Hiérarchie
Dominante navy + bleu nuit ; ardoise pour les surfaces secondaires ; cyan pour l'interactif ; sable pour la lisibilité ; ambre rare, réservé aux actions importantes et aux récompenses. Les six couleurs n'ont pas la même intensité.

### Contraste
- Texte sur cyan et ambre : navy.
- Sable sur navy ≈ 13:1, navy sur cyan ≈ 8:1, navy sur ambre ≈ 6:1, sable sur ardoise ≈ 5,9:1.
- Cyan sur ardoise ≈ 4:1 : interdit pour du texte courant.
- Aucun indice par la couleur seule (icône ou texte en plus).

### Extension de palette
- `--danger` : un seul rouge désaturé dérivé pour les erreurs, toujours accompagné d'une icône et d'un texte. La palette officielle n'a pas de couleur d'erreur.

### Style
Cartes légèrement arrondies, boutons hiérarchisés (primaire ambre, secondaire cyan, discret en contour), lueur cyan discrète uniquement au survol, au focus et à l'état actif (jamais permanente), transitions 150 à 250 ms, pas de dégradés excessifs, respect de `prefers-reduced-motion`.

### Plateforme et univers de jeu
Les tokens plateforme vivent sur `:root`. Un univers se place dans un conteneur `[data-universe="<nom>"]` qui définit ses propres variables. L'univers « Exploration archéologique » garde une ambiance réaliste : temples anciens, pierre, sable, bronze, végétation. L'interface de jeu peut reprendre des éléments de navigation de la plateforme, mais décors, environnements et objets suivent l'identité de l'univers.
- [2026-12-16] L'app PHP `escapeschool_test` (thème clair, jeu three.js du temple) est un prototype abandonné. Le jeu se construit dans ce dépôt Vite ; l'app PHP ne sert que de référence visuelle (ex. `maquette/index.html` pour l'ambiance archéologique). Pourquoi : repartir sur l'architecture et les règles du projet plutôt que d'adapter du code qui ne les suit pas.
- [2026-12-16] Règle de versionnement ajoutée à `rules.md` sur demande explicite : commit à la fin de chaque étape de `plan.md`, après un build vert.
- [2026-12-16] Dépendance ajoutée : `three` (rendu 3D, déjà actée dans la stack). Entrées Vite : `index.html` = le jeu, `showcase.html` = vitrine du design system (config multi-pages dans `vite.config.js`).
- [2026-12-16] Machine à états : `loading` peut passer à `paused` (salle prête, en attente du joueur) et non directement à `playing`. Pourquoi : le pointer lock exige un geste du joueur, donc le jeu démarre toujours par le menu pause (« Commencer »).
- [2026-12-16] Dépendance ajoutée : `vitest` (devDependency). Pourquoi : la logique de jeu est pure et sans three.js, donc testable simplement ; remplace les scripts jetables. Commande : `npm test`.
- [2026-12-16] Moteur d'énigmes : cours et énigmes décrits en JSON dans `public/data/`, récupérés par `fetch` au chargement (pas dans le bundle). Types : choix unique, ordre, saisie texte. Règles reprises du prototype PHP (difficultés facile/moyen/difficile, PV, indices, XP, niveaux, compétences, prérequis).
- [2026-12-16] Les bonnes réponses sont lisibles côté client (plus de backend qui les garde). Acceptable pour un jeu éducatif ; un backend pourra les protéger plus tard. Le DOM n'expose jamais la solution ni l'explication avant la résolution d'une énigme.
- [2026-12-16] Moteur d'énigmes livré : règles, types, validation, chargement `fetch` et fenêtre de démo (touche E). La difficulté se choisit au premier « Commencer » et reste fixe pour la partie. Une énigme n'a qu'un indice : « indices par énigme » = indice autorisé ou non (illimité facile, 1 moyen, aucun difficile).
- [2026-12-16] Interface testée en Chrome headless via le protocole de debug (pointer lock simulé), scripts hors dépôt. Les fonctions de plus de 50 lignes ont été découpées (`rules.md`).
- [2026-12-16] Salle archéologique livrée. Univers en données (`public/data/universes/archaeology.json`) : salle, départ, 5 objets (un par énigme, recoupés avec le cours au chargement) et décor (colonnes, braziers, palmiers). Les colliders ne sont pas dans le JSON : `buildColliders` les déduit des objets et du décor (une seule source de vérité pour la scène, les collisions et la minimap).
- [2026-12-16] Assets mixtes : décor et objets d'énigme procéduraux (textures canvas, palette de l'univers dans `src/scene/procedural/palette.js` uniquement, sans cyan ni ambre de plateforme) ; chaque objet peut être remplacé par un glTF meshopt (`GLTFLoader` et `meshopt_decoder` viennent de `three`, aucune dépendance ajoutée). Modèle absent ou corrompu : repli procédural et avertissement dans le menu, jamais bloquant. Cahier des charges : `public/models/README.md`.
- [2026-12-16] Identité : la scène 3D porte l'univers (pierre, sable, bronze, végétation, braises) ; HUD, fenêtres, sac, victoire, minimap et menus gardent la charte plateforme (brief 3.5). La minimap lit les jetons CSS de la plateforme.
- [2026-12-16] Statuts d'objets jamais signalés par la couleur seule : lueur + texte de l'invite (« Examiner / Verrouillé / Résolu ») + forme sur la minimap (carré creux, losange, disque).
- [2026-12-16] Mesures (Chrome headless, rendu logiciel) : 59 appels de rendu par image, ~5 000 triangles, 16 textures, 5 lumières ; aucune fuite GPU après deux rechargements à chaud (compteurs par contexte WebGL). `gameState.reset()` existe pour le rechargement à chaud : sans lui, un nouveau jeu ne démarrait pas.
