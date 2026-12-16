import { buildBasin } from "./basin.js";
import { buildCartoucheWall } from "./cartouche-wall.js";
import { buildScribeTable } from "./scribe-table.js";
import { buildSealedDoor } from "./sealed-door.js";
import { buildStele } from "./stele.js";

// Keys must match PROP_KINDS in src/game/universe-schema.js.
export const PROP_BUILDERS = Object.freeze({
  stele: buildStele,
  basin: buildBasin,
  "scribe-table": buildScribeTable,
  "cartouche-wall": buildCartoucheWall,
  "sealed-door": buildSealedDoor,
});
