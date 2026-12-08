/**
 * Deterministic seeded RNG utilities.
 * mulberry32 is tiny, fast, and produces a stable stream for a given 32-bit seed.
 * Zero runtime dependencies (pure TypeScript, works under Node and the browser).
 */

/** Deterministically derive a 32-bit-ish integer seed from a string.
 *  It is stable across runs and platforms (xyzz/ fnv1a-ish rolling hash). */
export function stringToSeed(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Derive the seed for a given ISO date ("YYYY-MM-DD"). Stable per date. */
export function deriveSeedFromDateISO(dateISO: string): number {
  // Mix in a fixed magic salt so different date formats don't collide trivially.
  return stringToSeed('resonance::' + dateISO);
}

export interface Rng {
  /** Next uniform float in [0,1). */
  next(): number;
  /** Next integer in [min, max] inclusive. */
  nextInt(min: number, max: number): number;
  /** Random element from a non-empty array. */
  pick<T>(arr: readonly T[]): T;
  /** Random integer in [0, n). */
  below(n: number): number;
  /** Shuffle (Fisher-Yates) a copy of the array; returns the new array. */
  shuffle<T>(arr: readonly T[]): T[];
  state(): number;
  setSeed(seed: number): void;
}

/** mulberry32: 32-bit state, ~4x faster than a Math.random fallback. */
export function newRng(seed: number): Rng {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    t = (t ^ (t >>> 14)) >>> 0;
    return t / 4294967296;
  };
  const nextInt = (min: number, max: number): number =>
    min + Math.floor(next() * (max - min + 1));
  const pick = <T>(arr: readonly T[]): T =>
    arr[Math.floor(next() * arr.length)];
  const below = (n: number): number => Math.floor(next() * n);
  const shuffle = <T>(arr: readonly T[]): T[] => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const tmp = a[i] as T;
      a[i] = a[j] as T;
      a[j] = tmp;
    }
    return a;
  };
  return {
    next,
    nextInt,
    pick,
    below,
    shuffle,
    state: () => state,
    setSeed: (s: number) => {
      state = s >>> 0;
    },
  };
}