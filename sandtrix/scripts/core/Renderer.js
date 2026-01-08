// Renderer - Canvas Drawing Logic
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d'); 

const scoreEl = document.getElementById('score-val');
const comboEl = document.getElementById('combo-display');
const dangerLine = document.getElementById('danger-line');
const flashOverlay = document.getElementById('flash-overlay');
const innerScreen = document.getElementById('inner-screen'); 

const loadingScreen = document.getElementById('loading-screen');
const loadingFill = document.getElementById('loading-fill');
const mainArea = document.getElementById('main-area');
const mainMenu = document.getElementById('main-menu');
const pauseMenu = document.getElementById('pause-menu');
const gameOverScreen = document.getElementById('game-over');

function resize() {
    let aspect = totalW / totalH;
    let maxH = window.innerHeight * 0.96; 
    let maxW = window.innerWidth * 0.96;
    let w = maxW; 
    let h = w / aspect;
    if (h > maxH) { 
        h = maxH; 
        w = h * aspect; 
    }
    
    const screenContainer = document.getElementById('inner-screen');
    screenContainer.style.width = w + 'px'; 
    screenContainer.style.height = h + 'px';
    
    const dpr = Math.max(window.devicePixelRatio || 2, 2); 
    const displayW = w; 
    const displayH = h;

    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
    
    canvas.style.width = '100%'; 
    canvas.style.height = '100%';
    
    const scaleX = canvas.width / totalW;
    const scaleY = canvas.height / totalH;
    
    ctx.scale(scaleX, scaleY);
    
    const boardPercent = (CONFIG.boardH / totalH) * 100;
    flashOverlay.style.height = boardPercent + '%';
    initGrid();
}

function draw() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0)'; 
    ctx.clearRect(0,0,totalW, totalH); 

    ctx.strokeStyle = 'rgba(0, 243, 255, 0.6)'; 
    ctx.lineWidth = 4;
    if(GameData.settings.vfx) {
        ctx.shadowBlur = 15; 
        ctx.shadowColor = 'rgba(0, 243, 255, 0.8)';
    }
    ctx.strokeRect(2, 0, CONFIG.boardW - 4, CONFIG.boardH); 
    ctx.shadowBlur = 0;

    // CALCULATE HIGHLIGHT COLOR FOR ERASER
    let highlightColor = null;
    if (draggingItem === 'ERASER' && dragOffset.currentY < CONFIG.boardH) {
         let p = getParticleAt(dragOffset.currentX, dragOffset.currentY);
         if (p) highlightColor = p.baseColor;
    }

    const gap = 0.0; 
    const drawSize = CONFIG.pSize; 
    
    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        if (p.dead) continue; 

        let drawX = p.x;
        let drawY = p.y;
        let size = drawSize;
        let pColor = p.color;

        // BOMB PRIMING VISUALS
        if (bombPriming) {
            let dx = p.x - bombPriming.x;
            let dy = p.y - bombPriming.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < CONFIG.bombRadius * 1.2) { 
                let progress = bombPriming.tick / bombPriming.duration;
                
                // Shake
                let shake = (Math.random() - 0.5) * 4 * progress; 
                drawX += shake;
                drawY += shake;

                // Bulge/Inflate (Scale up)
                let scale = 1 + (0.5 * progress * (1 - dist/(CONFIG.bombRadius*1.5))); 
                if (scale < 1) scale = 1;
                
                let offset = (drawSize * scale - drawSize) / 2;
                drawX -= offset;
                drawY -= offset;
                size *= scale;
            }
        }
        
        // HIGHLIGHT LOGIC
        ctx.fillStyle = pColor;
        ctx.fillRect(drawX, drawY, size, size);

        if (highlightColor && p.baseColor === highlightColor) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'; 
            ctx.fillRect(drawX, drawY, size, size);
        }
    }
    
    for (let i = 0; i < flyingParticles.length; i++) {
        let p = flyingParticles[i];
        ctx.fillStyle = p.color; 
        ctx.fillRect(p.x, p.y, CONFIG.pSize, CONFIG.pSize);
    }
    
    for (let i = activeEffects.length - 1; i >= 0; i--) {
        let e = activeEffects[i];
        if (e.type === 'shockwave') {
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${e.life})`;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        else if (e.type === 'flash') {
            ctx.fillStyle = e.color;
            ctx.globalAlpha = e.life;
            ctx.beginPath(); 
            ctx.arc(e.x, e.y, e.size, 0, Math.PI*2); 
            ctx.fill();
            ctx.globalAlpha = 1.0;
        }
        else if (e.size) { 
            ctx.globalAlpha = e.life * 0.5; 
            ctx.beginPath(); 
            ctx.arc(e.x, e.y, e.size * (2-e.life), 0, Math.PI*2);
            ctx.fillStyle = e.color; 
            ctx.fill(); 
            ctx.globalAlpha = 1.0;
        } else {
            let size = CONFIG.pSize * (0.5 + e.life); 
            ctx.globalAlpha = e.life; 
            ctx.fillStyle = e.color; 
            ctx.fillRect(e.x, e.y, size, size); 
            ctx.globalAlpha = 1.0;
        }
    }
    
    // Draw Active Vortexes
    for(let v of activeVortexes) {
        let progress = v.life / v.maxLife;
        let pulse = (Math.sin(Date.now() / 100) * 0.1 + 0.9);
        let radius = v.radius * pulse; 
        
        let gradient = ctx.createRadialGradient(v.x, v.y, 10, v.x, v.y, CONFIG.boardW);
        gradient.addColorStop(0, 'rgba(0,0,0,1)');
        gradient.addColorStop(0.2, 'rgba(20,0,40,0.8)');
        gradient.addColorStop(0.5, 'rgba(157, 0, 255, 0.2)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = gradient;
        ctx.beginPath(); 
        ctx.arc(v.x, v.y, CONFIG.boardW, 0, Math.PI*2); 
        ctx.fill();
        
        // Black hole core
        ctx.fillStyle = '#000';
        ctx.beginPath(); 
        ctx.arc(v.x, v.y, 20 * pulse, 0, Math.PI*2); 
        ctx.fill();
        
        // Swirl lines
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(Date.now() / 50);
        ctx.lineWidth = 3;
        for(let i=0; i<6; i++) {
            ctx.rotate(Math.PI/3);
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.quadraticCurveTo(100, 100, 300, 50);
            ctx.strokeStyle = `rgba(157, 0, 255, ${progress * 0.5})`;
            ctx.stroke();
        }
        ctx.restore();
    }

    drawDock();
    if (draggingPiece) drawGhost(draggingPiece);
    if (draggingPiece) draggingPiece.draw(ctx, draggingPiece.x, draggingPiece.y - 60, 1.1);
    
    if (draggingItem === 'BOMB') {
        ctx.fillStyle = `rgba(255, 107, 107, 0.3)`;
        ctx.beginPath(); 
        ctx.arc(dragOffset.currentX, dragOffset.currentY, CONFIG.bombRadius, 0, Math.PI*2); 
        ctx.fill();
        ctx.strokeStyle = '#ff6b6b'; 
        ctx.lineWidth = 2; 
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 107, 107, 0.5)'; 
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); 
        ctx.arc(dragOffset.currentX, dragOffset.currentY, CONFIG.blastRadius, 0, Math.PI*2); 
        ctx.stroke(); 
        ctx.setLineDash([]);
    }
    if (draggingItem === 'ERASER') {
         ctx.fillStyle = `rgba(0, 243, 255, 0.3)`;
         ctx.beginPath(); 
         ctx.arc(dragOffset.currentX, dragOffset.currentY, 20, 0, Math.PI*2); 
         ctx.fill();
         ctx.strokeStyle = '#00f3ff'; 
         ctx.lineWidth = 2; 
         ctx.stroke();
         ctx.fillStyle = '#fff'; 
         ctx.font = '20px Arial'; 
         ctx.textAlign = 'center'; 
         ctx.textBaseline='middle'; 
         ctx.fillText('💧', dragOffset.currentX, dragOffset.currentY);
    }
    if (draggingItem === 'VORTEX') {
         ctx.fillStyle = `rgba(157, 0, 255, 0.3)`;
         ctx.beginPath(); 
         ctx.arc(dragOffset.currentX, dragOffset.currentY, 40, 0, Math.PI*2); 
         ctx.fill();
         ctx.strokeStyle = '#9d00ff'; 
         ctx.lineWidth = 2; 
         ctx.stroke();
         ctx.save();
         ctx.translate(dragOffset.currentX, dragOffset.currentY);
         ctx.rotate(Date.now() / 100);
         ctx.beginPath(); 
         for(let i=0; i<4; i++) {
             ctx.rotate(Math.PI/2);
             ctx.moveTo(10,0); 
             ctx.lineTo(30,10);
         }
         ctx.strokeStyle = '#fff'; 
         ctx.stroke();
         ctx.restore();
    }
}

function drawDock() {
    let grad = ctx.createLinearGradient(0, CONFIG.boardH, 0, totalH);
    grad.addColorStop(0, 'rgba(0,0,0,0.8)'); 
    grad.addColorStop(1, 'rgba(10,10,20,0.95)');
    ctx.fillStyle = grad; 
    ctx.fillRect(0, CONFIG.boardH, CONFIG.boardW, CONFIG.dockH);
    
    // Separator Line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'; 
    ctx.lineWidth = 1;
    ctx.beginPath(); 
    ctx.moveTo(0, CONFIG.boardH); 
    ctx.lineTo(CONFIG.boardW, CONFIG.boardH); 
    ctx.stroke();

    // --- TOP ROW: PIECES ---
    const piecesYStart = CONFIG.boardH + 10;
    const piecesHeight = 90;
    const pieceSectionW = CONFIG.boardW;
    const slotW = pieceSectionW / 3;
    
    for(let i=0; i<3; i++) {
        let cx = i * slotW + slotW/2; 
        let cy = piecesYStart + piecesHeight/2;
        
        // Slot Background
        ctx.fillStyle = 'rgba(255,255,255,0.02)'; 
        roundRect(ctx, cx - slotW/2 + 5, piecesYStart, slotW - 10, piecesHeight, 8);
        ctx.fill(); 

        if (dockPieces[i]) {
            const maxW = slotW - 20; 
            const maxH = piecesHeight - 20;
            let scale = 1;
            if (dockPieces[i].width > maxW || dockPieces[i].height > maxH) { 
                scale = Math.min(maxW / dockPieces[i].width, maxH / dockPieces[i].height); 
            }
            let scaledW = dockPieces[i].width * scale; 
            let scaledH = dockPieces[i].height * scale;
            let px = cx - scaledW/2; 
            let py = cy - scaledH/2;
            dockPieces[i].draw(ctx, px, py, scale);
        }
    }

    // --- BOTTOM ROW: ITEMS (TASKBAR) ---
    const itemsYStart = piecesYStart + piecesHeight + 10;
    const itemsHeight = 80;
    const itemWidth = CONFIG.boardW / 3;
    
    // Helper to draw item button
    function drawItemBtn(index, icon, count, color, type) {
        let cx = index * itemWidth + itemWidth/2;
        let cy = itemsYStart + itemsHeight/2;
        
        // Button BG
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        roundRect(ctx, cx - 35, cy - 35, 70, 70, 12);
        ctx.fill(); 
        ctx.stroke();
        
        // Icon
        ctx.fillStyle = color;
        ctx.font = '30px Arial'; 
        ctx.textAlign = 'center'; 
        ctx.textBaseline='middle'; 
        ctx.fillText(icon, cx, cy - 10);
        
        // Count
        ctx.fillStyle = '#fff'; 
        ctx.font = 'bold 14px Rajdhani'; 
        ctx.fillText(count > 99 ? '99+' : count, cx, cy + 20);
        
        // Plus Button
        let btnX = cx + 25; 
        let btnY = cy - 25;
        ctx.fillStyle = '#00ff41'; 
        ctx.beginPath(); 
        ctx.arc(btnX, btnY, 10, 0, Math.PI*2); 
        ctx.fill();
        ctx.fillStyle = '#000'; 
        ctx.font = 'bold 14px Arial'; 
        ctx.fillText('+', btnX, btnY + 1);

        // Store hit area
        itemPlusBtns[type] = { x: btnX, y: btnY, r: 15 };
    }

    drawItemBtn(0, '💣', itemBombCount, '#ff4d00', 'bomb');
    drawItemBtn(1, '💧', itemEraserCount, '#00f3ff', 'eraser');
    drawItemBtn(2, '🌀', itemVortexCount, '#9d00ff', 'vortex');
}

function drawGhost(piece) {
    let snapX = Math.round(piece.x / CONFIG.pSize) * CONFIG.pSize;
    let snapY = Math.round(piece.y / CONFIG.pSize) * CONFIG.pSize;
    if (isValidPosition(piece, snapX, snapY)) { 
        ctx.globalAlpha = 0.3; 
        piece.draw(ctx, snapX, snapY); 
        ctx.globalAlpha = 1.0; 
    }
}
