/**
 * /scripts/game/gameLoop.js
 * RESPONSIBILITY: Main Game Cycle (STABLE VERSION)
 */

import { STATE } from '../core/state.js';
import { EventBus, EVENTS } from '../core/eventBus.js';
import { Renderer } from './renderer.js';
import { Items } from './items.js';
import { Effects } from './effects.js';
import { Physics } from './physics.js';

let animationId = null;
let lastTime = 0;

function gameLoop(timestamp) {
    animationId = requestAnimationFrame(gameLoop);

    // Game chưa chạy thì không làm gì
    if (STATE.status === 'MENU') return;

    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    // =========================
    // UPDATE (chỉ khi PLAYING)
    // =========================
    if (STATE.status === 'PLAYING' && !STATE.isPaused) {
        Items.update(STATE.particles, Effects, deltaTime);
        Physics.update(deltaTime);
        Effects.update(deltaTime);
    }

    // =========================
    // RENDER (luôn render)
    // =========================
    Renderer.draw();

    STATE.frameCount++;
}

export const GameLoop = {

    start() {
        if (animationId) return;

        console.log('[GameLoop] Start');

        STATE.status = 'PLAYING';
        STATE.isPaused = false;

        lastTime = performance.now();
        animationId = requestAnimationFrame(gameLoop);

        EventBus.emit(EVENTS.GAME_START);
    },

    pause() {
        if (STATE.isPaused) return;

        STATE.isPaused = true;
        console.log('[GameLoop] Paused');
    },

    resume() {
        if (!STATE.isPaused) return;

        STATE.isPaused = false;
        lastTime = performance.now(); // reset delta
        console.log('[GameLoop] Resumed');
    },

    stop() {
        if (!animationId) return;

        cancelAnimationFrame(animationId);
        animationId = null;

        STATE.isPaused = false;
        STATE.status = 'MENU';

        console.log('[GameLoop] Stopped');
    }
};
