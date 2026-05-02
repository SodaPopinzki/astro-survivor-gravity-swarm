import "./styles.css";

const GAME = {
  width: 960,
  height: 720,
  fixedDt: 1 / 60,
  maxAccumulator: 0.25,
  asteroidCount: 12,
};

const COLORS = {
  space: "#050712",
  spaceDeep: "#02030a",
  star: "#d9f4ff",
  cyan: "#58f0ff",
  magenta: "#ff4fd8",
  gold: "#ffd166",
  white: "#f8fbff",
  asteroid: "#aeb8c9",
};

const PREVENTED_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  " ",
  "Space",
  "KeyP",
  "p",
  "P",
  "KeyR",
  "r",
  "R",
]);

class InputSystem {
  constructor(target = window) {
    this.down = new Set();
    this.pressed = new Set();

    target.addEventListener("keydown", (event) => {
      this.preventGameKeyDefaults(event);
      if (!this.down.has(event.code)) {
        this.pressed.add(event.code);
      }
      this.down.add(event.code);
      this.down.add(event.key);
    });

    target.addEventListener("keyup", (event) => {
      this.preventGameKeyDefaults(event);
      this.down.delete(event.code);
      this.down.delete(event.key);
    });
  }

  preventGameKeyDefaults(event) {
    if (PREVENTED_KEYS.has(event.code) || PREVENTED_KEYS.has(event.key)) {
      event.preventDefault();
    }
  }

  isDown(key) {
    return this.down.has(key);
  }

  wasPressed(key) {
    return this.pressed.has(key);
  }

  endFrame() {
    this.pressed.clear();
  }
}

function wrap(value, max) {
  return ((value % max) + max) % max;
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function circleOverlap(a, b) {
  return distance(a.x, a.y, b.x, b.y) <= a.radius + b.radius;
}

function clampLength(vx, vy, maxLength) {
  const length = Math.hypot(vx, vy);
  if (length <= maxLength || length === 0) {
    return { x: vx, y: vy };
  }
  const scale = maxLength / length;
  return { x: vx * scale, y: vy * scale };
}

class Ship {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.rotation = -Math.PI / 2;
    this.radius = 18;
    this.invulnerabilityTimer = 2.5;
    this.shieldTimer = 0;
    this.isThrusting = false;
    this.isBraking = false;
  }

  update(dt, input) {
    const rotateSpeed = 4.4;
    const thrustPower = 360;
    const brakePower = 250;
    const drag = 0.992;
    const maxSpeed = 420;

    const left = input.isDown("ArrowLeft") || input.isDown("KeyA") || input.isDown("a") || input.isDown("A");
    const right = input.isDown("ArrowRight") || input.isDown("KeyD") || input.isDown("d") || input.isDown("D");
    const thrust = input.isDown("ArrowUp") || input.isDown("KeyW") || input.isDown("w") || input.isDown("W");
    const brake = input.isDown("ArrowDown") || input.isDown("KeyS") || input.isDown("s") || input.isDown("S");

    if (left) this.rotation -= rotateSpeed * dt;
    if (right) this.rotation += rotateSpeed * dt;

    const forwardX = Math.cos(this.rotation);
    const forwardY = Math.sin(this.rotation);
    this.isThrusting = thrust;
    this.isBraking = brake;

    if (thrust) {
      this.vx += forwardX * thrustPower * dt;
      this.vy += forwardY * thrustPower * dt;
    }

    if (brake) {
      this.vx -= forwardX * brakePower * dt;
      this.vy -= forwardY * brakePower * dt;
    }

    this.vx *= Math.pow(drag, dt * 60);
    this.vy *= Math.pow(drag, dt * 60);

    const clamped = clampLength(this.vx, this.vy, maxSpeed);
    this.vx = clamped.x;
    this.vy = clamped.y;

    this.x = wrap(this.x + this.vx * dt, GAME.width);
    this.y = wrap(this.y + this.vy * dt, GAME.height);

    this.invulnerabilityTimer = Math.max(0, this.invulnerabilityTimer - dt);
    this.shieldTimer = Math.max(0, this.shieldTimer - dt);
  }

  get speed() {
    return Math.hypot(this.vx, this.vy);
  }
}

const ASTEROID_SIZE = {
  large: { radius: 52, speed: [28, 70] },
  medium: { radius: 31, speed: [46, 105] },
  small: { radius: 17, speed: [72, 150] },
};

class Asteroid {
  constructor(x, y, size = "large") {
    const stats = ASTEROID_SIZE[size];
    const angle = Math.random() * Math.PI * 2;
    const speed = randomBetween(stats.speed[0], stats.speed[1]);

    this.x = x;
    this.y = y;
    this.size = size;
    this.radius = stats.radius;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = randomBetween(-0.9, 0.9);
    this.points = this.createPolygon();
  }

  createPolygon() {
    const sides = Math.floor(randomBetween(9, 15));
    return Array.from({ length: sides }, (_, index) => {
      const angle = (index / sides) * Math.PI * 2;
      const radius = this.radius * randomBetween(0.68, 1.2);
      return { angle, radius };
    });
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, GAME.width);
    this.y = wrap(this.y + this.vy * dt, GAME.height);
    this.rotation += this.rotationSpeed * dt;
  }

  split() {
    if (this.size === "small") {
      return [];
    }

    const nextSize = this.size === "large" ? "medium" : "small";
    return [new Asteroid(this.x, this.y, nextSize), new Asteroid(this.x, this.y, nextSize)];
  }
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createStarfield(count) {
  return Array.from({ length: count }, (_, index) => ({
    x: (index * 149.7) % GAME.width,
    y: (index * 83.3) % GAME.height,
    radius: 0.6 + ((index * 17) % 100) / 95,
    glow: 0.45 + ((index * 29) % 100) / 180,
    phase: (index * 0.67) % Math.PI,
  }));
}

function spawnAsteroids(count) {
  return Array.from({ length: count }, () => {
    let x = randomBetween(0, GAME.width);
    let y = randomBetween(0, GAME.height);

    while (distance(x, y, GAME.width / 2, GAME.height / 2) < 150) {
      x = randomBetween(0, GAME.width);
      y = randomBetween(0, GAME.height);
    }

    return new Asteroid(x, y, "large");
  });
}

function update(dt) {
  ship.update(dt, input);
  for (const asteroid of asteroids) {
    asteroid.update(dt);
  }

  input.endFrame();
}

function render() {
  renderBackground();
  for (const asteroid of asteroids) {
    renderAsteroid(asteroid);
  }
  renderShip(ship);
  renderHud();
}

function renderBackground() {
  const gradient = ctx.createRadialGradient(GAME.width / 2, GAME.height / 2, 80, GAME.width / 2, GAME.height / 2, GAME.width);
  gradient.addColorStop(0, "#101933");
  gradient.addColorStop(0.5, COLORS.space);
  gradient.addColorStop(1, COLORS.spaceDeep);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME.width, GAME.height);

  for (const star of stars) {
    ctx.globalAlpha = star.glow + Math.sin(totalTime * 2 + star.phase) * 0.18;
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function renderShip(shipToRender) {
  const flicker = shipToRender.invulnerabilityTimer > 0 && Math.floor(totalTime * 14) % 2 === 0;
  ctx.save();
  ctx.translate(shipToRender.x, shipToRender.y);
  ctx.rotate(shipToRender.rotation);

  if (shipToRender.shieldTimer > 0 || shipToRender.invulnerabilityTimer > 0) {
    ctx.strokeStyle = shipToRender.shieldTimer > 0 ? "rgba(88, 240, 255, 0.42)" : "rgba(255, 209, 102, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  if ((shipToRender.isThrusting || shipToRender.isBraking) && !flicker) {
    const flameLength = shipToRender.isThrusting ? randomBetween(18, 28) : randomBetween(8, 14);
    ctx.fillStyle = shipToRender.isThrusting ? COLORS.gold : COLORS.magenta;
    ctx.beginPath();
    ctx.moveTo(-17, -7);
    ctx.lineTo(-17 - flameLength, 0);
    ctx.lineTo(-17, 7);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = flicker ? "rgba(248, 251, 255, 0.42)" : COLORS.white;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = flicker ? 0 : 10;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-16, -14);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

function renderAsteroid(asteroid) {
  ctx.save();
  ctx.translate(asteroid.x, asteroid.y);
  ctx.rotate(asteroid.rotation);
  ctx.strokeStyle = COLORS.asteroid;
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(88, 240, 255, 0.32)";
  ctx.shadowBlur = 7;
  ctx.beginPath();
  for (const [index, point] of asteroid.points.entries()) {
    const x = Math.cos(point.angle) * point.radius;
    const y = Math.sin(point.angle) * point.radius;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function renderHud() {
  ctx.save();
  ctx.font = "700 16px Inter, system-ui, sans-serif";
  ctx.fillStyle = COLORS.white;
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(88, 240, 255, 0.65)";
  ctx.shadowBlur = 10;
  ctx.fillText(`Speed ${Math.round(ship.speed)}`, 24, 22);
  ctx.fillText(`Asteroids ${asteroids.length}`, 24, 48);
  ctx.restore();
}

function gameLoop(now) {
  const frameTime = Math.min((now - previousTime) / 1000, GAME.maxAccumulator);
  previousTime = now;
  accumulator = Math.min(accumulator + frameTime, GAME.maxAccumulator);

  while (accumulator >= GAME.fixedDt) {
    totalTime += GAME.fixedDt;
    update(GAME.fixedDt);
    accumulator -= GAME.fixedDt;
  }

  render();
  requestAnimationFrame(gameLoop);
}

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

if (!ctx) {
  throw new Error("Canvas 2D context is unavailable.");
}

const input = new InputSystem();
const ship = new Ship(GAME.width / 2, GAME.height / 2);
const asteroids = spawnAsteroids(GAME.asteroidCount);
const stars = createStarfield(180);
let accumulator = 0;
let previousTime = performance.now();
let totalTime = 0;

requestAnimationFrame(gameLoop);
