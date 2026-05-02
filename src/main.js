import { createGame } from './core/game.js';
import './style.css';

const canvas = document.querySelector('#game');
const game = createGame(canvas);

game.start();
