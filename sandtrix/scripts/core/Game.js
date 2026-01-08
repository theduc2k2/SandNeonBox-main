// Game Core - Game Loop & Initialization
function startLoadingSequence() {
    updateUIState();
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 8;
        if (progress > 100) progress = 100;
        loadingFill.style.width = progress + '%';
        if (progress === 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add('fade-out');
                mainArea.classList.add('visible');
                gameState = 'MENU';
                loop(); 
            }, 400);
        }
    }, 30);
}

function init() {
    resize();
    window.addEventListener('resize', resize);
    dangerLine.style.top = CONFIG.dangerY + 'px';
    canvas.addEventListener('mousedown', onPointerDown);
    canvas.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onPointerDown, {passive: false});
    canvas.addEventListener('touchmove', onPointerMove, {passive: false});
    window.addEventListener('touchend', onPointerUp);
    startLoadingSequence();
}

function startGame() {
    SoundManager.init();
    SoundManager.playClick();
    gameState = 'PLAYING';
    mainMenu.classList.add('hidden'); 
    gameOverScreen.classList.add('hidden'); 
    pauseMenu.classList.add('hidden');
    
    particles = []; 
    activeEffects = []; 
    flyingParticles = []; 
    grid = []; 
    clearingSequences = []; 
    activeVortexes = [];
    initGrid();
    
    score = 0; 
    combo = 0; 
    maxCombo = 0; 
    currentRunDiamonds = 0;
    itemBombCount = GameData.inventory.bombs; 
    itemEraserCount = GameData.inventory.erasers;
    itemVortexCount = GameData.inventory.vortex;
    
    updateUIState();
    comboEl.classList.remove('show'); 
    dangerLine.classList.remove('warning');
    dockPieces = [null, null, null]; 
    draggingPiece = null; 
    draggingItem = null;
    spawnDockPieces();
}

function loop() {
    animationId = requestAnimationFrame(loop);
    if (gameState === 'PLAYING') updatePhysics();
    draw(); 
}
