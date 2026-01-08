// Combo & Match System
function checkMatches() {
    let matchedParticles = new Set(), visited = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) {
        let startP = grid[0][r];
        if (startP && !matchedParticles.has(startP)) {
            let baseColorToMatch = startP.baseColor;
            let queue = [{c: 0, r: r}], currentCluster = [], reachedRightWall = false;
            let startIdx = r * cols + 0; visited[startIdx] = 1; let head = 0;
            while(head < queue.length) {
                let {c, r} = queue[head++];
                let p = grid[c][r];
                currentCluster.push(p);
                if (c === cols - 1) reachedRightWall = true;
                const dirs = [[1,0], [-1,0], [0,1], [0,-1], [1,1], [1,-1], [-1,1], [-1,-1]];
                for (let d of dirs) {
                    let nc = c + d[0], nr = r + d[1];
                    if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
                        let idx = nr * cols + nc;
                        if (visited[idx] === 0) {
                            let neighbor = grid[nc][nr];
                            if (neighbor && neighbor.baseColor === baseColorToMatch) { 
                                visited[idx] = 1; 
                                queue.push({c: nc, r: nr}); 
                            }
                        }
                    }
                }
            }
            if (reachedRightWall) for (let p of currentCluster) matchedParticles.add(p);
        }
    }
    if (matchedParticles.size > 0) processClear(Array.from(matchedParticles));
    else { 
        if (combo > maxCombo) maxCombo = combo; 
        combo = 0; 
        comboEl.classList.remove('show'); 
    }
}

function processClear(particlesToClear) {
    SoundManager.playMatch(combo); 
    combo++;
    let points = particlesToClear.length * 10 * combo;
    score += points; 
    scoreEl.innerText = score;
    
    let earnedDiamonds = Math.ceil(combo * 1.5); 
    GameData.addDiamonds(earnedDiamonds);
    currentRunDiamonds += earnedDiamonds;
    updateUIState();

    let sumX = 0, sumY = 0;
    particlesToClear.forEach(p => { sumX += p.x; sumY += p.y; });
    showFloatingText("+" + points, sumX / particlesToClear.length, sumY / particlesToClear.length, '#fff');

    if (combo > 1) { 
        comboEl.innerText = "COMBO x" + combo + "!"; 
        comboEl.classList.add('show'); 
    }
    
    if (combo === 2) { triggerShake(5); }
    if (combo >= 3) {
        triggerShake(10);
        showFloatingText("+" + earnedDiamonds + ' <svg class="icon-stat" style="width:20px;height:20px;fill:#00e5ff" viewBox="0 0 24 24"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg>', CONFIG.boardW/2, CONFIG.boardH/2 - 50, '#00e5ff');
    }

    const flashColor = particlesToClear[0].color;
    if (GameData.settings.vfx) {
        flashOverlay.style.backgroundColor = flashColor; 
        flashOverlay.style.opacity = 0.5; 
        setTimeout(() => flashOverlay.style.opacity = 0, 300);
    }
    
    let groups = {};
    particlesToClear.forEach(p => { 
        let xKey = Math.floor(p.x); 
        if(!groups[xKey]) groups[xKey] = []; 
        groups[xKey].push(p); 
    });
    let sortedKeys = Object.keys(groups).sort((a,b) => parseFloat(a) - parseFloat(b));
    clearingSequences.push({ 
        groups: sortedKeys.map(k => groups[k]), 
        groupIndex: 0, 
        waitTick: 0, 
        waitDelay: 2 
    });
    stableFrameCount = 0;
}
