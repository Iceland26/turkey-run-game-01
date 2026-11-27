// random.js — a tiny seeded random number generator (mulberry32). The chase is dealt from one
// seed so a screenshot scene and a replayed run always come out the same: pass seed 1 and the
// farm deals the identical ovens, knives and corn every time.

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return {
    /** Next float in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Next float in [min, max). */
    range(min, max) {
      return min + this.next() * (max - min);
    },
    /** Next integer in [min, max], both ends included. */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    /** True with the given probability. */
    chance(probability) {
      return this.next() < probability;
    },
    /** One element of the array, chosen at random. */
    pick(items) {
      return items[Math.floor(this.next() * items.length)];
    },
  };
}
