import { CircleGeometry, DoubleSide, Group, LatheGeometry, MeshStandardMaterial, Vector2 } from "three";
import { PALETTE } from "../../procedural/palette.js";
import { ownMaterial, placeMesh } from "./parts.js";

const PROFILE = [
  [0.0, 0.0], [1.15, 0.0], [1.22, 0.1], [1.22, 0.55], [1.1, 0.62], [1.0, 0.55], [1.0, 0.25], [0.0, 0.25],
].map(([x, y]) => new Vector2(x, y));

// Round sacred pool: a stone rim around a pane of water that lights up when its puzzle is open.
export function buildBasin({ materials, disposer }) {
  const group = new Group();
  const rim = ownMaterial(materials.column, disposer);
  rim.side = DoubleSide;
  const water = disposer.track(new MeshStandardMaterial({ color: PALETTE.WATER, roughness: 0.15, metalness: 0.1 }));
  const surface = placeMesh(disposer.track(new CircleGeometry(1.0, 28)), water, 0, 0.45, 0);
  surface.rotation.x = -Math.PI / 2;
  group.add(placeMesh(disposer.track(new LatheGeometry(PROFILE, 28)), rim, 0, 0, 0), surface);
  return { object: group, glowMaterials: [water] };
}
