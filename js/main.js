import { SceneManager } from './scene/SceneManager.js';
import { GameStateManager } from './game/GameStateManager.js';

let sceneManager;
let gameStateManager;
let lastTime = 0;

function init() {
    const canvas = document.getElementById('game-canvas');

    sceneManager = new SceneManager(canvas);
    gameStateManager = new GameStateManager(sceneManager);

    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', () => {
        gameStateManager.startGame();
    });

    requestAnimationFrame(gameLoop);
}

function gameLoop(time) {
    requestAnimationFrame(gameLoop);

    const dt = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;

    try {
        gameStateManager.update(dt);
        sceneManager.update(dt);
        sceneManager.render();
    } catch (err) {
        console.error('[GameLoop] Error:', err);
    }
}

init();
