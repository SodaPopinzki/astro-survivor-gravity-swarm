import { distanceSquared } from '../core/math.js';

export function updatePickups(state, dt) {
  const player = state.player;
  for (const pickup of state.pickups) {
    const dx = player.x - pickup.x;
    const dy = player.y - pickup.y;
    const distance = Math.hypot(dx, dy) || 1;
    if (distance < player.pickupRadius) {
      const pull = 520 * (1 - distance / player.pickupRadius);
      pickup.vx += (dx / distance) * pull * dt;
      pickup.vy += (dy / distance) * pull * dt;
    }
    pickup.x += pickup.vx * dt;
    pickup.y += pickup.vy * dt;
    pickup.vx *= 1 - 5 * dt;
    pickup.vy *= 1 - 5 * dt;
  }

  for (const pickup of state.pickups) {
    if (distanceSquared(player, pickup) < (player.radius + pickup.radius) ** 2) {
      pickup.collected = true;
      player.xp += pickup.value;
    }
  }
}
