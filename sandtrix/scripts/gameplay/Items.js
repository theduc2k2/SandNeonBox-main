// Items System - Bomb, Eraser, Vortex
function startBombPrime(x, y) {
    bombPriming = {
        x: x,
        y: y,
        tick: 0,
        duration: 40
    };
    SoundManager.playCharge();
    triggerShake(5);
}

function explodeBomb(bx, by) {
    SoundManager.playExplosion(); 
    
    physicsFrozenTimer = 45;

    if(GameData.settings.vfx) {
        triggerShake(25);
        activeEffects.push({ 
            x: bx, y: by, 
            size: 10, 
            maxSize: CONFIG.blastRadius * 1.8, 
            color: 'rgba(255,255,255,0.9)', 
            type:'shockwave', 
            life: 1.0 
        });
        activeEffects.push({ 
            x: bx, y: by, 
            size: CONFIG.bombRadius, 
            color: 'rgba(255, 255, 255, 1)', 
            type:'flash', 
            life: 0.2 
        }); 
    }
    
    let newParticles = [];
    let destroyedCount = 0;

    for(let i=0; i<particles.length; i++) {
        let p = particles[i];
        let dx = p.x - bx; 
        let dy = p.y - by;
        let dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist < CONFIG.bombRadius) {
            p.dead = true;
            destroyedCount++;
            activeEffects.push({ 
                x: p.x, y: p.y, 
                vx: (dx / dist) * (Math.random() * 8 + 2),
                vy: (dy / dist) * (Math.random() * 8 + 2), 
                color: p.color, 
                life: 1.0 + Math.random() * 0.5,
                gravity: 0.4
            }); 
        } else if (dist < CONFIG.blastRadius) {
            p.dead = true; 
            let angle = Math.atan2(dy, dx);
            let force = (CONFIG.blastRadius - dist) / CONFIG.blastRadius * 15;
            flyingParticles.push({ 
                x: p.x, y: p.y, 
                vx: Math.cos(angle) * force, 
                vy: Math.sin(angle) * force - 6,
                color: p.color, 
                baseColor: p.baseColor 
            });
        } else { 
            newParticles.push(p); 
        }
    }
    particles = newParticles;
    stableFrameCount = 0;

    if (destroyedCount > 0) {
        let points = destroyedCount * 5;
        score += points;
        scoreEl.innerText = score;
        showFloatingText("+" + points, bx, by, '#ff6b6b');
        if (destroyedCount > 50) {
             let bonusDia = Math.floor(destroyedCount / 50);
             GameData.addDiamonds(bonusDia);
             currentRunDiamonds += bonusDia;
             updateUIState();
             showFloatingText("+" + bonusDia + ' <svg class="icon-stat" style="width:20px;height:20px;fill:#00e5ff" viewBox="0 0 24 24"><path d="M12,2L2,12l10,10l10-10L12,2z M12,18l-6-6l6-6l6,6L12,18z"/></svg>', bx, by - 30, '#00e5ff');
        }
    }
}

function eraseColor(targetColor) {
    SoundManager.playMatch(5); 
    let targets = [];
    for(let i=0; i<particles.length; i++) {
        let p = particles[i];
        if(p.baseColor === targetColor && !p.dead) {
            targets.push(p);
        }
    }
    if (targets.length === 0) return;

    targets.sort((a, b) => {
        let rowA = Math.floor(a.y / CONFIG.pSize);
        let rowB = Math.floor(b.y / CONFIG.pSize);
        if (rowA !== rowB) return rowA - rowB; 
        if (rowA % 2 === 0) return a.x - b.x;
        else return b.x - a.x;
    });

    let chunks = [];
    let chunkSize = 10;
    for (let i = 0; i < targets.length; i += chunkSize) {
        chunks.push(targets.slice(i, i + chunkSize));
    }

    clearingSequences.push({ 
        groups: chunks, 
        groupIndex: 0, 
        waitTick: 0, 
        waitDelay: 2 
    });

    let points = targets.length * 2;
    score += points;
    scoreEl.innerText = score;
    showFloatingText("+" + points, CONFIG.boardW/2, CONFIG.boardH/3, targetColor);
    stableFrameCount = 0; 
}
