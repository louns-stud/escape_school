import { buildColliders } from "../game/colliders.js";
import { createMinimapProjector } from "../game/minimap.js";
import { getStatuses } from "../game/progress.js";
import { PHASES } from "../game/state.js";
import { MINIMAP } from "../content/fr.js";
import { el } from "./dom.js";

const SIZE = 168;
const REFRESH_MS = 100;
const DECOR_DOT = 2;
const ARROW_LENGTH = 11;

// Shapes tell the status apart, not just the color: hollow square = locked, diamond = open, disc = solved.
function drawProp(ctx, x, y, status, colors) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = colors.accent;
  ctx.fillStyle = colors.accent;
  ctx.beginPath();
  if (status === "locked") {
    ctx.strokeStyle = colors.muted;
    ctx.rect(x - 4, y - 4, 8, 8);
    ctx.stroke();
  } else if (status === "available") {
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x - 6, y);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer(ctx, map, pose, color) {
  const x = map.toX(pose.x);
  const y = map.toY(pose.z);
  const tipX = map.arrowX(pose.x, pose.yaw, ARROW_LENGTH);
  const tipY = map.arrowY(pose.z, pose.yaw, ARROW_LENGTH);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

// Reads the platform tokens once: the map is part of the interface, so it keeps the platform palette.
function readColors() {
  const style = getComputedStyle(document.documentElement);
  const token = (name) => style.getPropertyValue(name).trim();
  return { back: token("--navy-900"), line: token("--slate-600"), accent: token("--amber-600"), muted: token("--text-muted"), player: token("--cyan-400") };
}

export function createMinimap(root, state, { universe, getPose }) {
  const canvas = el("canvas", { className: "minimap", attrs: { width: String(SIZE), height: String(SIZE), role: "img", "aria-label": MINIMAP.label, hidden: "" } });
  root.append(canvas);
  const ctx = canvas.getContext("2d");
  const colors = readColors();
  const map = createMinimapProjector(universe.hall, SIZE, SIZE);
  const decor = buildColliders({ props: [], decor: universe.decor });

  function draw() {
    const { course, progress } = state.getState();
    const statuses = getStatuses(course, progress);
    ctx.fillStyle = colors.back;
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, SIZE - 2, SIZE - 2);
    ctx.fillStyle = colors.line;
    for (const item of decor) ctx.fillRect(map.toX(item.x) - DECOR_DOT, map.toY(item.z) - DECOR_DOT, DECOR_DOT * 2, DECOR_DOT * 2);
    for (const prop of universe.props) drawProp(ctx, map.toX(prop.x), map.toY(prop.z), statuses[prop.puzzleId], colors);
    drawPlayer(ctx, map, getPose(), colors.player);
  }

  let timer = null;
  function render({ phase }) {
    const visible = phase === PHASES.PLAYING;
    canvas.hidden = !visible;
    if (visible && timer === null) {
      draw();
      timer = setInterval(draw, REFRESH_MS);
    } else if (!visible && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      clearInterval(timer);
      unsubscribe();
      canvas.remove();
    },
  };
}
