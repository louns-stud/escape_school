# plan.md — Chantier en cours

## Moteur d'énigmes

Objectif : poser des énigmes tirées d'un cours (JSON récupéré par `fetch`), valider les réponses, gérer progression, indices, points de vie, XP et compétences, avec une démo jouable minimale (touche E). Types : choix unique, ordre, saisie texte. Règles reprises du prototype PHP abandonné (référence : `escapeschool_test/src/Jeu/Moteur.php`).

Chaque étape se termine par `npm run build` et `npm test` verts puis un commit.

- [x] 1. Outillage de test : Vitest, tests de l'état et du déplacement, documentation.
- [x] 2. Règles pures (`src/game/rules.js`) + tests.
- [x] 3. Types d'énigmes et mélange reproductible (`puzzle-types.js`, `shuffle.js`) + tests.
- [x] 4. Format et chargement des données (`course-schema.js`, `course-loader.js`, `public/data/courses/egypte-antique.json`) + tests.
- [x] 5. Progression et état (`progress.js`, extension de `state.js`, phase `puzzle`) + tests.
- [x] 6. Chargement réel du cours dans `app.js` pendant la phase `loading`.
- [x] 7. Interface de démo : fenêtre d'énigme (3 types), HUD PV/XP/niveau, difficulté, touche E.
- [~] 8. Vérification de bout en bout et documentation.
