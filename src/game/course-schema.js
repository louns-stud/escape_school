import { XP_THRESHOLDS } from "./rules.js";
import { getPuzzleType, PUZZLE_TYPES } from "./puzzle-types.js";

export const SCHEMA_VERSION = 1;

export class CourseFormatError extends Error {
  constructor(problems) {
    super(`Invalid course data: ${problems.slice(0, 5).join("; ")}${problems.length > 5 ? "; ..." : ""}`);
    this.name = "CourseFormatError";
    this.problems = problems;
  }
}

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isCount = (value, min) => Number.isInteger(value) && value >= min;

function checkSkills(skills, problems) {
  if (!isRecord(skills) || Object.keys(skills).length === 0) {
    problems.push("skills: must be a non-empty object");
    return;
  }
  for (const [id, definition] of Object.entries(skills)) {
    if (!isText(definition?.label)) problems.push(`skills.${id}.label: required text`);
    if (!isCount(definition?.base, 0)) problems.push(`skills.${id}.base: must be a non-negative integer`);
  }
}

function checkHeader(data, problems) {
  if (data.schemaVersion !== SCHEMA_VERSION) problems.push(`schemaVersion: expected ${SCHEMA_VERSION}`);
  if (!isText(data.id)) problems.push("id: required text");
  if (!isText(data.title)) problems.push("title: required text");
  const names = data.levelNames;
  if (!Array.isArray(names) || names.length !== XP_THRESHOLDS.length || !names.every(isText)) {
    problems.push(`levelNames: expected ${XP_THRESHOLDS.length} names`);
  }
  checkSkills(data.skills, problems);
}

function checkPuzzleFields(puzzle, path, skillIds, problems) {
  for (const field of ["id", "title", "location", "objective", "prompt", "explanation"]) {
    if (!isText(puzzle[field])) problems.push(`${path}.${field}: required text`);
  }
  if (puzzle.hint !== undefined && !isText(puzzle.hint)) problems.push(`${path}.hint: must be a text when present`);
  if (!isCount(puzzle.order, 1)) problems.push(`${path}.order: must be a positive integer`);
  if (!isCount(puzzle.xp, 1)) problems.push(`${path}.xp: must be a positive integer`);
  if (!isText(puzzle.reward?.name) || !isText(puzzle.reward?.description)) {
    problems.push(`${path}.reward: needs a name and a description`);
  }
  const gains = puzzle.skills;
  if (!isRecord(gains)) {
    problems.push(`${path}.skills: must be an object`);
    return;
  }
  for (const [id, points] of Object.entries(gains)) {
    if (!skillIds.has(id)) problems.push(`${path}.skills.${id}: unknown skill`);
    if (!isCount(points, 1)) problems.push(`${path}.skills.${id}: must be a positive integer`);
  }
}

function checkPuzzle(puzzle, index, skillIds, problems) {
  const path = `puzzles[${index}]`;
  if (!isRecord(puzzle)) {
    problems.push(`${path}: must be an object`);
    return;
  }
  checkPuzzleFields(puzzle, path, skillIds, problems);
  if (!Object.hasOwn(PUZZLE_TYPES, puzzle.type)) {
    problems.push(`${path}.type: unknown type "${puzzle.type}"`);
    return;
  }
  for (const message of getPuzzleType(puzzle.type).validate(puzzle)) problems.push(`${path}: ${message}`);
}

function checkUnique(puzzles, field, problems) {
  const seen = new Set();
  for (const puzzle of puzzles) {
    const value = puzzle[field];
    if (value !== undefined && seen.has(value)) problems.push(`puzzles: duplicate ${field} "${value}"`);
    seen.add(value);
  }
}

function checkPrerequisites(puzzles, problems) {
  const ids = new Set(puzzles.map((puzzle) => puzzle.id));
  for (const puzzle of puzzles) {
    const list = puzzle.prerequisites;
    if (!Array.isArray(list)) {
      problems.push(`puzzle "${puzzle.id}".prerequisites: must be a list`);
      continue;
    }
    for (const id of list) {
      if (id === puzzle.id) problems.push(`puzzle "${puzzle.id}": cannot require itself`);
      else if (!ids.has(id)) problems.push(`puzzle "${puzzle.id}": unknown prerequisite "${id}"`);
    }
  }
}

// Depth-first search; a puzzle met again while still on the current path means a cycle.
function hasCycle(puzzles) {
  const byId = new Map(puzzles.map((puzzle) => [puzzle.id, puzzle]));
  const done = new Set();
  const path = new Set();
  function visit(id) {
    if (path.has(id)) return true;
    if (done.has(id) || !byId.has(id)) return false;
    path.add(id);
    const cyclic = (byId.get(id).prerequisites ?? []).some(visit);
    path.delete(id);
    done.add(id);
    return cyclic;
  }
  return puzzles.some((puzzle) => visit(puzzle.id));
}

// Returns the validated course, or throws CourseFormatError listing every problem found.
export function validateCourse(data) {
  const problems = [];
  if (!isRecord(data)) throw new CourseFormatError(["root: must be an object"]);
  checkHeader(data, problems);
  if (!Array.isArray(data.puzzles) || data.puzzles.length === 0) {
    problems.push("puzzles: must be a non-empty list");
  } else {
    const skillIds = new Set(isRecord(data.skills) ? Object.keys(data.skills) : []);
    data.puzzles.forEach((puzzle, index) => checkPuzzle(puzzle, index, skillIds, problems));
    const valid = data.puzzles.filter(isRecord);
    checkUnique(valid, "id", problems);
    checkUnique(valid, "order", problems);
    checkPrerequisites(valid, problems);
    if (problems.length === 0 && hasCycle(valid)) problems.push("puzzles: prerequisites contain a cycle");
  }
  if (problems.length > 0) throw new CourseFormatError(problems);
  return data;
}
