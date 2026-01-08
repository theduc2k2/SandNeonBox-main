// Settings Menu Logic
function openSettings() {
    SoundManager.playClick();
    document.getElementById('settings-menu').classList.remove('hidden');
    document.getElementById('main-menu').classList.add('hidden');
    updateUIState();
}

function closeSettings() {
    SoundManager.playClick();
    document.getElementById('settings-menu').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    GameData.save();
    if(GameData.settings.sound && !SoundManager.isPlayingBGM) { 
        SoundManager.init(); 
    } else if (!GameData.settings.sound) { 
        SoundManager.stopBGM(); 
    }
}

function toggleSetting(key) {
    if(key === 'sound') GameData.settings.sound = !GameData.settings.sound;
    if(key === 'vfx') GameData.settings.vfx = !GameData.settings.vfx;
    SoundManager.playClick();
    updateUIState();
    if(key === 'sound' && !GameData.settings.sound) SoundManager.stopBGM();
    if(key === 'sound' && GameData.settings.sound && gameState === 'PLAYING') SoundManager.init();
}

function cycleGraphics() {
    if(GameData.settings.graphics === 'HIGH') GameData.settings.graphics = 'LOW';
    else GameData.settings.graphics = 'HIGH';
    SoundManager.playClick();
    updateUIState();
}
