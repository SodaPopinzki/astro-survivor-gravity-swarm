export function createShake() {
  // Camera shake will accumulate gameplay impulses and decay each frame.
  return {
    x: 0,
    y: 0,
  };
}
