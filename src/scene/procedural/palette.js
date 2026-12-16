// Colors of the archaeology universe, taken from the reference mock-up (escapeschool_test/maquette).
// They belong to this universe only: the platform palette (navy, cyan, amber) never appears in the scene.
export const PALETTE = Object.freeze({
  ROBOT_LIGHT: 0xe9f9ff,
  ROBOT_TRIM: 0x62beff,
  ROBOT_JOINT: 0x193752,
  ROBOT_VISOR: 0x091929,
  ROBOT_DISPLAY: 0x70efff,
  ROBOT_CHEEK: 0xff9f9b,
  NIGHT: 0x0c1510,
  JADE: 0x1c4630,
  MOSS: 0x2f7048,
  LEAF: 0x3f8a52,
  SAND: 0xf0e2b8,
  SAND_DIM: 0xcbbb8f,
  SANDSTONE: 0xc9b27c,
  STONE: 0x8a7f6a,
  STONE_DARK: 0x5e5646,
  BRONZE: 0xb07a2e,
  BRONZE_DARK: 0x6e4a1b,
  GOLD: 0xe6bb4d,
  EMBER: 0xff9d42,
  WOOD: 0x6b4a2b,
  PARCHMENT: 0xead9a8,
  WATER: 0x2f7f8f,
  SKY_TOP: 0x1d2b3a,
  SKY_HORIZON: 0xd08a4e,
});

export function cssColor(hex) {
  return `#${hex.toString(16).padStart(6, "0")}`;
}

// factor < 1 darkens, > 1 lightens; returns a CSS color for canvas drawing.
export function shadeCss(hex, factor) {
  const channel = (shift) => Math.min(255, Math.max(0, Math.round(((hex >> shift) & 0xff) * factor)));
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}
