import { createRng } from '../../src/core/rng.js';

/**
 * Minimal seeded property-test runner (fast-check is not installable in this sandbox).
 * `prop(rng, i)` should throw or assert on failure. Failures report the seed for reproduction.
 */
export function forAll(name, prop, { runs = 200, seed = 12345 } = {}) {
  for (let i = 0; i < runs; i++) {
    const s = seed + i * 977;
    const rng = createRng(s);
    try {
      prop(rng, i);
    } catch (err) {
      err.message = `Property "${name}" failed on run ${i} (seed ${s}): ${err.message}`;
      throw err;
    }
  }
}

/** Fake localStorage. */
export function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}
