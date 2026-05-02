import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createPlayer, updatePlayer } from '../entities/player.js';
import { updateAsteroid, updateEnemy } from '../entities/enemy.js';
import { updateProjectile } from '../entities/projectile.js';
import { createStageDirector, updateStageDirector } from '../systems/stageDirector.js';
import { updateWeapons } from '../systems/weapons.js';
import { updatePickups } from '../systems/pickups.js';
import { resolveCollisions } from '../systems/collisions.js';
import { checkLevelUp, chooseUpgrade } from '../systems/leveling.js';
import { cleanup } from '../systems/cleanup.js';
import { render } from '../render/render.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput();
  const audio = createAudio();
  let animationId = 0;
  let lastTime = performance.now();
  let state = createState(audio);

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function frame(time) {
    const rawDt = Math.min(0.033, (time - lastTime) / 1000);
    lastTime = time;
    step(rawDt);
    render(ctx, state);
    input.flush();
    animationId = requestAnimationFrame(frame);
  }

  function step(dt) {
    if (input.wasPressed('Space') || input.wasPressed('Enter')) audio.ensure();
    if (!state.player.alive && input.wasPressed('KeyR')) {
      state = createState(audio);
      return;
    }
    if (state.levelChoices) {
      if (input.wasPressed('Digit1')) chooseUpgrade(state, 0);
      if (input.wasPressed('Digit2')) chooseUpgrade(state, 1);
      if (input.wasPressed('Digit3')) chooseUpgrade(state, 2);
      return;
    }
    if (!state.player.alive) return;

    state.elapsed += dt;
    updateStageDirector(state, dt);
    updatePlayer(state.player, input, dt);
    updateWeapons(state, dt);
    for (const enemy of state.enemies) updateEnemy(enemy, state.player, dt);
    for (const asteroid of state.asteroids) updateAsteroid(asteroid, dt);
    for (const projectile of state.projectiles) updateProjectile(projectile, dt);
    updatePickups(state, dt);
    resolveCollisions(state);
    checkLevelUp(state);
    cleanup(state);
    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
    }
    state.shake = Math.max(0, state.shake - 32 * dt);
  }

  return {
    start() {
      resize();
      window.addEventListener('resize', resize);
      animationId = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    },
  };
}

function createState(audio) {
  return {
    audio,
    player: createPlayer(),
    director: createStageDirector(),
    elapsed: 0,
    paused: false,
    shake: 0,
    levelChoices: null,
    enemies: [],
    asteroids: [],
    projectiles: [],
    enemyProjectiles: [],
    particles: [],
    pickups: [],
  };
}
