export const START_HP = 100;
// Back at camp after a knock-out: the player keeps playing with half the health.
export const CAMP_HP = 50;
export const FLAWLESS_BONUS_XP = 10;
export const SKILL_MAX = 100;
// XP needed to reach each level (level 1 starts at 0).
export const XP_THRESHOLDS = Object.freeze([0, 200, 450, 800, 1250]);

// hints: number of hints per puzzle, null for unlimited.
export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({ id: "easy", mistakePenalty: 10, hints: null }),
  normal: Object.freeze({ id: "normal", mistakePenalty: 20, hints: 1 }),
  hard: Object.freeze({ id: "hard", mistakePenalty: 30, hints: 0 }),
});

export function getDifficulty(id) {
  const difficulty = DIFFICULTIES[id];
  if (!difficulty) throw new Error(`Unknown difficulty: ${id}`);
  return difficulty;
}

export function applyMistake(hp, difficultyId) {
  const { mistakePenalty } = getDifficulty(difficultyId);
  const lost = Math.min(mistakePenalty, Math.max(0, hp));
  const remaining = hp - mistakePenalty;
  if (remaining <= 0) return { hp: CAMP_HP, lost, knockedOut: true };
  return { hp: remaining, lost, knockedOut: false };
}

// Hints never count as mistakes; the flawless bonus only depends on wrong answers.
export function xpForSuccess(puzzleXp, mistakes) {
  const bonus = mistakes === 0 ? FLAWLESS_BONUS_XP : 0;
  return { xp: puzzleXp, bonus, total: puzzleXp + bonus };
}

export function levelFor(xp, levelNames) {
  let index = 0;
  XP_THRESHOLDS.forEach((threshold, i) => {
    if (xp >= threshold) index = i;
  });
  const xpMin = XP_THRESHOLDS[index];
  const xpNext = XP_THRESHOLDS[index + 1] ?? null;
  const percent = xpNext === null ? 100 : Math.floor(((xp - xpMin) * 100) / (xpNext - xpMin));
  return { number: index + 1, name: levelNames[index] ?? "", xpMin, xpNext, percent };
}

export function isLocked(prerequisites, solvedIds) {
  return prerequisites.some((id) => !solvedIds.includes(id));
}

// A hint already revealed stays visible for free: callers count each puzzle's hint once.
export function canUseHint(difficultyId, hintsUsed) {
  const { hints } = getDifficulty(difficultyId);
  return hints === null || hintsUsed < hints;
}

// skillDefs: { id: { label, base } }; gains: list of { skillId: points } from solved puzzles.
export function skillValues(skillDefs, gains) {
  return Object.entries(skillDefs).map(([id, { label, base }]) => {
    const total = gains.reduce((sum, gain) => sum + (gain[id] ?? 0), base);
    return { id, label, value: Math.min(SKILL_MAX, total), max: SKILL_MAX };
  });
}
