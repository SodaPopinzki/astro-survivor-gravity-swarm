import { wrapPosition } from '../core/math.js';

export function createProjectile(player, target) {
  const angle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.angle;
  return {
    x: player.x + Math.cos(angle) * 22,
    y: player.y + Math.sin(angle) * 22,
    vx: Math.cos(angle) * 720 + player.vx * 0.35,
    vy: Math.sin(angle) * 720 + player.vy * 0.35,
    radius: 4,
    life: 1.15,
    damage: 1,
    pierce: player.pierce,
  };
}

export function updateProjectile(projectile, dt) {
  projectile.x += projectile.vx * dt;
  projectile.y += projectile.vy * dt;
  projectile.life -= dt;
  wrapPosition(projectile);
}
