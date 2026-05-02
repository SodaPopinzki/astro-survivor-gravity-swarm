import { CAPS } from '../data/constants.js';
import { createAsteroid, createEnemy } from '../entities/enemy.js';

export function createStageDirector() {
  return {
    enemyTimer: 0,
    asteroidTimer: 1,
  };
}

export function updateStageDirector(state, dt) {
  const director = state.director;
  director.enemyTimer -= dt;
  director.asteroidTimer -= dt;

  const pressure = Math.min(0.2, state.elapsed * 0.0015);
  if (director.enemyTimer <= 0 && state.enemies.length < CAPS.enemies) {
    const wave = 1 + Math.floor(state.elapsed / 40);
    for (let i = 0; i < Math.min(8, wave); i += 1) {
      state.enemies.push(createEnemy(state.player, state.elapsed));
    }
    director.enemyTimer = Math.max(0.34, 1.4 - pressure - state.elapsed * 0.004);
  }

  if (director.asteroidTimer <= 0 && state.asteroids.length < CAPS.asteroids) {
    state.asteroids.push(createAsteroid(state.player));
    director.asteroidTimer = Math.max(1.2, 3.7 - state.elapsed * 0.012);
  }
}
