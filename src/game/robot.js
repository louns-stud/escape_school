import { BOT, EXAMPLES, LESSONS } from "../content/robot-fr.js";
import { describeTarget, getPuzzleView, getSummary, selectNextPuzzle } from "./progress.js";

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// Nearest example by character trigram similarity, with exact phrases taking precedence.
function grams(word) {
  return new Set(Array.from(word.slice(2), (_, i) => word.slice(i, i + 3)));
}

function similarity(query, phrase) {
  if ((" " + query + " ").includes(" " + phrase + " ")) return 1 + phrase.length / 100;
  if (phrase.length < 5) return 0;
  const expected = grams(phrase);
  const actual = grams(query);
  const common = [...expected].filter(part => actual.has(part)).length;
  return 2 * common / (expected.size + actual.size);
}

function classify(query, examples, separator) {
  let score = 0.62;
  let match = null;
  for (const [label, phrases] of Object.entries(examples)) {
    for (const phrase of phrases.split(separator)) {
      const value = similarity(query, normalize(phrase));
      if (value > score) {
        score = value;
        match = label;
      }
    }
  }
  return match;
}

function guide(universe, pose, view) {
  const prop = universe.props.find(item => item.puzzleId === view.id);
  if (!prop || !pose) return view.location;
  const dx = prop.x - pose.x;
  const dz = prop.z - pose.z;
  const sector = Math.round((Math.atan2(dx, -dz) + pose.yaw) * 4 / Math.PI);
  return BOT.guide(view.location, BOT.directions[(sector % 8 + 8) % 8], Math.ceil(Math.hypot(dx, dz)));
}

function hint(view, lesson, steps, active, reveal) {
  if (!view.hintAvailable && !view.hint) return BOT.disabled;
  const step = steps.get(view.id) ?? 0;
  steps.set(view.id, step + 1);
  if (!step) return [view.mistakes && BOT.retry, view.objective].filter(Boolean).join(" ");
  if (step === 1 && lesson) return lesson[2];
  if (view.hint) return view.hint;
  return active === view.id ? reveal().hint : BOT.more;
}

export function createRobot() {
  const steps = new Map();
  let topic = null;

  function reply(text, { course, progress, universe, activePuzzleId }, pose, reveal) {
    const lessons = LESSONS[course.id] ?? {};
    const keywords = Object.fromEntries(course.puzzles.map(p => [p.id, lessons[p.id]?.[0] ?? p.location]));
    const query = normalize(text);
    const named = classify(query, keywords, " ");
    const intent = classify(query, EXAMPLES, "|") ?? (named && "explain");
    if (!intent) return BOT.unknown;
    if (intent === "hello") return BOT.welcome;
    if (intent === "controls") return BOT.controls;
    if (intent === "status") return BOT.status(getSummary(course, progress));
    const next = selectNextPuzzle(course, progress);
    const id = named ?? (intent === "next" ? next : topic ?? activePuzzleId ?? next);
    if (!id) return BOT.done;
    topic = id;
    const view = getPuzzleView(course, progress, id);
    const lesson = lessons[id];
    const location = guide(universe, pose, view);
    if (view.status === "locked") {
      const blocked = BOT.locked(view.location, describeTarget(course, progress, id).missing);
      return intent === "locate" ? location + " " + blocked : blocked;
    }
    if (intent === "locate") return location;
    if (intent === "next") return view.objective + " " + location;
    if (intent === "simple") return lesson?.[2] ?? view.objective;
    if (view.status === "solved") return BOT.solved + " " + view.explanation;
    if (intent === "hint") return hint(view, lesson, steps, activePuzzleId, reveal);
    return lesson?.[1] ?? view.objective;
  }

  return { reply, focus: id => { topic = id; } };
}
