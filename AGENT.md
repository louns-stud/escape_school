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
Design system de la plateforme : `src/styles/` (tokens, base, composants, scopes) et page vitrine `src/showcase/`. Charte visuelle dans `.agent/memory.md`.

À définir pour le reste : Structure cible à valider : scène 3D (salles, objets), logique de jeu (énigmes, progression), interface (HUD, menus), contenu pédagogique séparé du code.

## Commandes clés
À renseigner dès que l'outillage est choisi :
- Installer : `npm install`
- Dev : `npm run dev`
- Build : `npm run build`
- Prévisualiser le build : `npm run preview`
- Test : _à définir_
- Lint : _à définir_

(Scripts Vite vérifiés le 2026-12-16 : `npm run build` passe ; la page vitrine du design system est servie par `npm run dev`.)
