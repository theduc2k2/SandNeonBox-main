// Physics System
function updatePhysics() {
    // BOMB PRIMING LOGIC
    if (bombPriming) {
        bombPriming.tick++;
        if (bombPriming.tick >= bombPriming.duration) {
            explodeBomb(bombPriming.x, bombPriming.y);
            bombPriming = null;
        }
    }

    // VORTEX LOGIC
    if (activeVortexes.length > 0) {
        let survivors = [];
        for(let v of activeVortexes) {
            v.life--;
            if(v.life > 0) {
                
                // Chaos Factor: Jiggle all particles
                for(let p of particles) {
                    if (!p.dead) {
                         p.x += (Math.random() - 0.5) * 3;
                         p.y += (Math.random() - 0.5) * 3;
                    }
                }
                
                let suckCount = 0;
                let maxSuckPerFrame = 15;
                
                let availableIndices = [];
                for(let i=0; i<particles.length; i++) {
                    if(!particles[i].dead) availableIndices.push(i);
                }
                
                let suckedIndices = [];
                while(suckCount < maxSuckPerFrame && availableIndices.length > 0) {
                    let randIdx = Math.floor(Math.random() * availableIndices.length);
                    let pIdx = availableIndices[randIdx];
                    suckedIndices.push(pIdx);
                    availableIndices.splice(randIdx, 1);
                    suckCount++;
                }
                
                // Process sucked particles
                for(let idx of suckedIndices) {
                    let p = particles[idx];
                    // Remove from grid
                    let c = Math.floor(p.x / CONFIG.pSize);
                    let r = Math.floor(p.y / CONFIG.pSize);
                    if (c >= 0 && c < cols && r >= 0 && r < rows) grid[c][r] = null;
                    
                    p.dead = true;
                    accumulatedScore += 2;
                    
                    // Add to flying with vortex properties
                    flyingParticles.push({
                         x: p.x, y: p.y,
                         color: p.color,
                         isVortexed: true,
                         targetX: v.x, targetY: v.y,
                         angle: Math.atan2(p.y - v.y, p.x - v.x), 
                         dist: Math.sqrt(Math.pow(p.x - v.x, 2) + Math.pow(p.y - v.y, 2))
                    });
                }

                survivors.push(v);
            } else {
                 // Vortex end
                 if (accumulatedScore > 0) {
                     score += accumulatedScore;
                     scoreEl.innerText = score;
                     showFloatingText("+" + accumulatedScore, v.x, v.y, '#9d00ff');
                 }
            }
        }
        activeVortexes = survivors;
        
        // Clean up particles array
        particles = particles.filter(p => !p.dead);
    }


    updateEffects();
    updateClearingSequences();
    updateFlyingParticles();

    if (physicsFrozenTimer > 0 || clearingSequences.length > 0) {
        if (physicsFrozenTimer > 0) physicsFrozenTimer--;
        return;
    }

    for(let c=0; c<cols; c++) for(let r=0; r<rows; r++) grid[c][r] = null;
    let activeCount = 0, anyMoved = false;
    particles.sort((a, b) => b.y - a.y);

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        if (p.dead) continue; 
        let c = Math.floor(p.x / CONFIG.pSize), r = Math.floor(p.y / CONFIG.pSize);
        if (c < 0) c = 0; if (c >= cols) c = cols - 1;
        if (r < 0) r = 0; if (r >= rows) r = rows - 1;

        if (r < rows - 1) {
            if (!grid[c][r + 1]) { 
                p.y += CONFIG.pSize; 
                anyMoved = true; 
            } else {
                let leftEmpty = (c > 0 && !grid[c - 1][r + 1]);
                let rightEmpty = (c < cols - 1 && !grid[c + 1][r + 1]);
                if (leftEmpty && rightEmpty) { 
                    p.x += (Math.random() < 0.5 ? -1 : 1) * CONFIG.pSize; 
                    p.y += CONFIG.pSize; 
                    anyMoved = true; 
                } else if (leftEmpty && Math.random() < 0.9) { 
                    p.x -= CONFIG.pSize; 
                    p.y += CONFIG.pSize; 
                    anyMoved = true; 
                } else if (rightEmpty && Math.random() < 0.9) { 
                    p.x += CONFIG.pSize; 
                    p.y += CONFIG.pSize; 
                    anyMoved = true; 
                }
            }
        }
        let newC = Math.floor(p.x / CONFIG.pSize), newR = Math.floor(p.y / CONFIG.pSize);
        if (newC < 0) newC = 0; if (newC >= cols) newC = cols - 1;
        if (newR < 0) newR = 0; if (newR >= rows) newR = rows - 1;
        p.x = newC * CONFIG.pSize; p.y = newR * CONFIG.pSize;
        grid[newC][newR] = p;
        particles[activeCount++] = p;
    }
    particles.length = activeCount;
    if (!anyMoved && flyingParticles.length === 0) stableFrameCount++; 
    else stableFrameCount = 0;
    
    if (stableFrameCount > 15) { 
        checkMatches(); 
    }

    if (stableFrameCount > 60) { 
        checkGameOverCondition(); 
    }
}
