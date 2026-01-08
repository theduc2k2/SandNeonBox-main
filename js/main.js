/**
 * /scripts/main.js
 * RESPONSIBILITY: Main Entry Point & Global Bridge.
 * FIX: Stable Pause / Settings / GameLoop lifecycle
 */

import { EventBus, EVENTS } from './core/eventBus.js';
import { STATE, resetGameplayState } from './core/state.js';
import { SoundManager } from './audio/soundManager.js';

// Game
import { Grid } from './game/grid.js';
import { Items } from './game/items.js';
import { Dock } from './game/dock.js';
import { GameLoop } from './game/gameLoop.js';
import { InputHandler } from './game/input.js';
import { Renderer } from './game/renderer.js';
import { ScoreSystem } from './game/scoreSystem.js';
import { Effects } from './game/effects.js';

// UI
import { Tabs } from './ui/tabs.js';
import { BottomNav } from './ui/bottomNav.js';
import { TopBar } from './ui/topBar.js';
import { UIAnimations } from './ui/animations.js';
import { HUD } from './ui/hud.js';

let isTransactionPending = false;
let previousScreen = 'menu';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;

    console.log('Initializing Sandtrix...');

    // Init core
    Renderer.init(canvas);
    HUD.init();
    InputHandler.init(canvas);
    ScoreSystem.init();
    Effects.init();

    Tabs.init();
    BottomNav.init();
    TopBar.init();
    UIAnimations.init();

    updateShopUI();

    // ===============================
    // PLAY GAME
    // ===============================
    document.querySelector('.btn-play-campaign')?.addEventListener('click', () => {
        SoundManager.init();
        SoundManager.playClick();

        document.getElementById('menu-layer')?.classList.add('fade-out');
        document.getElementById('game-layer')?.classList.add('active');

        hideAllMenus();

        resetGameplayState();
        STATE.isPaused = false;
        previousScreen = 'menu';

        Grid.init();
        Items.init();
        Dock.init();
        Dock.spawnPieces();

        GameLoop.start(); // CHỈ START 1 LẦN
    });

    // ===============================
    // GLOBAL UI BRIDGE
    // ===============================

    window.togglePause = () => {
    SoundManager.playClick();

    const pauseMenu = document.getElementById('pause-menu');
    const settingsMenu = document.getElementById('settings-menu');
     console.count('TOGGLE PAUSE CLICK');

    if (!STATE.isPaused) {
        // =========================
        // ĐANG CHƠI → PAUSE
        // =========================
        GameLoop.pause();

        pauseMenu?.classList.remove('hidden');
        settingsMenu?.classList.add('hidden');

        previousScreen = 'pause';
    } else {
        // =========================
        // ĐANG PAUSE → RESUME
        // =========================
        pauseMenu?.classList.add('hidden');
        settingsMenu?.classList.add('hidden');

        GameLoop.resume();
    }
};

    window.openSettings = (source) => {
    SoundManager.playClick();

    // ❌ Không cho mở Settings trong lúc chơi
    if (source === 'pause' && !STATE.isPaused) return;

    previousScreen = source;

    document.getElementById('pause-menu')?.classList.add('hidden');
    document.getElementById('settings-menu')?.classList.remove('hidden');

    updateToggleUI('btn-sound', STATE.settings.sound);
    updateToggleUI('btn-vfx', STATE.settings.vfx);
    console.count('settings CLICK');
};


    window.closeSettings = () => {
        SoundManager.playClick();
        document.getElementById('settings-menu')?.classList.add('hidden');

        if (previousScreen === 'pause') {
            document.getElementById('pause-menu')?.classList.remove('hidden');
        }
    };

    window.quitGame = () => {
        SoundManager.playClick();
        GameLoop.stop();

        hideAllMenus();

        document.getElementById('menu-layer')?.classList.remove('fade-out');
        document.getElementById('game-layer')?.classList.remove('active');

        HUD.init();
    };

    // ===============================
    // HELPERS
    // ===============================

    function hideAllMenus() {
        document.getElementById('pause-menu')?.classList.add('hidden');
        document.getElementById('settings-menu')?.classList.add('hidden');
        document.getElementById('game-over')?.classList.add('hidden');
    }

    function updateToggleUI(id, active) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.toggle('active', active);
    }

    function updateShopUI() {
        const noAdsItem = document.getElementById('shop-item-noads');
        if (noAdsItem && STATE.noAds) {
            noAdsItem.style.opacity = '0.6';
            noAdsItem.style.pointerEvents = 'none';
        }
    }

    EventBus.on(EVENTS.GAME_OVER, () => {
        GameLoop.stop();
        SoundManager.playGameOver();
        document.getElementById('game-over')?.classList.remove('hidden');
    });

    console.log('Sandtrix ready.');
});
