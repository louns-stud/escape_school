# plan.md — Chantier en cours

## Objets 3D et salle archéologique

Objectif : première salle de l'univers « Exploration archéologique » : temple réaliste (décor procédural), cinq objets d'énigme (glTF fournis par l'utilisateur, repli procédural), visée + touche E, états visuels, porte finale, sac d'objets (I), minimap, écran de victoire. L'interface reste à l'identité plateforme ; seule la scène 3D porte l'identité de l'univers.

Chaque étape se termine par `npm run build` et `npm test` verts puis un commit.

- [x] 1. Données de l'univers et chargeur générique (`data-loader.js`, `universe-schema.js`, `archaeology.json`).
- [x] 2. Logique pure : collisions, visée, minimap + tests.
- [x] 3. Boîte à outils procédurale (textures canvas, palette, libération des ressources).
- [x] 4. Décor du temple (remplace `room.js`).
- [x] 5. Objets d'énigme : builders procéduraux, chargeur glTF avec repli, cahier des charges des modèles.
- [x] 6. Interaction : visée, invite HUD, E sur l'objet ciblé, états visuels.
- [x] 7. Sac d'objets (I), minimap, porte et écran de victoire, rejouer.
- [x] 8. Vérification de bout en bout, performance, libération mémoire, documentation.

## Robot assistant

- [x] 9. Conversation locale, guidage contextuel et aide pédagogique progressive.
- [x] 10. Choix et modification du nom du robot par le joueur.
- [x] 11. Robot volant en 3D aux côtés du joueur, animation et intégration à la scène.
