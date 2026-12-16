# escape_school
Escape School est une application éducative gamifiée qui transforme les cours en véritable expériences immersives.
hello
## Le robot guide

Pendant l’exploration, le robot blanc et bleu ciel vole à droite du joueur. Ses ailettes bougent et il accompagne les déplacements avec une légère inertie. Le réglage système de réduction des animations désactive ces mouvements.

Appuie sur **B** pendant l’exploration ou la pause après le début de la partie. Dans une énigme, utilise **Parler au robot** pour conserver ta saisie. Valide une question avec Entrée et ferme le dialogue avec Échap. Après une interruption de l’exploration, clique sur **Reprendre**.

Dans le dialogue, clique sur **Choisir un nom**, puis sur **Valider**. Tu peux ensuite utiliser **Renommer**. Valide un champ vide pour retirer le nom. Le choix reste actif jusqu’au rechargement de la page.

Essaie « Où est le bassin ? », « Explique le papyrus », puis « Plus simple ». Dans une énigme, demande plusieurs fois « Indice » pour passer de l’objectif à une piste puis à l’indice officiel. Le mode difficile désactive les indices.

La conversation reste en mémoire pendant la partie. Le robot classe les questions localement par similarité avec des exemples français et sélectionne des réponses préparées dans `src/content/robot-fr.js`. Sa couverture pédagogique se limite aux cinq notions du cours sur l’Égypte antique. Aucun service externe ni clé API ne sont nécessaires.
