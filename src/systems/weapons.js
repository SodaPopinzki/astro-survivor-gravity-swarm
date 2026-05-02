import { CAPS } from '../data/constants.js';
import { distanceSquared } from '../core/math.js';
import { createProjectile } from '../entities/projectile.js';

export function updateWeapons(state) {
  const player = state.player;
  if (player.weaponCooldown > 0 || state.projectiles.length >= CAPS.playerProjectiles) return;

  let nearest = null;
  let nearestDistance = Infinity;
  for (const enemy of [...state.enemies, ...state.asteroids]) {
    const distance = distanceSquared(player, enemy);
    if (distance < nearestDistance) {
      nearest = enemy;
      nearestDistance = distance;
    }
  }

  state.projectiles.push(createProjectile(player, nearest));
  player.weaponCooldown = player.weaponRate;
  state.audio.shoot();
}
