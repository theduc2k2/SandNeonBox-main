// Vortex System
function activateVortex(x, y) {
    SoundManager.playVortex();
    activeVortexes.push({
        x: x, 
        y: y,
        radius: 800,
        life: CONFIG.vortexDuration,
        maxLife: CONFIG.vortexDuration
    });
    physicsFrozenTimer = CONFIG.vortexDuration + 10;
    accumulatedScore = 0;
}
