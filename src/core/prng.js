export function createPrng(seed = 1) {
  // Deterministic PRNG placeholder for repeatable runs and stage pacing.
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0xffffffff;
  };
}
