# plan.md — Chantier en cours

## Socle du jeu : architecture + scène 3D de base

Objectif : une salle 3D vide mais navigable à la première personne, dans l'architecture cible (scène / logique / interface / contenu), avec un état unique, un HUD minimal et un menu pause. Aucune énigme ni identité d'univers à ce stade (chantiers suivants). L'app PHP `escapeschool_test` est abandonnée comme prototype : référence visuelle uniquement.

Chaque étape se termine par `npm run build` vert puis un commit (voir `rules.md`, section Versionnement).

- [x] 1. Architecture et entrées Vite
  - `index.html` = le jeu ; la vitrine du design system passe en `showcase.html` (`src/showcase-main.js`).
  - `vite.config.js` avec les deux entrées (`index.html`, `showcase.html`).
  - Dossiers : `src/scene/` (three.js), `src/game/` (logique, sans three.js), `src/ui/` (HUD, menus, DOM natif), `src/content/` (textes français et données).
  - Ajouter la dépendance `three` (déjà actée dans la stack), la justifier dans `memory.md`.
- [x] 2. État unique (`src/game/state.js`)
  - Un seul module d'état (phase : chargement / jeu / pause / erreur), `getState`, `setPhase`, `subscribe`. Aucune variable globale mutable ailleurs.
- [x] 3. Rendu de base (`src/scene/renderer.js`, `webgl-check.js`)
  - Vérification WebGL avec écran de repli en français, `renderer.setAnimationLoop` unique, ratio de pixels plafonné à 2, redimensionnement caméra + renderer, fonction `dispose()` complète.
- [x] 4. Salle placeholder (`src/scene/room.js`)
  - Pièce fermée (sol, murs, plafond), éclairage sobre, géométries et matériaux réutilisés et libérés, limites de déplacement.
- [x] 5. Contrôles (`src/scene/controls.js`)
  - Vue à la souris (pointer lock) et déplacement par `event.code` (KeyW/A/S/D, qui donne ZQSD sur clavier AZERTY, plus les flèches). Aucune allocation dans la boucle de rendu. Pause automatique à la sortie du pointer lock.
- [~] 6. Interface (`src/ui/`)
  - Écran de chargement, HUD minimal (aide aux contrôles), menu pause avec « Reprendre », tous construits sans `innerHTML` sur contenu non maîtrisé. Style via les composants du design system. Textes dans `src/content/fr.js`.
- [ ] 7. Vérification et documentation
  - Build, test manuel (dev), WebGL indisponible, resize, pause/reprise, absence d'allocation dans la boucle, hex hors tokens. Renseigner l'architecture et les contrôles dans `AGENT.md`.
