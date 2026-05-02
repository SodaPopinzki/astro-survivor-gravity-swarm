import './style.css';
import { CANVAS, COLORS, TIMING } from './config.js';

const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');
const stars = createStars(180);
let lastTime = performance.now();
let elapsed = 0;

function createStars(count) {
  return Array.from({ length: count }, (_, index) => ({
    x: (index * 149.7) % CANVAS.WIDTH,
    y: (index * 83.3) % CANVAS.HEIGHT,
    radius: 0.6 + ((index * 17) % 100) / 95,
    speed: 0.35 + ((index * 29) % 100) / 90,
    phase: (index * 0.67) % Math.PI,
  }));
}

function drawBackground(time) {
  const gradient = context.createRadialGradient(
    CANVAS.CENTER_X,
    CANVAS.CENTER_Y,
    80,
    CANVAS.CENTER_X,
    CANVAS.CENTER_Y,
    CANVAS.WIDTH,
  );
  gradient.addColorStop(0, '#101933');
  gradient.addColorStop(0.5, COLORS.SPACE);
  gradient.addColorStop(1, COLORS.SPACE_DEEP);
  context.fillStyle = gradient;
  context.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);

  for (const star of stars) {
    const y = (star.y + time * TIMING.STARFIELD_SPEED * star.speed) % CANVAS.HEIGHT;
    const pulse = 0.55 + Math.sin(time * 2 + star.phase) * 0.35;
    context.globalAlpha = Math.max(0.2, pulse);
    context.fillStyle = COLORS.STAR;
    context.beginPath();
    context.arc(star.x, y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawTitle() {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.shadowColor = COLORS.CYAN;
  context.shadowBlur = 18;
  context.fillStyle = COLORS.WHITE;
  context.font = '700 40px Inter, system-ui, sans-serif';
  context.fillText('ASTRO SURVIVOR: GRAVITY SWARM', CANVAS.CENTER_X, 238);

  context.shadowBlur = 10;
  context.fillStyle = COLORS.GOLD;
  context.font = '500 22px Inter, system-ui, sans-serif';
  context.fillText('Asteroids × Survivors-like', CANVAS.CENTER_X, 286);
  context.restore();
}

function drawShip(time) {
  const angle = time * TIMING.PLACEHOLDER_ROTATION_SPEED;
  const x = CANVAS.CENTER_X;
  const y = 405;
  const size = 34;

  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.strokeStyle = COLORS.CYAN;
  context.lineWidth = 3;
  context.shadowColor = COLORS.CYAN;
  context.shadowBlur = 16;
  context.beginPath();
  context.moveTo(size, 0);
  context.lineTo(-size * 0.62, -size * 0.58);
  context.lineTo(-size * 0.42, 0);
  context.lineTo(-size * 0.62, size * 0.58);
  context.closePath();
  context.stroke();

  context.strokeStyle = COLORS.MAGENTA;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-size * 0.54, 0);
  context.lineTo(-size * 0.96, 0);
  context.stroke();
  context.restore();
}

function render(now) {
  const delta = Math.min((now - lastTime) / 1000, TIMING.MAX_FRAME_DELTA);
  lastTime = now;
  elapsed += delta;

  drawBackground(elapsed);
  drawTitle();
  drawShip(elapsed);

  requestAnimationFrame(render);
}

if (!context) {
  throw new Error('Canvas 2D context is unavailable.');
}

requestAnimationFrame(render);
