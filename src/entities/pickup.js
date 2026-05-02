export function createXpPickup(entity) {
  return {
    x: entity.x,
    y: entity.y,
    vx: 0,
    vy: 0,
    radius: 7,
    value: entity.xp,
  };
}
