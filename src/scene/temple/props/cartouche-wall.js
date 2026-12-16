import { BoxGeometry, Group, MeshStandardMaterial, TorusGeometry } from "three";
import { glyphPanelTexture } from "../../procedural/glyphs.js";
import { PALETTE } from "../../procedural/palette.js";
import { placeMesh } from "./parts.js";

const RING_X = [-0.9, 0, 0.9];

// Wall of kings: an engraved slab with three oval cartouches, the ones that light up when the puzzle is open.
export function buildCartoucheWall({ materials, disposer }) {
  const group = new Group();
  const face = disposer.track(
    new MeshStandardMaterial({ map: disposer.track(glyphPanelTexture("kings", { columns: 6, rows: 6 })), roughness: 0.95 }),
  );
  const ringMaterial = disposer.track(new MeshStandardMaterial({ color: PALETTE.BRONZE, roughness: 0.5, metalness: 0.5 }));
  const slab = disposer.track(new BoxGeometry(2.9, 2.6, 0.3));
  const slabMaterials = [materials.column, materials.column, materials.column, materials.column, face, materials.column];
  group.add(placeMesh(slab, slabMaterials, 0, 1.3, 0));
  const ring = disposer.track(new TorusGeometry(0.4, 0.05, 8, 28));
  for (const x of RING_X) {
    const oval = placeMesh(ring, ringMaterial, x, 1.45, 0.17);
    oval.scale.y = 1.7;
    group.add(oval);
  }
  return { object: group, glowMaterials: [ringMaterial] };
}
