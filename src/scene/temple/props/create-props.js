import { Group } from "three";
import { createDisposer } from "../../procedural/disposer.js";
import { createGlow } from "./glow.js";
import { loadPropModel } from "./model-loader.js";
import { PROP_BUILDERS } from "./registry.js";

const noOpening = () => {};

// Builds one object: the glTF model if the universe names one and it loads, otherwise the procedural version.
// A failed model never blocks the game; it is reported so the player can be told.
export async function resolveProp(def, { materials, loadModel = loadPropModel, builders = PROP_BUILDERS, signal }) {
  const disposer = createDisposer();
  let built = null;
  let fallbackReason = null;
  if (def.model) {
    try {
      built = await loadModel(def.model, { signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      fallbackReason = error;
    }
  }
  if (!built) built = builders[def.kind]({ materials, disposer });
  return {
    def,
    built,
    disposer,
    fallback: fallbackReason ? { propId: def.id, url: def.model.url, reason: fallbackReason } : null,
  };
}

function place({ def, built }) {
  built.object.position.set(def.x, 0, def.z);
  built.object.rotation.y = def.rotationY;
}

export async function createProps({ universe, materials, signal, loadModel, builders }) {
  const resolved = await Promise.all(universe.props.map((def) => resolveProp(def, { materials, loadModel, builders, signal })));
  const root = new Group();
  const byPuzzle = new Map();
  for (const item of resolved) {
    place(item);
    root.add(item.built.object);
    byPuzzle.set(item.def.puzzleId, {
      def: item.def,
      glow: createGlow(item.built.glowMaterials),
      setOpen: item.built.setOpen ?? noOpening,
    });
  }
  const glows = [...byPuzzle.values()].map((entry) => entry.glow);

  return {
    object: root,
    warnings: resolved.filter((item) => item.fallback).map((item) => item.fallback),
    setStatuses(statuses) {
      for (const [puzzleId, entry] of byPuzzle) entry.glow.setStatus(statuses[puzzleId]);
    },
    // The door belongs to the final puzzle; t goes from 0 (closed) to 1 (open).
    setDoorOpen(t) {
      for (const entry of byPuzzle.values()) if (entry.def.kind === "sealed-door") entry.setOpen(t);
    },
    update(time) {
      for (const glow of glows) glow.update(time);
    },
    dispose() {
      for (const item of resolved) {
        item.built.dispose?.();
        item.disposer.dispose();
      }
    },
  };
}
