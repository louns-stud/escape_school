import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  PlaneGeometry,
  PointLight,
  Vector2,
} from "three";
import { seededRandom } from "../../game/shuffle.js";
import { PALETTE } from "../procedural/palette.js";
import { createInstanced } from "./build-utils.js";

const COLUMN_HEIGHT = 4.3;
const PALM_HEIGHT = 4.2;
const FRONDS_PER_PALM = 8;
const BRAZIER_LIGHT = 22;
const FLICKER_SPEED = 9;

function addColumns(group, columns, materials, disposer) {
  const shaft = disposer.track(new CylinderGeometry(0.4, 0.45, COLUMN_HEIGHT, 14));
  const slab = disposer.track(new BoxGeometry(1.15, 0.3, 1.15));
  const at = (y) => columns.map((c) => ({ x: c.x, y, z: c.z }));
  group.add(
    createInstanced(shaft, materials.column, at(0.3 + COLUMN_HEIGHT / 2), disposer),
    createInstanced(slab, materials.trim, at(0.15), disposer),
    createInstanced(slab, materials.trim, at(0.3 + COLUMN_HEIGHT + 0.15), disposer),
  );
}

// Returns the flame animation: light and flame flicker without creating any object per frame.
function addBraziers(group, braziers, materials, disposer) {
  const stand = disposer.track(new CylinderGeometry(0.12, 0.2, 0.9, 8));
  const bowl = disposer.track(new CylinderGeometry(0.5, 0.28, 0.32, 14));
  const flameGeometry = disposer.track(new ConeGeometry(0.3, 0.85, 8));
  group.add(
    createInstanced(stand, materials.bronze, braziers.map((b) => ({ x: b.x, y: 0.45, z: b.z })), disposer),
    createInstanced(bowl, materials.bronze, braziers.map((b) => ({ x: b.x, y: 1.05, z: b.z })), disposer),
  );
  const flames = braziers.map((brazier, index) => {
    const flame = new Mesh(flameGeometry, materials.flame);
    flame.position.set(brazier.x, 1.5, brazier.z);
    const light = new PointLight(PALETTE.EMBER, BRAZIER_LIGHT, 14, 2);
    light.position.set(brazier.x, 1.9, brazier.z);
    group.add(flame, light);
    disposer.track(light);
    return { flame, light, phase: index * 1.7 };
  });
  return (time) => {
    for (const { flame, light, phase } of flames) {
      const flicker = 0.88 + 0.08 * Math.sin(time * FLICKER_SPEED + phase) + 0.04 * Math.sin(time * 23 + phase * 2);
      flame.scale.set(flicker, 0.9 + (flicker - 0.88) * 3, flicker);
      light.intensity = BRAZIER_LIGHT * flicker;
    }
  };
}

function addPalms(group, palms, materials, disposer) {
  const random = seededRandom("palms");
  const trunk = disposer.track(new CylinderGeometry(0.16, 0.27, PALM_HEIGHT, 8));
  trunk.translate(0, PALM_HEIGHT / 2, 0);
  // Fronds pivot at their base, so the cone is shifted up before it is tilted.
  const frond = disposer.track(new ConeGeometry(0.4, 2.7, 5));
  frond.translate(0, 1.35, 0);
  const trunks = [];
  const fronds = [];
  for (const palm of palms) {
    const heading = random() * Math.PI * 2;
    trunks.push({ x: palm.x, z: palm.z, ry: heading, rx: 0.06, s: 0.9 + random() * 0.3 });
    for (let i = 0; i < FRONDS_PER_PALM; i += 1) {
      const ry = heading + (i / FRONDS_PER_PALM) * Math.PI * 2 + random() * 0.3;
      fronds.push({ x: palm.x, y: PALM_HEIGHT * 0.97, z: palm.z, ry, rx: 1.05 + random() * 0.7, s: 0.85 + random() * 0.3 });
    }
  }
  group.add(createInstanced(trunk, materials.wood, trunks, disposer), createInstanced(frond, materials.leaf, fronds, disposer));
}

function addVases(group, hall, materials, disposer) {
  const profile = [
    [0.0, 0.0], [0.22, 0.0], [0.3, 0.12], [0.34, 0.35], [0.27, 0.6], [0.14, 0.72], [0.18, 0.82], [0.22, 0.88],
  ].map(([x, y]) => new Vector2(x, y));
  const vase = disposer.track(new LatheGeometry(profile, 12));
  const spots = [-7.5, -1.5, 5.5].flatMap((z) => [
    { x: -hall.halfWidth + 0.7, z },
    { x: hall.halfWidth - 0.7, z: z + 1.5 },
  ]);
  group.add(createInstanced(vase, materials.clay, spots, disposer));
}

function addWallPanels(group, hall, materials, disposer) {
  const panel = disposer.track(new PlaneGeometry(2.2, 2.2));
  const quarter = Math.PI / 2;
  const placements = [-6, -2, 2, 6].flatMap((z) => [
    { x: -hall.halfWidth + 0.04, y: 2.3, z, ry: quarter },
    { x: hall.halfWidth - 0.04, y: 2.3, z, ry: -quarter },
  ]);
  group.add(createInstanced(panel, materials.glyphs, placements, disposer));
}

export function createDecor(universe, materials, disposer) {
  const group = new Group();
  const { hall, decor } = universe;
  addColumns(group, decor.columns, materials, disposer);
  const updateFlames = addBraziers(group, decor.braziers, materials, disposer);
  addPalms(group, decor.palms, materials, disposer);
  addVases(group, hall, materials, disposer);
  addWallPanels(group, hall, materials, disposer);
  return { object: group, update: updateFlames };
}
