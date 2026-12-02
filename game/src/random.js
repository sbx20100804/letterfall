// A small seeded random source, so a screenshot seed replays the same rain every time.
// Mulberry32: short, fast, and good enough for spawning letters, not for secrets.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one key of a weight table, in proportion to its weight. */
export function weightedLetter(random, weights) {
  const entries = Object.entries(weights);
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let roll = random() * total;
  for (const [letter, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return letter;
  }
  return entries[entries.length - 1][0];
}
