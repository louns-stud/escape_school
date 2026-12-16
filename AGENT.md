# AGENT.md — Identité & Architecture

## Projet
**Escape School** : application web éducative gamifiée. Jeu d'escape game en 3D où les cours deviennent des expériences immersives (énigmes, salles, objets à manipuler).

## Périmètre d'action
- Code de l'application web (rendu 3D, logique de jeu, interface, contenu pédagogique).
- Hors périmètre : toute modification de `.git`, de `LICENSE`, ou des fichiers du cadre agent sans raison liée à leur rôle.

## Cadre agent
- `AGENT.md` (racine) : ce fichier.
- `.agent/rules.md` : règles et conventions (loi absolue).
- `.agent/memory.md` : décisions durables et leurs justifications.
- `.agent/errors.md` : journal des bugs, format `[Date/Contexte] Erreur -> Cause -> Solution`.
- `.agent/plan.md` : chantier en cours.
- `.agent/todo.md` : backlog et idées hors périmètre du plan actif.

## Stack technique
- Plateforme : application web (navigateur).
- Rendu 3D : **three.js**.
- Langage : **JavaScript** (ES modules).
- Bundler / serveur de dev : **Vite**.
- Polices : Inter et Rajdhani via `@fontsource` (auto-hébergées).
- Framework UI, gestion d'état : **à définir** (par défaut, aucun framework : DOM natif pour le HUD).

## Architecture
Deux entrées Vite : `index.html` (le jeu, `src/main.js`) et `showcase.html` (vitrine du design system, `src/showcase-main.js`).

- `src/app.js` : assemble état, scène et interface ; point d'entrée `startGame(root)` ; charge le cours pendant `loading` ; libère tout au rechargement à chaud.
- `src/game/` : logique de jeu, **sans three.js**.
  - `phases.js`, `state.js`, `run-actions.js` : module d'état unique (phases `loading`, `paused`, `playing`, `puzzle`, `error`, plus `course`, `progress`, énigme active).
  - `progress.js` : progression pure (réponses, indices, vues publiques sans la solution, résumé). `rules.js` : PV, XP, niveaux, difficultés, indices, compétences, prérequis.
  - `puzzle-types.js` (choix, ordre, texte), `shuffle.js` (mélange reproductible), `course-schema.js` (validation du JSON), `movement.js`.
- `src/scene/` : tout ce qui touche three.js. `renderer.js`, `webgl-check.js`, `room.js` (salle placeholder), `controls.js` (pointer lock, clavier, touche E).
- `src/ui/` : interface en DOM natif, pilotée par l'état (chargement, HUD, stats, menu pause avec difficulté, fenêtre d'énigme, écran d'erreur).
- `src/content/` : textes français (`fr.js`) et chargeur de cours (`course-loader.js`).
- `public/data/courses/` : cours en JSON, récupérés par `fetch` (`egypte-antique.json`). Format validé par `course-schema.js`.
- `tests/` : tests Vitest de la logique (`npm test`). L'interface est vérifiée par un parcours Chrome headless hors dépôt.
- `src/styles/` : design system de la plateforme (tokens, base, composants, scopes) ; charte dans `.agent/memory.md`.

Cycle de jeu : `loading` (chargement du cours) puis `paused` (menu « Commencer », choix de la difficulté) ; le contrôle souris (pointer lock) bascule en `playing` ; Échap ou perte du focus renvoie en `paused`. La touche E ouvre la prochaine énigme (`puzzle`, souris libérée) ; « Reprendre l'exploration » redemande le pointer lock. Toute erreur bloquante passe par `gameState.fail(clé)` ; le message français correspondant est dans `src/content/fr.js`.

Reste à construire : objets 3D manipulables, univers de jeu, sauvegarde (voir `.agent/todo.md`).

## Contrôles
- Déplacement : Z Q S D (touches W A S D sur clavier QWERTY) ou flèches.
- Regard : souris (le clic sur « Commencer » / « Reprendre » capture le pointeur).
- Énigme : E ouvre la prochaine énigme disponible (déclencheur de test, à remplacer par l'interaction avec des objets 3D).
- Pause : Échap (ou sortie du pointer lock).

## Commandes clés
- Installer : `npm install`
- Dev : `npm run dev`
- Build : `npm run build`
- Prévisualiser le build : `npm run preview`
- Test : `npm test` (Vitest, tests dans `tests/`)
- Lint : _à définir_

(Scripts Vite vérifiés le 2026-12-16 : `npm run build` passe ; le jeu est sur `/`, la vitrine du design system sur `/showcase.html`.)
