// Store Menu Logic
function openStore(fromGame = false) {
    SoundManager.playClick();
    if(fromGame) {
        returnToGameFromStore = true;
        if(gameState === 'PLAYING') {
            gameState = 'PAUSED';
            SoundManager.stopBGM();
        }
    } else {
        returnToGameFromStore = false;
        document.getElementById('main-menu').classList.add('hidden');
    }
    
    document.getElementById('store-menu').classList.remove('hidden');
    updateUIState();
    updateStoreButtons();
}

function closeStore() {
    SoundManager.playClick();
    document.getElementById('store-menu').classList.add('hidden');
    if (returnToGameFromStore) {
        document.getElementById('pause-menu').classList.remove('hidden');
        updateUIState();
    } else {
        document.getElementById('main-menu').classList.remove('hidden');
    }
}

function updateStoreButtons() {
    const btn1 = document.getElementById('btn-buy-bomb');
    const btnEraser = document.getElementById('btn-buy-eraser');
    const btn5 = document.getElementById('btn-buy-bomb-5');
    const btnVortex = document.getElementById('btn-buy-vortex');

    if(btn1) { 
        if(GameData.diamonds < 100) btn1.classList.add('disabled'); 
        else btn1.classList.remove('disabled'); 
    }
    if(btnEraser) { 
        if(GameData.diamonds < 300) btnEraser.classList.add('disabled'); 
        else btnEraser.classList.remove('disabled'); 
    }
    if(btn5) { 
        if(GameData.diamonds < 450) btn5.classList.add('disabled'); 
        else btn5.classList.remove('disabled'); 
    }
    if(btnVortex) { 
        if(GameData.diamonds < 500) btnVortex.classList.add('disabled'); 
        else btnVortex.classList.remove('disabled'); 
    }
    
    const btnNoAds = document.getElementById('btn-buy-noads');
    if(btnNoAds && !GameData.noAds) {
         if(GameData.diamonds < 1000) btnNoAds.classList.add('disabled'); 
         else btnNoAds.classList.remove('disabled');
    }
}

function buyItem(type) {
    let cost = 0;
    if(type === 'bomb') cost = 100;
    if(type === 'eraser') cost = 300;
    if(type === 'vortex') cost = 500;
    if(type === 'noads') cost = 1000;
    
    let success = false;
    if (cost > 0) {
        success = GameData.buyItem(type, 1, cost);
    } else {
         // Mock IAP purchases
        if (type === 'gem_pack_1') { 
            GameData.addDiamonds(500); 
            success = true; 
        }
        if (type === 'gem_pack_2') { 
            GameData.addDiamonds(2000); 
            success = true; 
        }
    }

    if (success) {
        SoundManager.playPurchase();
        if (gameState !== 'LOADING' && gameState !== 'MENU') {
            if (type === 'bomb' || type === 'bomb5') itemBombCount = GameData.inventory.bombs;
            if (type === 'eraser') itemEraserCount = GameData.inventory.erasers;
            if (type === 'vortex') itemVortexCount = GameData.inventory.vortex;
        }
        updateUIState();
        updateStoreButtons();
    }
}
