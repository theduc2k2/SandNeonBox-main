// Particle & Piece Class
class Piece {
    constructor(type, colors) {
        this.type = type; 
        this.shape = SHAPES[type]; 
        this.parts = [];
        let colorList = Array.isArray(colors) ? colors : [colors];
        let isMultiColor = colorList.length > 1;
        let minX=1000, maxX=-1000, minY=1000, maxY=-1000;
        
        this.shape.forEach(([gx, gy], blockIndex) => {
            let baseColor;
            if (isMultiColor) { 
                baseColor = colorList[blockIndex % colorList.length]; 
            } else { 
                baseColor = colorList[0]; 
            }
            for(let i=0; i<CONFIG.blockSize; i++) {
                for(let j=0; j<CONFIG.blockSize; j++) {
                    let px = (gx * CONFIG.blockSize * CONFIG.pSize) + (i * CONFIG.pSize);
                    let py = (gy * CONFIG.blockSize * CONFIG.pSize) + (j * CONFIG.pSize);
                    let shade = getColorVariant(baseColor);
                    this.parts.push({
                        dx: px, 
                        dy: py, 
                        color: shade, 
                        baseColor: baseColor
                    });
                    if(px < minX) minX = px; 
                    if(px > maxX) maxX = px; 
                    if(py < minY) minY = py; 
                    if(py > maxY) maxY = py;
                }
            }
        });
        this.width = maxX - minX + CONFIG.pSize; 
        this.height = maxY - minY + CONFIG.pSize;
        this.parts.forEach(p => { 
            p.dx -= minX; 
            p.dy -= minY; 
        }); 
        this.x = 0; 
        this.y = 0;
    }
    
    draw(ctx, ox, oy, scale=1) {
        const gap = 0.0; 
        const size = (CONFIG.pSize * scale);
        for(let p of this.parts) {
            ctx.fillStyle = p.color; 
            let dX = ox + p.dx*scale; 
            let dY = oy + p.dy*scale;
            ctx.fillRect(dX, dY, size, size);
        }
    }
}

function isValidPosition(piece, bx, by) {
    if (bx < 0 || bx + piece.width > CONFIG.boardW) return false;
    if (by < 0 || by + piece.height > CONFIG.boardH) return false;
    for(let p of piece.parts) {
        let px = bx + p.dx, py = by + p.dy;
        let c = Math.floor(px / CONFIG.pSize), r = Math.floor(py / CONFIG.pSize);
        if (c>=0 && c<cols && r>=0 && r<rows) { 
            if (grid[c][r]) return false; 
        }
    }
    return true;
}

function spawnDockPieces() {
    for(let i=0; i<3; i++) {
        if (!dockPieces[i]) {
            let type = Math.floor(Math.random() * SHAPES.length);
            let difficultyFactor = Math.min(1, currentRunDiamonds / 500); 
            let biColorChance = difficultyFactor * 0.5; 
            
            let pieceColors;
            if (Math.random() < biColorChance) {
                let c1 = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
                let c2 = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
                while(c1 === c2) { 
                    c2 = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)]; 
                }
                pieceColors = [c1, c2];
            } else {
                pieceColors = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
            }
            dockPieces[i] = new Piece(type, pieceColors);
        }
    }
}

function getParticleAt(x, y) {
    for(let i=particles.length-1; i>=0; i--) {
        let p = particles[i];
        if (x >= p.x && x < p.x + CONFIG.pSize && y >= p.y && y < p.y + CONFIG.pSize) return p;
    }
    return null;
}
