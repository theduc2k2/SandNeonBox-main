// Input Handler - Mouse/Touch
function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) { 
        clientX = e.touches[0].clientX; 
        clientY = e.touches[0].clientY; 
    } else if (e.changedTouches && e.changedTouches.length > 0) { 
        clientX = e.changedTouches[0].clientX; 
        clientY = e.changedTouches[0].clientY; 
    } else { 
        clientX = e.clientX; 
        clientY = e.clientY; 
    }
    
    const scaleX = totalW / rect.width; 
    const scaleY = totalH / rect.height;
    return { 
        x: (clientX - rect.left) * scaleX, 
        y: (clientY - rect.top) * scaleY 
    };
}

function onPointerDown(e) {
    if (gameState !== 'PLAYING') return;
    SoundManager.init(); 
    const pos = getPointerPos(e);
    
    if (pos.y > CONFIG.boardH) {
        // Check Plus Buttons FIRST
        for (let type in itemPlusBtns) {
            let btn = itemPlusBtns[type];
            let dist = Math.sqrt(Math.pow(pos.x - btn.x, 2) + Math.pow(pos.y - btn.y, 2));
            if (dist < btn.r * 1.5) {
                togglePause();
                return;
            }
        }

        // Area Check for Dragging
        // Row 1: Pieces (Y: boardH+10 to boardH+100)
        if (pos.y < CONFIG.boardH + 100) {
             const slotW = CONFIG.boardW / 3; 
             const idx = Math.floor(pos.x / slotW);
             if (idx >= 0 && idx < 3 && dockPieces[idx]) {
                draggingPiece = dockPieces[idx]; 
                dockPieces[idx] = null;
                dragOffset.x = draggingPiece.width / 2; 
                dragOffset.y = draggingPiece.height / 2;
                draggingPiece.x = pos.x - dragOffset.x; 
                draggingPiece.y = pos.y - dragOffset.y;
             }
        }
        // Row 2: Items (Y > boardH+110)
        else {
             const itemW = CONFIG.boardW / 3;
             if (pos.x < itemW) {
                 if (itemBombCount > 0) { 
                     draggingItem = 'BOMB'; 
                     dragOffset.currentX = pos.x; 
                     dragOffset.currentY = pos.y; 
                 }
             } else if (pos.x < itemW * 2) {
                 if (itemEraserCount > 0) { 
                     draggingItem = 'ERASER'; 
                     dragOffset.currentX = pos.x; 
                     dragOffset.currentY = pos.y; 
                 }
             } else {
                 if (itemVortexCount > 0) { 
                     draggingItem = 'VORTEX'; 
                     dragOffset.currentX = pos.x; 
                     dragOffset.currentY = pos.y; 
                 }
             }
        }
    }
}

function onPointerMove(e) {
    e.preventDefault();
    const pos = getPointerPos(e);
    if (draggingPiece) { 
        draggingPiece.x = pos.x - dragOffset.x; 
        draggingPiece.y = pos.y - dragOffset.y; 
    }
    if (draggingItem) { 
        dragOffset.currentX = pos.x; 
        dragOffset.currentY = pos.y; 
    }
}

function onPointerUp(e) {
    const pos = getPointerPos(e);
    if (draggingPiece) {
        let snapX = Math.round(draggingPiece.x / CONFIG.pSize) * CONFIG.pSize;
        let snapY = Math.round(draggingPiece.y / CONFIG.pSize) * CONFIG.pSize;
        if (isValidPosition(draggingPiece, snapX, snapY)) {
            SoundManager.playDrop(); 
            for(let p of draggingPiece.parts) {
                particles.push({ 
                    x: snapX + p.dx, 
                    y: snapY + p.dy, 
                    color: p.color, 
                    baseColor: p.baseColor, 
                    dead: false 
                });
            }
            stableFrameCount = 0;
            if (dockPieces.every(p => p === null)) spawnDockPieces();
        } else {
            let emptyIdx = dockPieces.findIndex(p => p === null);
            if (emptyIdx !== -1) dockPieces[emptyIdx] = draggingPiece;
            else { 
                for(let i=0; i<3; i++) if(!dockPieces[i]) { 
                    dockPieces[i] = draggingPiece; 
                    break; 
                } 
            }
        }
        draggingPiece = null;
    }
    if (draggingItem === 'BOMB') {
        if (pos.y < CONFIG.boardH) { 
            startBombPrime(pos.x, pos.y); 
            itemBombCount--; 
        }
        draggingItem = null;
    }
    if (draggingItem === 'ERASER') {
        if (pos.y < CONFIG.boardH) {
            let hitP = getParticleAt(pos.x, pos.y);
            if (hitP) {
                eraseColor(hitP.baseColor);
                itemEraserCount--;
            }
        }
        draggingItem = null;
    }
    if (draggingItem === 'VORTEX') {
        if (pos.y < CONFIG.boardH) { 
            activateVortex(pos.x, pos.y); 
            itemVortexCount--; 
        }
        draggingItem = null;
    }
}
