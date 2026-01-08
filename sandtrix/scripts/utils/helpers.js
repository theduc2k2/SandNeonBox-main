// Helper Functions
function getColorVariant(base) {
    if (Math.random() > CONFIG.textureChance) return base;
    const vars = COLOR_VARIANTS[base] || [];
    if (vars.length === 0) return base;
    return vars[Math.floor(Math.random() * vars.length)];
}

function triggerShake(intensity) {
    if (!GameData.settings.vfx) return;
    innerScreen.classList.remove('shake');
    void innerScreen.offsetWidth; 
    innerScreen.classList.add('shake');
}

function showFloatingText(text, x, y, color) {
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.innerHTML = text; 
    el.style.left = (x / totalW * 100) + '%';
    el.style.top = (y / totalH * 100) + '%';
    el.style.color = color;
    el.style.transform = `translate(-50%, -50%) rotate(${Math.random()*10 - 5}deg)`;
    document.getElementById('hud-layer').appendChild(el);
    setTimeout(() => el.remove(), 1000);
}
