export const SCHEMA_VERSION = 1;
export const PROP_KINDS = Object.freeze(["stele", "basin", "scribe-table", "cartouche-wall", "sealed-door"]);

export class UniverseFormatError extends Error {
  constructor(problems) {
    super(`Invalid universe data: ${problems.slice(0, 5).join("; ")}${problems.length > 5 ? "; ..." : ""}`);
    this.name = "UniverseFormatError";
    this.problems = problems;
  }
}

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
const isPositive = (value) => isNumber(value) && value > 0;

function checkHall(hall, problems) {
  if (!isRecord(hall)) {
    problems.push("hall: must be an object");
    return false;
  }
  for (const field of ["halfWidth", "halfDepth", "wallHeight"]) {
    if (!isPositive(hall[field])) problems.push(`hall.${field}: must be a positive number`);
  }
  return isPositive(hall.halfWidth) && isPositive(hall.halfDepth);
}

function checkInside(point, hall, margin, path, problems) {
  if (!isNumber(point?.x) || !isNumber(point?.z)) {
    problems.push(`${path}: x and z must be numbers`);
    return;
  }
  if (Math.abs(point.x) > hall.halfWidth - margin || Math.abs(point.z) > hall.halfDepth - margin) {
    problems.push(`${path}: outside the hall`);
  }
}

function checkStart(start, hall, problems) {
  if (!isRecord(start) || !isNumber(start.yaw)) {
    problems.push("start: needs x, z and a numeric yaw");
    return;
  }
  checkInside(start, hall, 0.5, "start", problems);
}

function checkProp(prop, index, hall, problems) {
  const path = `props[${index}]`;
  if (!isRecord(prop)) {
    problems.push(`${path}: must be an object`);
    return;
  }
  if (!isText(prop.id)) problems.push(`${path}.id: required text`);
  if (!PROP_KINDS.includes(prop.kind)) problems.push(`${path}.kind: unknown kind "${prop.kind}"`);
  if (!isText(prop.puzzleId)) problems.push(`${path}.puzzleId: required text`);
  if (!isNumber(prop.rotationY)) problems.push(`${path}.rotationY: must be a number`);
  if (!isPositive(prop.radius)) problems.push(`${path}.radius: must be a positive number`);
  checkInside(prop, hall, 0, path, problems);
  const model = prop.model;
  if (model !== undefined && (!isText(model?.url) || !isPositive(model?.height))) {
    problems.push(`${path}.model: needs a url and a positive height`);
  }
}

function checkProps(props, hall, problems) {
  if (!Array.isArray(props) || props.length === 0) {
    problems.push("props: must be a non-empty list");
    return;
  }
  props.forEach((prop, index) => checkProp(prop, index, hall, problems));
  const ids = props.filter(isRecord).map((prop) => prop.id);
  if (new Set(ids).size !== ids.length) problems.push("props: duplicate id");
}

function checkDecor(decor, hall, problems) {
  if (!isRecord(decor)) {
    problems.push("decor: must be an object");
    return;
  }
  for (const group of ["columns", "braziers", "palms"]) {
    const list = decor[group];
    if (!Array.isArray(list)) {
      problems.push(`decor.${group}: must be a list`);
      continue;
    }
    list.forEach((point, index) => checkInside(point, hall, 0.5, `decor.${group}[${index}]`, problems));
  }
}

// Returns the universe, or throws UniverseFormatError listing every problem found.
export function validateUniverse(data) {
  const problems = [];
  if (!isRecord(data)) throw new UniverseFormatError(["root: must be an object"]);
  if (data.schemaVersion !== SCHEMA_VERSION) problems.push(`schemaVersion: expected ${SCHEMA_VERSION}`);
  if (!isText(data.id)) problems.push("id: required text");
  if (checkHall(data.hall, problems)) {
    checkStart(data.start, data.hall, problems);
    checkProps(data.props, data.hall, problems);
    checkDecor(data.decor, data.hall, problems);
  }
  if (problems.length > 0) throw new UniverseFormatError(problems);
  return data;
}

// The universe is only a staging of the course: each puzzle needs exactly one object, and no object may point nowhere.
export function validateUniverseForCourse(universe, course) {
  const problems = [];
  const puzzleIds = course.puzzles.map((puzzle) => puzzle.id);
  for (const prop of universe.props) {
    if (!puzzleIds.includes(prop.puzzleId)) problems.push(`prop "${prop.id}": unknown puzzle "${prop.puzzleId}"`);
  }
  for (const id of puzzleIds) {
    const count = universe.props.filter((prop) => prop.puzzleId === id).length;
    if (count !== 1) problems.push(`puzzle "${id}": expected exactly 1 object, found ${count}`);
  }
  if (problems.length > 0) throw new UniverseFormatError(problems);
  return universe;
}
