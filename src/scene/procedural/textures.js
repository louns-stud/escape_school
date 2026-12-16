import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { seededRandom } from "../../game/shuffle.js";
import { PALETTE, shadeCss } from "./palette.js";

export const TEXTURE_SIZE = 256;
export const LARGE_TEXTURE_SIZE = 512;

// Draws into a canvas and wraps it as a repeating texture. The caller owns it (track it in a disposer).
export function drawTexture(size, draw, { repeatX = 1, repeatY = 1 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

function speckle(ctx, size, random, count, light, dark) {
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = random() > 0.5 ? light : dark;
    ctx.globalAlpha = 0.08 + random() * 0.18;
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2);
  }
  ctx.globalAlpha = 1;
}

export function stoneTexture(seed, options) {
  return drawTexture(
    TEXTURE_SIZE,
    (ctx, size) => {
      const random = seededRandom(`stone:${seed}`);
      const rows = 4;
      const rowHeight = size / rows;
      ctx.fillStyle = shadeCss(PALETTE.STONE, 0.7);
      ctx.fillRect(0, 0, size, size);
      for (let row = 0; row < rows; row += 1) {
        const blocks = 2 + Math.floor(random() * 2);
        const width = size / blocks;
        const offset = row % 2 === 0 ? 0 : width / 2;
        for (let block = -1; block < blocks; block += 1) {
          ctx.fillStyle = shadeCss(PALETTE.STONE, 0.85 + random() * 0.3);
          ctx.fillRect(block * width + offset + 2, row * rowHeight + 2, width - 4, rowHeight - 4);
        }
      }
      speckle(ctx, size, random, 1400, shadeCss(PALETTE.SAND, 1), shadeCss(PALETTE.NIGHT, 1));
    },
    options,
  );
}

export function flagstoneTexture(seed, options) {
  return drawTexture(
    LARGE_TEXTURE_SIZE,
    (ctx, size) => {
      const random = seededRandom(`flagstone:${seed}`);
      const cells = 2;
      const cell = size / cells;
      ctx.fillStyle = shadeCss(PALETTE.STONE_DARK, 0.8);
      ctx.fillRect(0, 0, size, size);
      for (let row = 0; row < cells; row += 1) {
        for (let col = 0; col < cells; col += 1) {
          ctx.fillStyle = shadeCss(PALETTE.SANDSTONE, 0.62 + random() * 0.2);
          ctx.fillRect(col * cell + 3, row * cell + 3, cell - 6, cell - 6);
        }
      }
      speckle(ctx, size, random, 5000, shadeCss(PALETTE.SAND, 1), shadeCss(PALETTE.STONE_DARK, 0.6));
    },
    options,
  );
}

export function sandTexture(seed, options) {
  return drawTexture(
    TEXTURE_SIZE,
    (ctx, size) => {
      const random = seededRandom(`sand:${seed}`);
      ctx.fillStyle = shadeCss(PALETTE.SAND_DIM, 0.85);
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = shadeCss(PALETTE.SAND, 0.7);
      ctx.globalAlpha = 0.18;
      for (let y = 0; y < size; y += 14) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 16) ctx.lineTo(x, y + Math.sin((x + random() * 20) / 18) * 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      speckle(ctx, size, random, 3500, shadeCss(PALETTE.SAND, 1.1), shadeCss(PALETTE.WOOD, 1));
    },
    options,
  );
}

export function woodTexture(seed, options) {
  return drawTexture(
    TEXTURE_SIZE,
    (ctx, size) => {
      const random = seededRandom(`wood:${seed}`);
      ctx.fillStyle = shadeCss(PALETTE.WOOD, 1);
      ctx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 3) {
        ctx.fillStyle = shadeCss(PALETTE.WOOD, 0.7 + random() * 0.5);
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x, 0, 1 + random() * 2, size);
      }
      ctx.globalAlpha = 1;
    },
    options,
  );
}

export function bronzeTexture(seed, options) {
  return drawTexture(
    TEXTURE_SIZE,
    (ctx, size) => {
      const random = seededRandom(`bronze:${seed}`);
      ctx.fillStyle = shadeCss(PALETTE.BRONZE, 1);
      ctx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 4) {
        ctx.fillStyle = shadeCss(PALETTE.BRONZE, 0.7 + random() * 0.6);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x, 0, 2, size);
      }
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 60; i += 1) {
        ctx.fillStyle = shadeCss(PALETTE.MOSS, 1);
        ctx.beginPath();
        ctx.arc(random() * size, random() * size, 2 + random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    options,
  );
}
