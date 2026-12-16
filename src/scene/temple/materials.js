import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { glyphPanelTexture } from "../procedural/glyphs.js";
import { PALETTE } from "../procedural/palette.js";
import { bronzeTexture, flagstoneTexture, sandTexture, stoneTexture, woodTexture } from "../procedural/textures.js";

// Shared materials of the temple; everything is registered in the disposer.
export function createTempleMaterials(disposer) {
  const standard = (options) => disposer.track(new MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...options }));
  const map = (texture) => disposer.track(texture);
  return {
    sand: standard({ map: map(sandTexture("floor")), roughness: 1 }),
    flagstone: standard({ map: map(flagstoneTexture("path")), roughness: 0.85 }),
    wall: standard({ map: map(stoneTexture("wall")) }),
    column: standard({ map: map(stoneTexture("column")) }),
    trim: standard({ color: PALETTE.STONE_DARK, roughness: 0.95 }),
    bronze: standard({ map: map(bronzeTexture("bowl")), roughness: 0.45, metalness: 0.6 }),
    wood: standard({ map: map(woodTexture("trunk")) }),
    leaf: standard({ color: PALETTE.LEAF, side: DoubleSide, flatShading: true }),
    clay: standard({ color: PALETTE.BRONZE_DARK, roughness: 0.8 }),
    glyphs: standard({ map: map(glyphPanelTexture("wall-panel", { columns: 3, rows: 3 })), roughness: 1 }),
    flame: disposer.track(new MeshBasicMaterial({ color: PALETTE.EMBER, fog: false })),
  };
}
