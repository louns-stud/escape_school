import { shuffleSeeded, shuffleSeededAvoiding } from "./shuffle.js";

export function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

const isText = (value) => typeof value === "string" && value.trim() !== "";
const hasUniqueIds = (items) => new Set(items.map((item) => item.id)).size === items.length;

function validateOptions(list, name) {
  if (!Array.isArray(list) || list.length < 2) return [`${name} must contain at least 2 items`];
  if (!list.every((item) => isText(item?.id) && isText(item?.label))) return [`each of ${name} needs an id and a label`];
  return hasUniqueIds(list) ? [] : [`${name} ids must be unique`];
}

const choice = {
  validate(puzzle) {
    const problems = validateOptions(puzzle.choices, "choices");
    if (problems.length > 0) return problems;
    return puzzle.choices.some((item) => item.id === puzzle.answer) ? [] : ["answer must be the id of one of the choices"];
  },
  check(puzzle, answer) {
    return { correct: answer === puzzle.answer };
  },
  present(puzzle, seedKey) {
    return { choices: shuffleSeeded(puzzle.choices, seedKey) };
  },
};

const order = {
  validate(puzzle) {
    const problems = validateOptions(puzzle.steps, "steps");
    if (problems.length > 0) return problems;
    const ids = puzzle.steps.map((step) => step.id);
    const isPermutation =
      Array.isArray(puzzle.answer) && puzzle.answer.length === ids.length && ids.every((id) => puzzle.answer.includes(id));
    return isPermutation ? [] : ["answer must list every step id exactly once, in order"];
  },
  check(puzzle, answer) {
    const proposed = Array.isArray(answer) ? answer : [];
    const placed = puzzle.answer.filter((id, position) => proposed[position] === id).length;
    return { correct: placed === puzzle.answer.length && proposed.length === puzzle.answer.length, placed, total: puzzle.answer.length };
  },
  present(puzzle, seedKey) {
    return { steps: shuffleSeededAvoiding(puzzle.steps, seedKey, puzzle.answer, (step) => step.id) };
  },
};

const text = {
  validate(puzzle) {
    const accepted = puzzle.answer?.accepted;
    const valid = Array.isArray(accepted) && accepted.length > 0 && accepted.every(isText);
    return valid ? [] : ["answer.accepted must be a non-empty list of texts"];
  },
  check(puzzle, answer) {
    if (typeof answer !== "string") return { correct: false };
    const given = normalizeText(answer);
    return { correct: given !== "" && puzzle.answer.accepted.some((item) => normalizeText(item) === given) };
  },
  present() {
    return {};
  },
};

export const PUZZLE_TYPES = Object.freeze({ choice, order, text });

export function getPuzzleType(type) {
  const handler = PUZZLE_TYPES[type];
  if (!handler) throw new Error(`Unknown puzzle type: ${type}`);
  return handler;
}
