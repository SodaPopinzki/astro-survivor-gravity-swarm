import { COLORS, WORLD } from '../data/constants.js';
import { angleTo, randomRange, wrapPosition } from '../core/math.js';

export function createEnemy(player, elapsed) {
  const side = Math.floor(Math.random() * 4);
  const enemy = {
    x: side < 2 ? randomRange(0, WORLD.width) : side === 2 ? 0 : WORLD.width,
    y: side < 2 ? side === 0 ? 0 : WORLD.height : randomRange(0, WORLD.height),
    vx: 0,
    vy: 0,
    radius: randomRange(13, 22),
    hp: 2 + Math.floor(elapsed / 55),
    speed: randomRange(48, 96) + elapsed * 0.45,
    color: Math.random() > 0.82 ? COLORS.coral : COLORS.violet,
    xp: 1,
  };
  const angle = angleTo(enemy, player);
  enemy.vx = Math.cos(angle) * enemy.speed;
  enemy.vy = Math.sin(angle) * enemy.speed;
  return enemy;
}

export function createAsteroid(player) {
  const angle = Math.random() * Math.PI * 2;
  const distance = randomRange(550, 900);
  return {
    x: (player.x + Math.cos(angle) * distance + WORLD.width) % WORLD.width,
    y: (player.y + Math.sin(angle) * distance + WORLD.height) % WORLD.height,
    vx: randomRange(-55, 55),
    vy: randomRange(-55, 55),
    radius: randomRange(24, 58),
    hp: 3,
    spin: randomRange(-1.2, 1.2),
    angle: Math.random() * Math.PI * 2,
    xp: 2,
  };
}

export function updateEnemy(enemy, player, dt) {
  const angle = angleTo(enemy, player);
  enemy.vx += Math.cos(angle) * enemy.speed * 0.72 * dt;
  enemy.vy += Math.sin(angle) * enemy.speed * 0.72 * dt;
  enemy.vx *= 1 - 0.35 * dt;
  enemy.vy *= 1 - 0.35 * dt;
  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  wrapPosition(enemy);
}

export function updateAsteroid(asteroid, dt) {
  asteroid.x += asteroid.vx * dt;
  asteroid.y += asteroid.vy * dt;
  asteroid.angle += asteroid.spin * dt;
  wrapPosition(asteroid);
}
