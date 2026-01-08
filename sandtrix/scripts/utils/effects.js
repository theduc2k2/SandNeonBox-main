// Effects System
let particles = [], activeEffects = [], clearingSequences = [], flyingParticles = [];
let activeVortexes = [];

function updateEffects() {
    for (let i = activeEffects.length - 1; i >= 0; i--) {
        let e = activeEffects[i];
        if (e.type === 'shockwave') {
            e.size += 0.5; // Slower shockwave growth
            e.life -= 0.005; // Slower shockwave fade
        } else if (e.type === 'flash') {
             e.life -= 0.1; // Fast fade
        } else {
            if (e.size && !e.type) { 
                e.life -= 0.05; 
            } else { 
                // Particles (Standard Gravity, No High Friction)
                e.x += e.vx; 
                e.y += e.vy; 
                e.vy += (e.gravity || 0.25); 
                e.vx *= e.friction || 0.99; 
                e.life -= 0.01; 
            }
        }
        if (e.life <= 0 || e.y > totalH + 50) activeEffects.splice(i, 1);
    }
}

function updateClearingSequences() {
    for (let i = clearingSequences.length - 1; i >= 0; i--) {
        let seq = clearingSequences[i];
        if (seq.waitTick < seq.waitDelay) { 
            seq.waitTick++; 
            continue; 
        }
        let group = seq.groups[seq.groupIndex];
        if (group) {
            for (let p of group) {
                p.dead = true; 
                activeEffects.push({
                    x: p.x, y: p.y, 
                    vx: (Math.random() - 0.5) * 2, 
                    vy: -(Math.random() * 2 + 1),   
                    color: p.color, 
                    life: 1.0, 
                    friction: 0.96, 
                    gravity: 0.05
                });
            }
            seq.groupIndex++;
        } else {
            clearingSequences.splice(i, 1);
            physicsFrozenTimer = 5;
        }
    }
}

function updateFlyingParticles() {
    for (let i = flyingParticles.length - 1; i >= 0; i--) {
        let p = flyingParticles[i];
        
        if (p.isVortexed) {
            // Vortex spiral behavior
            p.dist *= 0.92; // Suck in exponentially
            p.angle += 0.2; // Spin speed
            
            p.x = p.targetX + Math.cos(p.angle) * p.dist;
            p.y = p.targetY + Math.sin(p.angle) * p.dist;
            
            if (p.dist < 5) {
                 flyingParticles.splice(i, 1); // Consumed
            }
            continue;
        }

        p.x += p.vx; 
        p.y += p.vy; 
        p.vy += 0.3; 
        p.vx *= 0.99;
        
        if (p.x < 0 || p.x > CONFIG.boardW) { 
            p.vx *= -0.6; 
            p.x = Math.max(0, Math.min(CONFIG.boardW, p.x)); 
        }
        
        if (p.y > CONFIG.boardH - CONFIG.pSize) {
            p.y = CONFIG.boardH - CONFIG.pSize;
            particles.push({
                x: p.x, 
                y: p.y, 
                color: p.color, 
                baseColor: p.baseColor, 
                dead: false
            });
            flyingParticles.splice(i, 1);
            continue;
        }
        
        let c = Math.floor(p.x / CONFIG.pSize);
        let r = Math.floor(p.y / CONFIG.pSize);
        
        if (c >= 0 && c < cols && r >= 0 && r < rows && grid[c][r]) {
            particles.push({
                x: p.x, 
                y: (r-1) * CONFIG.pSize, 
                color: p.color, 
                baseColor: p.baseColor, 
                dead: false
            });
            flyingParticles.splice(i, 1);
        }
    }
}
