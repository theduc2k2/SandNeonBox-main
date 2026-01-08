// Game Over Logic
function triggerGameOver() {
    if (gameState !== 'GAMEOVER') {
        SoundManager.playGameOver();
        gameState = 'GAMEOVER';
        
        GameData.inventory.bombs = itemBombCount;
        GameData.inventory.erasers = itemEraserCount;
        GameData.inventory.vortex = itemVortexCount;
        if (score > GameData.highScore) { 
            GameData.highScore = score; 
        }
        GameData.save();

        document.getElementById('go-score').innerText = score; 
        document.getElementById('go-diamonds').innerHTML = `+${currentRunDiamonds} <svg class="icon-stat" style="width:24px;height:24px;vertical-align:middle" viewBox="0 0 24 24"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg>`;
        
        gameOverScreen.classList.remove('hidden'); 
        dangerLine.classList.remove('warning');
    }
}

function quitGame() {
    SoundManager.playClick();
    SoundManager.stopBGM();
    GameData.inventory.bombs = itemBombCount;
    GameData.inventory.erasers = itemEraserCount;
    GameData.inventory.vortex = itemVortexCount;
    GameData.save();
    gameState = 'MENU';
    pauseMenu.classList.add('hidden'); 
    gameOverScreen.classList.add('hidden'); 
    mainMenu.classList.remove('hidden');
    updateUIState();
}
