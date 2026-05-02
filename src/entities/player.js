import { TAU, clamp, wrapPosition } from '../core/math.js';

export function createPlayer() {
  return {
    x: 1200,
    y: 800,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: 18,
    hull: 4,
    maxHull: 4,
    invulnerable: 0,
    level: 1,
    xp: 0,
    nextLevelXp: 8,
    weaponCooldown: 0,
    weaponRate: 0.34,
    pickupRadius: 115,
    pierce: 0,
    thrustPower: 410,
    turnSpeed: 4.6,
    alive: true,
  };
}

export function updatePlayer(player, input, dt) {
  const turn = Number(input.isDown('ArrowRight') || input.isDown('KeyD')) - Number(input.isDown('ArrowLeft') || input.isDown('KeyA'));
  const thrusting = input.isDown('ArrowUp') || input.isDown('KeyW');
  const braking = input.isDown('ArrowDown') || input.isDown('KeyS');

  player.angle = (player.angle + turn * player.turnSpeed * dt + TAU) % TAU;

  if (thrusting) {
    player.vx += Math.cos(player.angle) * player.thrustPower * dt;
    player.vy += Math.sin(player.angle) * player.thrustPower * dt;
  }

  if (braking) {
    player.vx *= 1 - 2.4 * dt;
    player.vy *= 1 - 2.4 * dt;
  }

  player.vx *= 1 - 0.42 * dt;
  player.vy *= 1 - 0.42 * dt;
  player.vx = clamp(player.vx, -520, 520);
  player.vy = clamp(player.vy, -520, 520);
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.weaponCooldown = Math.max(0, player.weaponCooldown - dt);
  wrapPosition(player);
}
