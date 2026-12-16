import { Color, Fog, HemisphereLight } from "three";
import { PALETTE } from "../procedural/palette.js";
import { createDisposer } from "../procedural/disposer.js";
import { createDecor } from "./decor.js";
import { createTempleMaterials } from "./materials.js";
import { createShell } from "./shell.js";

const FOG_NEAR = 14;
const FOG_FAR = 48;

// The temple courtyard: open to a dusk sky, lit by braziers. Returns what the scene needs to mount it.
export function createHall(universe) {
  const disposer = createDisposer();
  const materials = createTempleMaterials(disposer);
  const group = createShell(universe.hall, materials, disposer);
  const decor = createDecor(universe, materials, disposer);
  group.add(decor.object);
  const ambient = disposer.track(new HemisphereLight(PALETTE.SKY_HORIZON, PALETTE.STONE_DARK, 0.9));
  group.add(ambient);

  return {
    object: group,
    materials,
    disposer,
    background: new Color(PALETTE.SKY_HORIZON),
    fog: new Fog(PALETTE.SKY_HORIZON, FOG_NEAR, FOG_FAR),
    update: decor.update,
    dispose: disposer.dispose,
  };
}
