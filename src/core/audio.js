export function createAudio() {
  let context;
  let enabled = false;

  function ensure() {
    if (!context) {
      context = new AudioContext();
    }
    enabled = true;
  }

  function beep(frequency, duration, type = 'sine', gain = 0.04) {
    if (!enabled || !context) return;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    volume.gain.value = gain;
    oscillator.connect(volume);
    volume.connect(context.destination);
    oscillator.start();
    volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.stop(context.currentTime + duration);
  }

  return {
    ensure,
    shoot: () => beep(640, 0.06, 'square', 0.025),
    hit: () => beep(130, 0.12, 'sawtooth', 0.04),
    level: () => beep(880, 0.2, 'triangle', 0.05),
  };
}
