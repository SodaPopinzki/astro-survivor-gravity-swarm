export function cleanup(state) {
  state.projectiles = state.projectiles.filter((projectile) => projectile.life > 0);
  state.enemies = state.enemies.filter((enemy) => enemy.hp > 0);
  state.asteroids = state.asteroids.filter((asteroid) => asteroid.hp > 0);
  state.pickups = state.pickups.filter((pickup) => !pickup.collected);
  state.particles = state.particles.filter((particle) => particle.life > 0);
}
