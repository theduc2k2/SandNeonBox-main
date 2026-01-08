// Game Constants
const CONFIG = {
    boardW: 288, 
    boardH: 480, 
    dockH: 220, 
    pSize: 3, 
    blockSize: 8,
    colors: ['#00F3FF', '#FF00FF', '#FFFF00', '#00FF41', '#FF4D00', '#9D00FF'],
    dangerY: 100, 
    textureChance: 0.5,
    bombRadius: 45, 
    blastRadius: 120,
    vortexDuration: 240 // 4 seconds
};

const COLOR_VARIANTS = {
    '#00F3FF': ['#00C0CC', '#00F3FF', '#55FFFF'], 
    '#FF00FF': ['#CC00CC', '#FF00FF', '#FF55FF'], 
    '#FFFF00': ['#CCCC00', '#FFFF00', '#FFFF66'], 
    '#00FF41': ['#00CC33', '#00FF41', '#66FF88'], 
    '#FF4D00': ['#CC3D00', '#FF4D00', '#FF8844'], 
    '#9D00FF': ['#7A00CC', '#9D00FF', '#C455FF']
};

const SHAPES = [
    [[0,0], [0,1], [0,2], [0,3]], 
    [[0,0], [1,0], [2,0], [3,0]], 
    [[0,0], [1,0], [0,1], [1,1]],
    [[0,0], [-1,0], [1,0], [0,1]], 
    [[0,0], [-1,0], [0,1], [-1,1]], 
    [[0,0], [1,0], [0,1], [1,1]],
    [[0,0], [0,1], [0,2], [1,2]], 
    [[0,0], [0,1], [0,2], [-1,2]], 
    [[0,0], [1,0]], 
    [[0,0], [1,0], [2,0]]
];

// HTML Templates
const Templates = {
    settingsRows: `
        <div class="setting-row">
            <div class="setting-label"><svg class="icon-medium" viewBox="0 0 24 24"><path d="M12 3v9.28c-0.47-0.17-0.97-0.28-1.5-0.28C8.01 12 6 14.01 6 16.5S8.01 21 10.5 21c2.31 0 4.2-1.75 4.45-4H15V6h4V3H12z"/></svg> Sound</div>
            <div class="toggle-switch" id="setting-sound" onclick="toggleSetting('sound')"><div class="toggle-knob"></div></div>
        </div>
        <div class="setting-row">
            <div class="setting-label"><svg class="icon-medium" viewBox="0 0 24 24"><path d="M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5 5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 3h-4v3H7l5 5 5-5h-3v-3z"/></svg> Screen Shake</div>
            <div class="toggle-switch" id="setting-vfx" onclick="toggleSetting('vfx')"><div class="toggle-knob"></div></div>
        </div>
        <div class="setting-row">
            <div class="setting-label"><svg class="icon-medium" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-0.9-2-2-2H5c-1.1 0-2 0.9-2 2v14c0 1.1 0.9 2 2 2h14c1.1 0 2-0.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg> Graphics</div>
            <div class="option-cycler" id="setting-graphics" onclick="cycleGraphics()">HIGH</div>
        </div>
    `,
    storeItems: `
        <div class="store-items">
            <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box">💣</div>
                    <div class="item-info">
                        <span class="item-name">Bomb Pack x1</span>
                        <span class="item-desc">Clear area radius</span>
                    </div>
                </div>
                <button id="btn-buy-bomb" class="buy-btn" onclick="buyItem('bomb')">100 <svg class="icon-small" viewBox="0 0 24 24" style="fill:var(--diamond-color)"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg></button>
            </div>
            <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box" style="color:#00f3ff; text-shadow:0 0 5px #00f3ff;">💧</div>
                    <div class="item-info">
                        <span class="item-name" style="color:#00f3ff">Wipe Pack x1</span>
                        <span class="item-desc">Clear specific color</span>
                    </div>
                </div>
                <button id="btn-buy-eraser" class="buy-btn" onclick="buyItem('eraser')">300 <svg class="icon-small" viewBox="0 0 24 24" style="fill:var(--diamond-color)"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg></button>
            </div>
             <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box" style="color:#9d00ff;">🌀</div>
                    <div class="item-info">
                        <span class="item-name" style="color:#9d00ff">Vortex x1</span>
                        <span class="item-desc">Chaos & Absorb</span>
                    </div>
                </div>
                <button id="btn-buy-vortex" class="buy-btn" onclick="buyItem('vortex')">500 <svg class="icon-small" viewBox="0 0 24 24" style="fill:var(--diamond-color)"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg></button>
            </div>
            
            <div class="section-title sub">EXTRAS</div>
            
            <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box" style="color:#ffd700;">🚫</div>
                    <div class="item-info">
                        <span class="item-name">No ADS</span>
                        <span class="item-desc">Remove all ads</span>
                    </div>
                </div>
                <button id="btn-buy-noads" class="buy-btn" onclick="buyItem('noads')">1000 <svg class="icon-small" viewBox="0 0 24 24" style="fill:var(--diamond-color)"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg></button>
            </div>

            <div class="section-title sub">BANK</div>

            <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box" style="color:var(--diamond-color);">💎</div>
                    <div class="item-info">
                        <span class="item-name">Pouch of Gems</span>
                        <span class="item-desc">+500 Diamonds</span>
                    </div>
                </div>
                <button class="buy-btn real-money" onclick="buyItem('gem_pack_1')">FREE</button>
            </div>
             <div class="store-item">
                <div style="display:flex; align-items:center;">
                    <div class="item-icon-box" style="color:var(--diamond-color);">💎</div>
                    <div class="item-info">
                        <span class="item-name">Chest of Gems</span>
                        <span class="item-desc">+2000 Diamonds</span>
                    </div>
                </div>
                <button class="buy-btn real-money" onclick="buyItem('gem_pack_2')">FREE</button>
            </div>
        </div>
        <div style="margin-top:20px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px; color:#888; font-size:12px; display:flex; gap:15px; justify-content:center;">
            <span style="color:#ff6b6b; font-weight:bold; display:flex; align-items:center; gap:5px;">💣 <span id="store-inventory-bomb">0</span></span>
            <span style="color:#00f3ff; font-weight:bold; display:flex; align-items:center; gap:5px;">💧 <span id="store-inventory-eraser">0</span></span>
            <span style="color:#9d00ff; font-weight:bold; display:flex; align-items:center; gap:5px;">🌀 <span id="store-inventory-vortex">0</span></span>
        </div>
    `
};
