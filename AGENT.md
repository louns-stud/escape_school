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

- `src/app.js` : assemble état, scène et interface ; point d'entrée `startGame(root)` ; libère tout au rechargement à chaud.
- `src/game/` : logique de jeu, **sans three.js**. `state.js` est le module d'état unique (phases `loading`, `paused`, `playing`, `error`, transitions contrôlées) ; `movement.js` calcule le déplacement borné.
- `src/scene/` : tout ce qui touche three.js. `renderer.js` (boucle unique, redimensionnement, libération), `webgl-check.js`, `room.js` (salle placeholder), `controls.js` (pointer lock, clavier).
- `src/ui/` : interface en DOM natif (chargement, HUD, menu pause, écran d'erreur), pilotée par l'état.
- `src/content/` : textes affichés au joueur, en français.
- `src/styles/` : design system de la plateforme (tokens, base, composants, scopes) ; charte dans `.agent/memory.md`.

Cycle de jeu : `loading` puis `paused` (menu « Commencer ») ; le contrôle souris (pointer lock) bascule en `playing` ; Échap ou perte du focus renvoie en `paused`. Toute erreur bloquante passe par `gameState.fail(clé)` ; le message français correspondant est dans `src/content/fr.js`.

Reste à construire : énigmes et cours en données, objets manipulables, univers de jeu (voir `.agent/todo.md`).

## Contrôles
- Déplacement : Z Q S D (touches W A S D sur clavier QWERTY) ou flèches.
- Regard : souris (le clic sur « Commencer » / « Reprendre » capture le pointeur).
- Pause : Échap (ou sortie du pointer lock).

## Commandes clés
- Installer : `npm install`
- Dev : `npm run dev`
- Build : `npm run build`
- Prévisualiser le build : `npm run preview`
- Test : `npm test` (Vitest, tests dans `tests/`)
- Lint : _à définir_

(Scripts Vite vérifiés le 2026-12-16 : `npm run build` passe ; le jeu est sur `/`, la vitrine du design system sur `/showcase.html`.)
