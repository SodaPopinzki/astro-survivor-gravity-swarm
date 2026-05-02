export function createInput() {
  // Keyboard and pointer input state will be sampled once per frame.
  return {
    keys: new Set(),
  };
}
