// Pause Menu Logic
function togglePause() {
    SoundManager.playClick();
    if (gameState === 'PLAYING') { 
        gameState = 'PAUSED'; 
        pauseMenu.classList.remove('hidden'); 
        SoundManager.stopBGM(); 
        updateUIState();
    } else if (gameState === 'PAUSED') { 
        gameState = 'PLAYING'; 
        pauseMenu.classList.add('hidden'); 
        SoundManager.init(); 
    }
}

function buyItemInGame(type) {
    let cost = 0;
    if(type === 'bomb') cost = 100;
    if(type === 'eraser') cost = 300;
    if(type === 'vortex') cost = 500;

    let success = GameData.buyItem(type, 1, cost);
    if (success) {
        SoundManager.playPurchase();
        if (type === 'bomb') itemBombCount++;
        if (type === 'eraser') itemEraserCount++;
        if (type === 'vortex') itemVortexCount++;
        updateUIState();
    }
}
