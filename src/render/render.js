import { COLORS, WORLD } from '../data/constants.js';

export function render(ctx, state) {
  const { canvas } = ctx;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSpace(ctx);

  ctx.save();
  const shakeX = (Math.random() - 0.5) * state.shake;
  const shakeY = (Math.random() - 0.5) * state.shake;
  ctx.translate(canvas.width / 2 - state.player.x + shakeX, canvas.height / 2 - state.player.y + shakeY);

  drawWorldGrid(ctx);
  for (const pickup of state.pickups) drawPickup(ctx, pickup);
  for (const asteroid of state.asteroids) drawAsteroid(ctx, asteroid);
  for (const enemy of state.enemies) drawEnemy(ctx, enemy);
  for (const projectile of state.projectiles) drawProjectile(ctx, projectile);
  for (const particle of state.particles) drawParticle(ctx, particle);
  drawPlayer(ctx, state.player);

  ctx.restore();
  drawHud(ctx, state);
  if (state.levelChoices) drawLevelChoices(ctx, state);
  if (!state.player.alive) drawGameOver(ctx, state);
}

function drawSpace(ctx) {
  const gradient = ctx.createRadialGradient(ctx.canvas.width * 0.5, ctx.canvas.height * 0.48, 0, ctx.canvas.width * 0.5, ctx.canvas.height * 0.5, ctx.canvas.width * 0.75);
  gradient.addColorStop(0, '#10182b');
  gradient.addColorStop(1, COLORS.background);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  ctx.fillStyle = 'rgba(234,247,255,0.55)';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 127.1 + ctx.canvas.width * 0.23) % ctx.canvas.width;
    const y = (i * 73.7 + ctx.canvas.height * 0.41) % ctx.canvas.height;
    ctx.fillRect(x, y, 1.4, 1.4);
  }
}

function drawWorldGrid(ctx) {
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= WORLD.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD.height);
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD.height; y += 120) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width, y);
    ctx.stroke();
  }
}

function drawPlayer(ctx, player) {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  ctx.globalAlpha = player.invulnerable > 0 && Math.floor(player.invulnerable * 16) % 2 === 0 ? 0.35 : 1;
  ctx.strokeStyle = COLORS.cyan;
  ctx.shadowBlur = 18;
  ctx.shadowColor = COLORS.cyan;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.lineTo(-16, -15);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-16, 15);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawEnemy(ctx, enemy) {
  ctx.strokeStyle = enemy.color;
  ctx.shadowBlur = 10;
  ctx.shadowColor = enemy.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI * 2 * i) / 6;
    const radius = enemy.radius * (i % 2 ? 0.72 : 1);
    const x = enemy.x + Math.cos(angle) * radius;
    const y = enemy.y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawAsteroid(ctx, asteroid) {
  ctx.save();
  ctx.translate(asteroid.x, asteroid.y);
  ctx.rotate(asteroid.angle);
  ctx.strokeStyle = '#9fb3c8';
  ctx.shadowBlur = 8;
  ctx.shadowColor = '#9fb3c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 9; i += 1) {
    const angle = (Math.PI * 2 * i) / 9;
    const radius = asteroid.radius * (0.76 + ((i * 17) % 7) / 24);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawProjectile(ctx, projectile) {
  ctx.fillStyle = COLORS.gold;
  ctx.shadowBlur = 14;
  ctx.shadowColor = COLORS.gold;
  ctx.beginPath();
  ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawPickup(ctx, pickup) {
  ctx.strokeStyle = COLORS.green;
  ctx.shadowBlur = 12;
  ctx.shadowColor = COLORS.green;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pickup.x, pickup.y, pickup.radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawParticle(ctx, particle) {
  ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
  ctx.fillStyle = particle.color || COLORS.white;
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  const player = state.player;
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.white;
  ctx.font = '600 16px Inter, system-ui, sans-serif';
  ctx.fillText(`HULL ${player.hull}/${player.maxHull}`, 24, 34);
  ctx.fillText(`LV ${player.level}`, 24, 60);
  ctx.fillText(`TIME ${Math.floor(state.elapsed)}s`, 24, 86);
  ctx.fillStyle = 'rgba(234,247,255,0.14)';
  ctx.fillRect(24, 102, 220, 8);
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(24, 102, 220 * Math.min(1, player.xp / player.nextLevelXp), 8);
  ctx.fillStyle = 'rgba(234,247,255,0.7)';
  ctx.font = '500 13px Inter, system-ui, sans-serif';
  ctx.fillText('Rotate A/D or arrows  Thrust W/up  Choose upgrades 1-3', 24, ctx.canvas.height - 26);
}

function drawLevelChoices(ctx, state) {
  ctx.fillStyle = 'rgba(5,7,13,0.78)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.white;
  ctx.font = '700 32px Inter, system-ui, sans-serif';
  ctx.fillText('LEVEL UP', ctx.canvas.width / 2, ctx.canvas.height / 2 - 118);
  state.levelChoices.forEach((choice, index) => {
    const x = ctx.canvas.width / 2 - 300 + index * 300;
    const y = ctx.canvas.height / 2 - 42;
    ctx.strokeStyle = [COLORS.cyan, COLORS.gold, COLORS.green][index];
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 120, y - 44, 240, 112);
    ctx.fillStyle = COLORS.white;
    ctx.font = '700 17px Inter, system-ui, sans-serif';
    ctx.fillText(`${index + 1}. ${choice.title}`, x, y - 8);
    ctx.font = '500 13px Inter, system-ui, sans-serif';
    ctx.fillText(choice.description, x, y + 24);
  });
  ctx.textAlign = 'start';
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(5,7,13,0.76)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.coral;
  ctx.font = '700 34px Inter, system-ui, sans-serif';
  ctx.fillText('SHIP LOST', ctx.canvas.width / 2, ctx.canvas.height / 2 - 20);
  ctx.fillStyle = COLORS.white;
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  ctx.fillText(`Survived ${Math.floor(state.elapsed)} seconds. Press R to restart.`, ctx.canvas.width / 2, ctx.canvas.height / 2 + 18);
  ctx.textAlign = 'start';
}
