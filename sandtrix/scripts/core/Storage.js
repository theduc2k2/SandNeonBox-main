// Storage Manager - Save/Load Game Data
const GameData = {
    highScore: parseInt(localStorage.getItem('sandtrix_highscore')) || 0,
    diamonds: parseInt(localStorage.getItem('sandtrix_diamonds')) || 0,
    noAds: localStorage.getItem('sandtrix_noads') === 'true',
    inventory: { 
        bombs: localStorage.getItem('sandtrix_bombs') !== null ? parseInt(localStorage.getItem('sandtrix_bombs')) : 3,
        erasers: localStorage.getItem('sandtrix_erasers') !== null ? parseInt(localStorage.getItem('sandtrix_erasers')) : 3,
        vortex: localStorage.getItem('sandtrix_vortex') !== null ? parseInt(localStorage.getItem('sandtrix_vortex')) : 1
    },
    settings: {
        sound: localStorage.getItem('sandtrix_sound') !== 'false', 
        vfx: localStorage.getItem('sandtrix_vfx') !== 'false',
        graphics: localStorage.getItem('sandtrix_graphics') || 'HIGH'
    },
    
    save: function() {
        localStorage.setItem('sandtrix_highscore', this.highScore);
        localStorage.setItem('sandtrix_diamonds', this.diamonds);
        localStorage.setItem('sandtrix_bombs', this.inventory.bombs);
        localStorage.setItem('sandtrix_erasers', this.inventory.erasers);
        localStorage.setItem('sandtrix_vortex', this.inventory.vortex);
        localStorage.setItem('sandtrix_noads', this.noAds);
        localStorage.setItem('sandtrix_sound', this.settings.sound);
        localStorage.setItem('sandtrix_vfx', this.settings.vfx);
        localStorage.setItem('sandtrix_graphics', this.settings.graphics);
        updateUIState();
    },
    
    addDiamonds: function(amount) {
        this.diamonds += amount;
        this.save();
    },
    
    buyItem: function(type, amount, cost) {
        if (this.diamonds >= cost) {
            this.diamonds -= cost;
            if (type === 'bomb') this.inventory.bombs += amount;
            if (type === 'eraser') this.inventory.erasers += amount;
            if (type === 'vortex') this.inventory.vortex += amount;
            if (type === 'noads') this.noAds = true;
            this.save();
            return true;
        }
        return false;
    }
};

// Update UI State with safe references
function updateUIState() {
    const idList = [
        'score-val', 'menu-high-score', 'best-val',
        'diamond-val', 'menu-diamond-total', 'store-diamond-display', 'pause-diamond-display'
    ];
    
    idList.forEach(id => {
        const el = document.getElementById(id);
        if(el) {
            if (id === 'score-val' && typeof score !== 'undefined') el.innerText = score;
            else if (id.includes('score')) el.innerText = GameData.highScore;
            else el.innerText = GameData.diamonds;
        }
    });

    const invBomb = document.getElementById('store-inventory-bomb');
    const invEraser = document.getElementById('store-inventory-eraser');
    const invVortex = document.getElementById('store-inventory-vortex');
    if(invBomb) invBomb.innerText = GameData.inventory.bombs;
    if(invEraser) invEraser.innerText = GameData.inventory.erasers;
    if(invVortex) invVortex.innerText = GameData.inventory.vortex;

    updateSettingsDOM();
}

function updateSettingsDOM() {
    const contexts = ['#settings-menu', '#pause-menu'];
    contexts.forEach(selector => {
        const container = document.querySelector(selector);
        if(!container) return;
        const soundSwitch = container.querySelector('#setting-sound');
        const vfxSwitch = container.querySelector('#setting-vfx');
        const graphicsBtn = container.querySelector('#setting-graphics');
        if(soundSwitch) {
            if(GameData.settings.sound) soundSwitch.classList.add('active'); 
            else soundSwitch.classList.remove('active');
        }
        if(vfxSwitch) {
            if(GameData.settings.vfx) vfxSwitch.classList.add('active'); 
            else vfxSwitch.classList.remove('active');
        }
        if(graphicsBtn) graphicsBtn.innerText = GameData.settings.graphics;
    });
    
    const igBombBtn = document.getElementById('btn-ig-bomb');
    const igEraserBtn = document.getElementById('btn-ig-eraser');
    const igVortexBtn = document.getElementById('btn-ig-vortex');
    
    if(igBombBtn) {
        if(GameData.diamonds < 100) igBombBtn.classList.add('disabled'); 
        else igBombBtn.classList.remove('disabled');
    }
    if(igEraserBtn) {
        if(GameData.diamonds < 300) igEraserBtn.classList.add('disabled'); 
        else igEraserBtn.classList.remove('disabled');
    }
    if(igVortexBtn) {
        if(GameData.diamonds < 500) igVortexBtn.classList.add('disabled'); 
        else igVortexBtn.classList.remove('disabled');
    }
    
    const btnNoAds = document.getElementById('btn-buy-noads');
    if (btnNoAds) {
        if (GameData.noAds) {
            btnNoAds.classList.add('owned');
            btnNoAds.innerHTML = 'OWNED';
        } else if (GameData.diamonds < 1000) {
            btnNoAds.classList.add('disabled');
        } else {
            btnNoAds.classList.remove('disabled');
        }
    }
}
