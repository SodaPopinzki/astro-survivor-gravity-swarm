import { WORLD } from '../data/constants.js';

export const TAU = Math.PI * 2;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function distanceSquared(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

export function wrapPosition(entity) {
  entity.x = (entity.x + WORLD.width) % WORLD.width;
  entity.y = (entity.y + WORLD.height) % WORLD.height;
}

export function angleTo(a, b) {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

export function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

export function choose(items) {
  return items[Math.floor(Math.random() * items.length)];
}
