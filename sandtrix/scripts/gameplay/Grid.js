// Grid System
let grid = [];

function initGrid() {
    cols = Math.ceil(CONFIG.boardW / CONFIG.pSize);
    rows = Math.ceil(CONFIG.boardH / CONFIG.pSize);
    grid = new Array(cols).fill(0).map(() => new Array(rows).fill(null));
}

function checkGameOverCondition() {
    let checkRowLimit = Math.floor((CONFIG.dangerY - 5) / CONFIG.pSize);
    let hasSandHigh = false;
    
    for (let r = 0; r < checkRowLimit; r++) { 
        for (let c = 0; c < cols; c++) { 
            if (grid[c][r]) { 
                hasSandHigh = true; 
                break; 
            } 
        } 
        if(hasSandHigh) break; 
    }
    
    if (hasSandHigh) { 
        dangerLine.classList.add('warning'); 
        gameOverCounter++; 
        if (gameOverCounter > 150) triggerGameOver(); 
    } else { 
        dangerLine.classList.remove('warning'); 
        gameOverCounter = 0; 
    }
}
