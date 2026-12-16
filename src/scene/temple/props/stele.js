import { BoxGeometry, Group, MeshStandardMaterial } from "three";
import { glyphPanelTexture } from "../../procedural/glyphs.js";
import { placeMesh } from "./parts.js";

// Engraved slab on a plinth. Its front face carries three bands of writing, like the Rosetta stone.
export function buildStele({ materials, disposer }) {
  const group = new Group();
  const face = disposer.track(
    new MeshStandardMaterial({ map: disposer.track(glyphPanelTexture("rosetta", { columns: 4, rows: 9 })), roughness: 0.9 }),
  );
  const slab = disposer.track(new BoxGeometry(0.95, 1.75, 0.24));
  // Box faces: +x, -x, +y, -y, +z (front), -z.
  const slabMaterials = [materials.column, materials.column, materials.column, materials.column, face, materials.column];
  group.add(
    placeMesh(disposer.track(new BoxGeometry(1.3, 0.22, 0.7)), materials.trim, 0, 0.11, 0),
    placeMesh(slab, slabMaterials, 0, 0.22 + 0.875, 0),
    placeMesh(disposer.track(new BoxGeometry(1.05, 0.1, 0.32)), materials.trim, 0, 0.22 + 1.75 + 0.05, 0),
  );
  return { object: group, glowMaterials: [face] };
}
