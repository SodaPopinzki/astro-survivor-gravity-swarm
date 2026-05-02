import { CAPS } from '../data/constants.js';
import { distanceSquared } from '../core/math.js';
import { createXpPickup } from '../entities/pickup.js';

export function resolveCollisions(state) {
  const targets = [...state.enemies, ...state.asteroids];

  for (const projectile of state.projectiles) {
    if (projectile.life <= 0) continue;
    for (const target of targets) {
      if (target.hp <= 0) continue;
      const hitDistance = projectile.radius + target.radius;
      if (distanceSquared(projectile, target) > hitDistance * hitDistance) continue;
      target.hp -= projectile.damage;
      projectile.pierce -= 1;
      state.shake = Math.max(state.shake, 3);
      spawnSpark(state, target.x, target.y, target.color);
      if (projectile.pierce < 0) {
        projectile.life = 0;
        break;
      }
    }
  }

  for (const target of targets) {
    if (target.hp > 0) continue;
    if (state.pickups.length < CAPS.pickups) {
      mergeOrAddPickup(state, createXpPickup(target));
    }
    burst(state, target.x, target.y, target.color);
  }

  damagePlayerFrom(state, state.enemies);
  damagePlayerFrom(state, state.asteroids);
}

function damagePlayerFrom(state, entities) {
  const player = state.player;
  if (player.invulnerable > 0 || !player.alive) return;
  for (const entity of entities) {
    const radius = player.radius + entity.radius;
    if (entity.hp > 0 && distanceSquared(player, entity) < radius * radius) {
      player.hull -= 1;
      player.invulnerable = 1.2;
      state.shake = 14;
      state.audio.hit();
      if (player.hull <= 0) player.alive = false;
      return;
    }
  }
}

function mergeOrAddPickup(state, pickup) {
  for (const existing of state.pickups) {
    if (distanceSquared(existing, pickup) < 28 * 28) {
      existing.value += pickup.value;
      existing.radius = Math.min(15, existing.radius + 1.5);
      return;
    }
  }
  state.pickups.push(pickup);
}

function spawnSpark(state, x, y, color) {
  if (state.particles.length >= CAPS.particles) return;
  state.particles.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 120,
    vy: (Math.random() - 0.5) * 120,
    life: 0.22,
    maxLife: 0.22,
    radius: 2,
    color,
  });
}

function burst(state, x, y, color) {
  const room = CAPS.particles - state.particles.length;
  for (let i = 0; i < Math.min(12, room); i += 1) {
    state.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 260,
      vy: (Math.random() - 0.5) * 260,
      life: 0.55,
      maxLife: 0.55,
      radius: 2 + Math.random() * 2,
      color,
    });
  }
}
