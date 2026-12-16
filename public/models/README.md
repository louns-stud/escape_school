# Modèles 3D de l'univers « Exploration archéologique »

Les objets d'énigme peuvent être remplacés par vos propres modèles glTF. **Tant qu'un fichier manque ou ne se charge pas, le jeu utilise la version procédurale intégrée** (un avertissement discret s'affiche dans le menu).

## Brancher un modèle

1. Placez le fichier dans `public/models/archaeology/` (ex. `stele.glb`).
2. Dans `public/data/universes/archaeology.json`, ajoutez à l'objet concerné :

   ```json
   "model": { "url": "/models/archaeology/stele.glb", "height": 1.8 }
   ```

   `height` est la hauteur voulue en mètres : le modèle est mis à l'échelle, centré et posé au sol au chargement, quelles que soient les unités et l'origine du fichier.

## Cahier des charges

| Objet (`kind`) | Fichier conseillé | Hauteur (`height`) | Énigme |
|---|---|---|---|
| `stele` | `stele.glb` | 1,8 | La Stèle de Rosette |
| `basin` | `basin.glb` | 1,0 | L'Énigme du Nil |
| `scribe-table` | `scribe-table.glb` | 0,9 | Le Défi du Papyrus |
| `cartouche-wall` | `cartouche-wall.glb` | 2,6 | Le Cartouche |
| `sealed-door` | `sealed-door.glb` | 3,2 | Le Sceau du Pharaon |

- Format **GLB** (glTF binaire), axe **Y vers le haut**, face avant vers **+Z**.
- Poids : **moins de 1 Mo** et **moins de 30 000 triangles** par fichier ; textures de **1024 px maximum**.
- Compression **meshopt** obligatoire (règle du projet « glTF compressés »), par exemple : `gltfpack -i entree.glb -o stele.glb -cc -tc`. Le décodeur est fourni par `three`, rien d'autre à installer.
- Porte : nommez `door_leaf` le vantail qui doit s'ouvrir (il descend dans le sol). Sans ce nom, c'est le modèle entier qui s'enfonce.
- Les matériaux doivent être de type PBR standard (`MeshStandardMaterial` à l'import) pour que la lueur « énigme disponible » s'applique.
- Indiquez la **licence** et l'auteur de chaque modèle dans `public/models/LICENSES.md`. Sans licence libre claire, ne pas ajouter le fichier.
