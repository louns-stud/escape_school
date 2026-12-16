import { seededRandom } from "../../game/shuffle.js";
import { PALETTE, shadeCss } from "./palette.js";
import { drawTexture, TEXTURE_SIZE } from "./textures.js";

// Simple pictograms in the spirit of hieroglyphs (not a real script), drawn as strokes in a box of side `s`.
const GLYPHS = [
  (ctx, s) => {
    // eye
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.42, s * 0.2, 0, 0, Math.PI * 2);
    ctx.moveTo(s * 0.12, 0);
    ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
    ctx.moveTo(0, s * 0.2);
    ctx.lineTo(0, s * 0.42);
    ctx.stroke();
  },
  (ctx, s) => {
    // ankh
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.22, s * 0.16, s * 0.2, 0, 0, Math.PI * 2);
    ctx.moveTo(0, -s * 0.02);
    ctx.lineTo(0, s * 0.42);
    ctx.moveTo(-s * 0.24, s * 0.1);
    ctx.lineTo(s * 0.24, s * 0.1);
    ctx.stroke();
  },
  (ctx, s) => {
    // water waves
    ctx.beginPath();
    for (const y of [-0.18, 0, 0.18]) {
      ctx.moveTo(-s * 0.4, y * s);
      ctx.bezierCurveTo(-s * 0.2, (y - 0.12) * s, -s * 0.1, (y + 0.12) * s, 0, y * s);
      ctx.bezierCurveTo(s * 0.1, (y - 0.12) * s, s * 0.2, (y + 0.12) * s, s * 0.4, y * s);
    }
    ctx.stroke();
  },
  (ctx, s) => {
    // sun disc
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
    ctx.moveTo(s * 0.06, 0);
    ctx.arc(0, 0, s * 0.06, 0, Math.PI * 2);
    ctx.stroke();
  },
  (ctx, s) => {
    // bird
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.2);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.4, s * 0.25, -s * 0.1);
    ctx.lineTo(s * 0.4, -s * 0.2);
    ctx.moveTo(s * 0.25, -s * 0.1);
    ctx.lineTo(s * 0.1, s * 0.25);
    ctx.stroke();
  },
  (ctx, s) => {
    // reed
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.lineTo(0, -s * 0.42);
    ctx.moveTo(0, -s * 0.1);
    ctx.lineTo(-s * 0.2, -s * 0.34);
    ctx.moveTo(0, s * 0.1);
    ctx.lineTo(s * 0.2, -s * 0.12);
    ctx.stroke();
  },
];

// Panel of engraved pictograms on stone: columns x rows, each glyph picked from the seeded generator.
export function glyphPanelTexture(seed, { columns = 3, rows = 6, base = PALETTE.STONE, ink = PALETTE.STONE_DARK } = {}) {
  return drawTexture(TEXTURE_SIZE, (ctx, size) => {
    const random = seededRandom(`glyphs:${seed}`);
    ctx.fillStyle = shadeCss(base, 0.95);
    ctx.fillRect(0, 0, size, size);
    const cellW = size / columns;
    const cellH = size / rows;
    ctx.strokeStyle = shadeCss(ink, 0.55);
    ctx.lineWidth = Math.max(2, size / 90);
    ctx.lineCap = "round";
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        ctx.save();
        ctx.translate((col + 0.5) * cellW, (row + 0.5) * cellH);
        GLYPHS[Math.floor(random() * GLYPHS.length)](ctx, Math.min(cellW, cellH) * 0.8);
        ctx.restore();
      }
    }
  });
}
