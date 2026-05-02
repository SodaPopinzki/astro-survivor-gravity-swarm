import { choose } from '../core/math.js';
import { UPGRADES } from '../data/upgrades.js';

export function checkLevelUp(state) {
  const player = state.player;
  if (state.levelChoices || player.xp < player.nextLevelXp) return;
  player.xp -= player.nextLevelXp;
  player.level += 1;
  player.nextLevelXp = Math.floor(player.nextLevelXp * 1.45 + 4);
  state.levelChoices = drawChoices();
  state.paused = true;
  state.audio.level();
}

export function chooseUpgrade(state, index) {
  const upgrade = state.levelChoices?.[index];
  if (!upgrade) return;
  upgrade.apply(state.player);
  state.levelChoices = null;
  state.paused = false;
}

function drawChoices() {
  const choices = new Set();
  while (choices.size < 3) {
    choices.add(choose(UPGRADES));
  }
  return [...choices];
}
