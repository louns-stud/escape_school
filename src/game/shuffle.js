// xmur3: turns a string into a 32-bit seed.
function hashSeed(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

// mulberry32: small seeded generator returning floats in [0, 1).
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seeded random numbers in [0, 1): same key, same sequence. Used for reproducible procedural art.
export function seededRandom(seedKey) {
  return createRandom(hashSeed(seedKey));
}

// Same items + same seed key = same order, so a reload does not reshuffle a puzzle.
export function shuffleSeeded(items, seedKey) {
  const random = createRandom(hashSeed(seedKey));
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Like shuffleSeeded, but never returns an arrangement equal to `forbidden` (by key).
export function shuffleSeededAvoiding(items, seedKey, forbidden, keyOf = (item) => item) {
  const sameAsForbidden = (list) => list.every((item, i) => keyOf(item) === forbidden[i]);
  const shuffled = shuffleSeeded(items, seedKey);
  if (items.length < 2 || !sameAsForbidden(shuffled)) return shuffled;
  // Rotating by one position always breaks a match when the items are distinct.
  return [...shuffled.slice(1), shuffled[0]];
}

export function createSeed() {
  const bytes = new Uint32Array(2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(8, "0")).join("");
}
