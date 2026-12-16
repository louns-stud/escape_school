import { BoxGeometry, CircleGeometry, Group, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";
import { PALETTE } from "../../procedural/palette.js";
import { placeMesh } from "./parts.js";

export const LEAF_HEIGHT = 2.9;
const LEAF_REST_Y = LEAF_HEIGHT / 2;

// Gate of the pharaoh's chamber. The bronze leaf sinks into the floor when opened, revealing a dark passage.
export function buildSealedDoor({ materials, disposer }) {
  const group = new Group();
  const sun = disposer.track(new MeshStandardMaterial({ color: PALETTE.BRONZE, roughness: 0.4, metalness: 0.6 }));
  const pillar = disposer.track(new BoxGeometry(0.5, 3.3, 0.6));
  const passage = placeMesh(
    disposer.track(new PlaneGeometry(2.3, LEAF_HEIGHT)),
    disposer.track(new MeshBasicMaterial({ color: PALETTE.NIGHT })),
    0,
    LEAF_REST_Y,
    -0.1,
  );
  const leaf = new Group();
  leaf.name = "door_leaf";
  leaf.position.y = LEAF_REST_Y;
  leaf.add(
    placeMesh(disposer.track(new BoxGeometry(2.3, LEAF_HEIGHT, 0.3)), materials.bronze, 0, 0, 0),
    placeMesh(disposer.track(new CircleGeometry(0.5, 24)), sun, 0, 0.2, 0.16),
  );
  group.add(
    placeMesh(pillar, materials.column, -1.4, 1.65, 0),
    placeMesh(pillar, materials.column, 1.4, 1.65, 0),
    placeMesh(disposer.track(new BoxGeometry(3.4, 0.5, 0.7)), materials.trim, 0, 3.55, 0),
    passage,
    leaf,
  );
  // t from 0 (closed) to 1 (open).
  const setOpen = (t) => {
    leaf.position.y = LEAF_REST_Y - t * (LEAF_HEIGHT + 0.1);
  };
  return { object: group, glowMaterials: [sun], setOpen };
}
