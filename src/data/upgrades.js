export const UPGRADES = [
  {
    id: 'rapid-coils',
    title: 'Rapid Coils',
    description: '+18% pulse laser fire rate',
    apply(player) {
      player.weaponRate *= 0.82;
    },
  },
  {
    id: 'magnet-field',
    title: 'Magnet Field',
    description: '+35% XP pickup pull radius',
    apply(player) {
      player.pickupRadius *= 1.35;
    },
  },
  {
    id: 'vector-plating',
    title: 'Vector Plating',
    description: '+1 max hull and repair 1 hull',
    apply(player) {
      player.maxHull += 1;
      player.hull = Math.min(player.maxHull, player.hull + 1);
    },
  },
  {
    id: 'ion-thrusters',
    title: 'Ion Thrusters',
    description: '+12% thrust and turn response',
    apply(player) {
      player.thrustPower *= 1.12;
      player.turnSpeed *= 1.12;
    },
  },
  {
    id: 'graviton-burst',
    title: 'Graviton Burst',
    description: 'Pulse lasers pierce one extra target',
    apply(player) {
      player.pierce += 1;
    },
  },
];
