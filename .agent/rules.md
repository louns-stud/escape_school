# rules.md — Règles & Conventions

Loi absolue : aucun code produit ne doit enfreindre ce fichier. Modification uniquement sur demande explicite ou validation d'une nouvelle norme.

## Style de code
- JavaScript en ES modules uniquement (`import` / `export`), pas de `require`.
- `const` par défaut, `let` si nécessaire, jamais `var`.
- Égalité stricte (`===`). Pas de `console.log` laissé dans le code livré.
- Un fichier = une responsabilité. Un module de plus de 300 lignes ou une fonction de plus de 50 lignes doit être découpé.
- Pas de code mort ni de code commenté. Les commentaires expliquent le *pourquoi*, pas le *quoi*.

## Nommage
- Fichiers et dossiers en `kebab-case` (`room-manager.js`).
- Classes en `PascalCase`, variables et fonctions en `camelCase`, constantes globales en `UPPER_SNAKE_CASE`.
- Code, noms et commentaires en anglais. Contenu pédagogique et textes affichés au joueur en français, séparés du code (fichiers de données).

## Architecture
- Séparer la scène 3D, la logique de jeu (énigmes, progression) et l'interface (HUD, menus). La logique de jeu ne dépend pas de three.js.
- Les énigmes et les cours sont décrits en données (JSON ou modules de données), pas codés en dur dans les classes.
- Pas de variable globale mutable. L'état du jeu passe par un module d'état unique.

## Performance 3D (three.js)
- Une seule boucle de rendu, via `renderer.setAnimationLoop`. Aucune allocation d'objets (`new Vector3()`, etc.) dans la boucle de rendu.
- Libérer explicitement ce qui n'est plus utilisé : `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, et retrait des écouteurs d'événements.
- Réutiliser géométries et matériaux. Plafonner le ratio de pixels : `Math.min(devicePixelRatio, 2)`.
- Modèles en glTF/GLB compressés, textures de taille raisonnable. Les assets lourds sont chargés en asynchrone avec un écran de chargement.
- Gérer le redimensionnement de la fenêtre (caméra et renderer).

## Gestion des erreurs
- Chaque chargement d'asset (modèle, texture, son) gère l'échec avec un message clair pour le joueur. Le jeu ne doit pas planter en silence.
- Pas de `catch` vide. Une erreur est soit traitée, soit relancée.
- Vérifier la disponibilité de WebGL au démarrage, avec un message de repli.

## Sécurité
- Aucun secret, clé d'API ni donnée personnelle dans le code ou le dépôt (utiliser `.env`, ignoré par git).
- Pas de `innerHTML` avec du contenu non maîtrisé. Utiliser `textContent` ou des éléments créés par le DOM.
- Dépendances ajoutées avec parcimonie. Chaque nouvelle dépendance est justifiée dans `memory.md`.

## Accessibilité et jouabilité
- Contrôles clavier et souris documentés. Possibilité de mettre le jeu en pause.
- Textes lisibles (contraste suffisant), aucun indice donné uniquement par la couleur.

## Interdictions absolues
- Ne jamais committer `node_modules/`, `dist/`, `.env` ou des fichiers `.DS_Store`.
- Ne jamais modifier `rules.md` sans demande ou validation explicite.
- Ne jamais ajouter de framework ou de bibliothèque majeure sans validation.
- Ne pas travailler hors de l'étape `[~]` de `plan.md`. Le reste va dans `todo.md`.

## Qualité
- Le build (`npm run build`) doit passer avant de déclarer une étape terminée.
- Outils de lint et de test : à choisir (voir `todo.md`).

## Versionnement
- Le travail produit doit être commité : un commit à la fin de chaque étape de `plan.md`, une fois `npm run build` passé. Ne jamais laisser une étape terminée non commitée.
- Un commit = un changement cohérent, message court et explicite en français (ex. `ajout du design system plateforme`).
- Ne committer que les fichiers du chantier (pas de `node_modules/`, `dist/`, `.env`, `.DS_Store`). Aucun `push` ni changement de branche sans demande explicite.
