import { getPuzzleType } from "./puzzle-types.js";
import { applyMistake, canUseHint, getDifficulty, isLocked, levelFor, skillValues, START_HP, xpForSuccess } from "./rules.js";

// Everything here is pure: each function takes a progress snapshot and returns a new one.
// The solution (`answer`) never leaves this module; views only expose what the player may see.

function freeze(progress) {
  Object.freeze(progress.solved);
  Object.freeze(progress.hintsRevealed);
  Object.freeze(progress.mistakes);
  return Object.freeze(progress);
}

export function createProgress({ difficulty, seed }) {
  getDifficulty(difficulty);
  return freeze({ difficulty, seed, hp: START_HP, xp: 0, solved: [], hintsRevealed: [], mistakes: {} });
}

export function findPuzzle(course, puzzleId) {
  const puzzle = course.puzzles.find((item) => item.id === puzzleId);
  if (!puzzle) throw new Error(`Unknown puzzle: ${puzzleId}`);
  return puzzle;
}

export function getStatus(course, progress, puzzleId) {
  if (progress.solved.includes(puzzleId)) return "solved";
  const { prerequisites } = findPuzzle(course, puzzleId);
  return isLocked(prerequisites, progress.solved) ? "locked" : "available";
}

// Status of every puzzle by id. Without a run yet (start menu) it describes a fresh run.
export function getStatuses(course, progress) {
  const state = progress ?? { solved: [] };
  return Object.fromEntries(course.puzzles.map((puzzle) => [puzzle.id, getStatus(course, state, puzzle.id)]));
}

// What the player needs to know about an object they look at: its label, status and what blocks it.
export function describeTarget(course, progress, puzzleId) {
  const puzzle = findPuzzle(course, puzzleId);
  const solved = progress?.solved ?? [];
  return Object.freeze({
    puzzleId,
    location: puzzle.location,
    title: puzzle.title,
    status: getStatus(course, progress ?? { solved }, puzzleId),
    missing: puzzle.prerequisites.filter((id) => !solved.includes(id)).map((id) => findPuzzle(course, id).title),
  });
}

export function selectNextPuzzle(course, progress) {
  const open = course.puzzles
    .filter((puzzle) => getStatus(course, progress, puzzle.id) === "available")
    .sort((a, b) => a.order - b.order);
  return open[0]?.id ?? null;
}

export function getPuzzleView(course, progress, puzzleId) {
  const puzzle = findPuzzle(course, puzzleId);
  const status = getStatus(course, progress, puzzleId);
  const revealed = progress.hintsRevealed.includes(puzzleId);
  const view = {
    id: puzzle.id,
    type: puzzle.type,
    order: puzzle.order,
    title: puzzle.title,
    location: puzzle.location,
    objective: puzzle.objective,
    prompt: puzzle.prompt,
    xp: puzzle.xp,
    status,
    mistakes: progress.mistakes[puzzleId] ?? 0,
    hint: revealed ? puzzle.hint : null,
    hintAvailable: status === "available" && Boolean(puzzle.hint) && !revealed && canUseHint(progress.difficulty, 0),
    ...getPuzzleType(puzzle.type).present(puzzle, `${progress.seed}:${puzzle.id}`),
  };
  if (status === "solved") {
    view.explanation = puzzle.explanation;
    view.reward = puzzle.reward;
  }
  return Object.freeze(view);
}

function rejected(progress, reason) {
  return { progress, result: Object.freeze({ status: "rejected", reason }) };
}

function applyCorrect(course, progress, puzzle, check) {
  const earned = xpForSuccess(puzzle.xp, progress.mistakes[puzzle.id] ?? 0);
  const before = levelFor(progress.xp, course.levelNames);
  const next = freeze({ ...progress, xp: progress.xp + earned.total, solved: [...progress.solved, puzzle.id] });
  const after = levelFor(next.xp, course.levelNames);
  const result = {
    status: "correct",
    check,
    xp: earned,
    leveledUp: after.number > before.number,
    explanation: puzzle.explanation,
    reward: puzzle.reward,
  };
  return { progress: next, result: Object.freeze(result) };
}

function applyIncorrect(progress, puzzle, check) {
  const penalty = applyMistake(progress.hp, progress.difficulty);
  const mistakes = { ...progress.mistakes, [puzzle.id]: (progress.mistakes[puzzle.id] ?? 0) + 1 };
  const next = freeze({ ...progress, hp: penalty.hp, mistakes });
  const result = { status: "incorrect", check, hpLost: penalty.lost, knockedOut: penalty.knockedOut };
  return { progress: next, result: Object.freeze(result) };
}

export function submitAnswer(course, progress, puzzleId, answer) {
  const puzzle = findPuzzle(course, puzzleId);
  const status = getStatus(course, progress, puzzleId);
  if (status !== "available") return rejected(progress, status === "solved" ? "already-solved" : "locked");
  const check = getPuzzleType(puzzle.type).check(puzzle, answer);
  return check.correct ? applyCorrect(course, progress, puzzle, check) : applyIncorrect(progress, puzzle, check);
}

export function useHint(course, progress, puzzleId) {
  const puzzle = findPuzzle(course, puzzleId);
  if (getStatus(course, progress, puzzleId) !== "available") return rejected(progress, "unavailable");
  if (!puzzle.hint) return rejected(progress, "no-hint");
  if (progress.hintsRevealed.includes(puzzleId)) {
    return { progress, result: Object.freeze({ status: "revealed", hint: puzzle.hint, alreadyRevealed: true }) };
  }
  if (!canUseHint(progress.difficulty, 0)) return rejected(progress, "not-allowed");
  const next = freeze({ ...progress, hintsRevealed: [...progress.hintsRevealed, puzzleId] });
  return { progress: next, result: Object.freeze({ status: "revealed", hint: puzzle.hint, alreadyRevealed: false }) };
}

export function getSummary(course, progress) {
  const solved = progress.solved.map((id) => findPuzzle(course, id));
  return Object.freeze({
    hp: progress.hp,
    xp: progress.xp,
    level: levelFor(progress.xp, course.levelNames),
    skills: skillValues(course.skills, solved.map((puzzle) => puzzle.skills)),
    inventory: solved.map((puzzle) => puzzle.reward),
    solvedCount: solved.length,
    totalCount: course.puzzles.length,
    completed: solved.length === course.puzzles.length,
  });
}
