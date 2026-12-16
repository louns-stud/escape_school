import { UniverseFormatError, validateUniverse } from "../game/universe-schema.js";
import { loadJson } from "./data-loader.js";

export const UNIVERSE_URL = `${import.meta.env.BASE_URL}data/universes/archaeology.json`;

const KEYS = { failed: "universe-load-failed", invalid: "universe-invalid" };

export function loadUniverse(url = UNIVERSE_URL, { signal, fetchFn } = {}) {
  return loadJson(url, { validate: validateUniverse, FormatError: UniverseFormatError, keys: KEYS, signal, fetchFn });
}
