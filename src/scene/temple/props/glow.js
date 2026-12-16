import { PALETTE } from "../../procedural/palette.js";

const AVAILABLE_BASE = 0.35;
const AVAILABLE_PULSE = 0.25;
const AVAILABLE_SPEED = 2.4;
const SOLVED_INTENSITY = 0.3;

// Drives the highlight of an object from its puzzle status. The emissive color is set once;
// each frame only changes a number, so nothing is allocated.
export function createGlow(materials) {
  for (const material of materials) {
    material.emissive.setHex(PALETTE.GOLD);
    material.emissiveIntensity = 0;
  }
  let status = "locked";

  function update(time) {
    let intensity = 0;
    if (status === "available") intensity = AVAILABLE_BASE + AVAILABLE_PULSE * Math.sin(time * AVAILABLE_SPEED);
    else if (status === "solved") intensity = SOLVED_INTENSITY;
    for (const material of materials) material.emissiveIntensity = intensity;
  }

  return {
    setStatus(next) {
      status = next;
    },
    update,
  };
}
