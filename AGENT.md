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

- `src/app.js` : assemble état, scène et interface ; point d'entrée `startGame(root)` ; charge le cours et l'univers pendant `loading`, puis construit le monde 3D ; libère tout (y compris au rechargement à chaud, via `gameState.reset()`). `src/ending.js` : porte finale puis victoire.
- `src/game/` : logique de jeu, **sans three.js**.
  - `phases.js`, `state.js`, `run-actions.js` : module d'état unique (phases `loading`, `paused`, `playing`, `puzzle`, `inventory`, `victory`, `error`, plus `course`, `universe`, `progress`, énigme active).
  - `progress.js` : progression pure (réponses, indices, vues publiques sans la solution, résumé, statuts, description d'un objet visé). `rules.js` : PV, XP, niveaux, difficultés, indices, compétences, prérequis.
  - `puzzle-types.js`, `shuffle.js`, `course-schema.js`, `universe-schema.js` (validation + recoupement avec le cours).
  - `movement.js` (collisions circulaires, glissement), `colliders.js`, `interaction.js` (visée plane), `minimap.js`, `door-animation.js`.
- `src/scene/` : tout ce qui touche three.js. `build-world.js` assemble le monde ; `renderer.js`, `controls.js` (pointer lock, ZQSD/WASD, E, I), `world-frame.js` (travail par image, sans allocation), `webgl-check.js`.
  - `temple/` : décor procédural (`hall.js`, `shell.js`, `decor.js`, `materials.js`) et `props/` (5 objets d'énigme procéduraux, `model-loader.js` pour les glTF avec repli, `create-props.js`, `glow.js`).
  - `procedural/` : palette de l'univers (seul endroit où vivent ses couleurs), textures canvas, glyphes, `disposer.js`.
- `src/ui/` : interface en DOM natif, pilotée par l'état (chargement, HUD, invite de visée, stats, minimap, menu pause avec difficulté, fenêtre d'énigme, sac, victoire, erreur). Elle garde l'identité plateforme.
- `src/content/` : textes français (`fr.js`) et chargeurs (`data-loader.js` générique, `course-loader.js`, `universe-loader.js`).
- `public/data/` : cours (`courses/`) et mise en scène de l'univers (`universes/`), en JSON récupérés par `fetch`. `public/models/` : modèles glTF optionnels (cahier des charges dans son `README.md`).
- `tests/` : tests Vitest (`npm test`). L'interface et la scène sont vérifiées par des parcours Chrome headless hors dépôt.
- `src/styles/` : design system de la plateforme (tokens, base, composants, scopes) ; charte dans `.agent/memory.md`.

Cycle de jeu : `loading` (cours, univers, monde 3D) puis `paused` (menu « Commencer », difficulté) ; le pointer lock bascule en `playing`. Viser un objet affiche une invite ; E ouvre son énigme (`puzzle`), I le sac (`inventory`) : la souris est libérée et « Reprendre l'exploration » redemande le pointer lock. Une fois le cours terminé, la porte s'ouvre puis l'écran `victory` propose « Rejouer ». Toute erreur bloquante passe par `gameState.fail(clé)` ; le message français est dans `src/content/fr.js`.

Reste à construire : sauvegarde, audio, autres univers (voir `.agent/todo.md`).

## Contrôles
- Déplacement : Z Q S D (touches W A S D sur clavier QWERTY) ou flèches ; les obstacles sont contournés.
- Regard : souris (le clic sur « Commencer » / « Reprendre » capture le pointeur).
- Examiner : E sur l'objet visé (invite sous le viseur). Sac : I (ou Échap pour le refermer).
- Pause : Échap (ou sortie du pointer lock).

## Commandes clés
- Installer : `npm install`
- Dev : `npm run dev`
- Build : `npm run build`
- Prévisualiser le build : `npm run preview`
- Test : `npm test` (Vitest, tests dans `tests/`)
- Lint : _à définir_

(Scripts Vite vérifiés le 2026-12-16 : `npm run build` passe ; le jeu est sur `/`, la vitrine du design system sur `/showcase.html`.)
