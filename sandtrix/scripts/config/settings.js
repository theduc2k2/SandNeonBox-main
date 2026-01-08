// Game Settings & State Variables
let totalW = CONFIG.boardW;
let totalH = CONFIG.boardH + CONFIG.dockH;

let cols, rows, score = 0, combo = 0, maxCombo = 0, currentRunDiamonds = 0;

let gameState = 'LOADING';
let animationId, stableFrameCount = 0;
let gameOverCounter = 0, physicsFrozenTimer = 0;

let dockPieces = [null, null, null], draggingPiece = null, dragOffset = {x: 0, y: 0};

let itemBombCount = 0, itemEraserCount = 0, itemVortexCount = 0;
let draggingItem = null; 
let itemPlusBtns = {}; // Store coordinates for hit testing

// BOMB PRIMING LOGIC
let bombPriming = null;
let accumulatedScore = 0; // For vortex scoring

let returnToGameFromStore = false;
