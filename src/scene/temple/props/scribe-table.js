import { BoxGeometry, CylinderGeometry, Group, MeshStandardMaterial, PlaneGeometry } from "three";
import { glyphPanelTexture } from "../../procedural/glyphs.js";
import { PALETTE } from "../../procedural/palette.js";
import { placeMesh } from "./parts.js";

const TABLE_HEIGHT = 0.85;

// A scribe's table with a sheet of papyrus, a scroll and an inkwell. The sheet is what glows.
export function buildScribeTable({ materials, disposer }) {
  const group = new Group();
  const sheet = disposer.track(
    new MeshStandardMaterial({
      map: disposer.track(glyphPanelTexture("papyrus", { columns: 6, rows: 4, base: PALETTE.PARCHMENT, ink: PALETTE.BRONZE_DARK })),
      roughness: 1,
    }),
  );
  const leg = disposer.track(new BoxGeometry(0.12, TABLE_HEIGHT, 0.12));
  for (const [x, z] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) {
    group.add(placeMesh(leg, materials.wood, x, TABLE_HEIGHT / 2, z));
  }
  const paper = placeMesh(disposer.track(new PlaneGeometry(0.9, 0.6)), sheet, -0.2, TABLE_HEIGHT + 0.065, 0);
  paper.rotation.x = -Math.PI / 2;
  const scroll = placeMesh(disposer.track(new CylinderGeometry(0.07, 0.07, 0.6, 12)), materials.glyphs, 0.55, TABLE_HEIGHT + 0.13, 0.15);
  scroll.rotation.z = Math.PI / 2;
  group.add(
    placeMesh(disposer.track(new BoxGeometry(1.9, 0.1, 0.95)), materials.wood, 0, TABLE_HEIGHT, 0),
    paper,
    scroll,
    placeMesh(disposer.track(new CylinderGeometry(0.07, 0.09, 0.12, 10)), materials.bronze, 0.6, TABLE_HEIGHT + 0.11, -0.25),
  );
  return { object: group, glowMaterials: [sheet] };
}
