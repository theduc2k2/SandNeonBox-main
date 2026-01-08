/**
 * /scripts/game/renderer.js
 * RESPONSIBILITY: Render the entire game state to the main Canvas.
 * FIX: Changed draw order so Vortex appears ON TOP of static sand.
 */

import { STATE } from '../core/state.js';
import { CONFIG } from '../core/config.js';
import { EventBus } from '../core/eventBus.js';

export const Renderer = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    flashState: {
        active: false,
        color: '#fff',
        opacity: 0,
        startTime: 0,
        duration: 1500 // Thời gian flash (ms)
    },

    init(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: true });
        this.dpr = Math.max(window.devicePixelRatio || 2, 2);
        this.resize();
        window.addEventListener('resize', () => this.resize());
        setTimeout(() => this.resize(), 50);
        this.bindEvents();
    },
    bindEvents() {
        EventBus.on('ui:flash', (data) => {
            // Kiểm tra setting VFX
            if (STATE.settings && !STATE.settings.vfx) return;

            this.flashState.active = true;
            this.flashState.color = data.color || '#fff';
            this.flashState.opacity = 1; // Độ sáng tối đa của flash (0.0 - 1.0)
            this.flashState.startTime = Date.now();
        });
    },

    resize() {
        if (!this.canvas) return;

        // Kích thước logic của game (Không đổi)
        const totalW = CONFIG.BOARD_WIDTH || 288;
        const totalH = (CONFIG.BOARD_HEIGHT || 480) + (CONFIG.DOCK_HEIGHT || 220);

        // [FIX] Lấy kích thước thật của khung chứa (#app-container / #inner-screen)
        // Thay vì tính toán aspect ratio, ta lấy luôn độ rộng/cao của khung cha
        const container = this.canvas.parentElement; // chính là #inner-screen
        const w = container.clientWidth;
        const h = container.clientHeight;

        // Setup độ phân giải thật (High DPI)
        this.dpr = Math.max(window.devicePixelRatio || 2, 2);
        this.canvas.width = w * this.dpr;
        this.canvas.height = h * this.dpr;

        // Setup CSS size (Full 100%)
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';

        // Cache logic dimensions
        this.width = totalW;
        this.height = totalH;

        // [QUAN TRỌNG] Tính tỷ lệ co giãn độc lập cho X và Y (Stretch Mode)
        // Logic này lấy từ test.html: dòng "const scaleX = canvas.width / totalW;"
        // Nó sẽ khiến game hơi dẹt hoặc dài ra một chút để vừa khít khung, nhưng sẽ KHÔNG CÓ VIỀN ĐEN.
        const scaleX = (w * this.dpr) / totalW;
        const scaleY = (h * this.dpr) / totalH;
        
        this.ctx.setTransform(1, 0, 0, 1, 0, 0); 
        this.ctx.scale(scaleX, scaleY);
        // const flashOverlay = document.getElementById('flash-overlay');
        // if (flashOverlay) {
        //     // Tính tỷ lệ phần trăm của Board so với tổng chiều cao
        //     const boardPercent = (CONFIG.BOARD_HEIGHT / totalH) * 100;
        //     flashOverlay.style.height = `${boardPercent}%`; 
        //     // Flash luôn bắt đầu từ top: 0, nên nó sẽ chỉ che phần trên
        // }
    },
    /**
     * Main Draw Call - THỨ TỰ VẼ ĐÃ ĐƯỢC ĐIỀU CHỈNH
     */
    draw() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // 1. DOCK & SLOTS
        this.drawDock(ctx);
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, CONFIG.BOARD_WIDTH, CONFIG.BOARD_HEIGHT);
        this.drawFlashLayer(ctx);
        // 2. BOARD BORDER
        ctx.strokeStyle = 'rgba(119, 224, 224, 0.6)'; 
        ctx.lineWidth = 4;
        if (STATE.settings && STATE.settings.vfx) {
            ctx.shadowBlur = 15; ctx.shadowColor = 'rgba(87, 4, 80, 0.8)';
        }
        ctx.strokeRect(2, 0, CONFIG.BOARD_WIDTH - 4, CONFIG.BOARD_HEIGHT);
        ctx.shadowBlur = 0;

        // Eraser Highlight
        let highlightColor = null;
        if (STATE.draggingItem === 'ERASER') {
            const mx = STATE.dragOffset?.currentX || 0;
            const my = STATE.dragOffset?.currentY || 0;
            if (my < CONFIG.BOARD_HEIGHT) {
                for (let i = STATE.particles.length - 1; i >= 0; i--) {
                    const p = STATE.particles[i];
                    if (mx >= p.x && mx < p.x + CONFIG.PARTICLE_SIZE &&
                        my >= p.y && my < p.y + CONFIG.PARTICLE_SIZE) {
                        highlightColor = p.baseColor;
                        break;
                    }
                }
            }
        }

        // 3. PARTICLES (Vẽ cát với hiệu ứng 3D)
        this.drawParticles(ctx, highlightColor);

        this.drawVortexes(ctx);
        this.drawFlyingParticles(ctx);
        this.drawEffects(ctx);
        this.drawDockContent(ctx);

        // 6. KHUNG VIỀN NEON
        
        this.drawDragOverlay(ctx);
        
    },
    drawFlashLayer(ctx) {
        if (!this.flashState.active) return;

        const elapsed = Date.now() - this.flashState.startTime;
        if (elapsed > this.flashState.duration) {
            this.flashState.active = false;
            return;
        }

        // Tính độ mờ dần theo thời gian (Linear fade out)
        const currentOpacity = this.flashState.opacity * (1 - elapsed / this.flashState.duration);

        ctx.save();
        // Sử dụng 'screen' hoặc 'lighter' để làm sáng nền đen một cách tự nhiên
        ctx.globalCompositeOperation = 'screen'; 
        ctx.fillStyle = this.flashState.color;
        ctx.globalAlpha = currentOpacity;
        
        // Chỉ vẽ flash trong vùng Gameplay
        ctx.fillRect(0, 0, CONFIG.BOARD_WIDTH, CONFIG.BOARD_HEIGHT);
        
        ctx.restore();
    },

    drawParticles(ctx, highlightColor) {
        const size = CONFIG.PARTICLE_SIZE;
        const bomb = STATE.bombPriming;

        for (let i = 0; i < STATE.particles.length; i++) {
            const p = STATE.particles[i];
            if (p.dead) continue;

            let drawX = p.x;
            let drawY = p.y;
            let drawSize = size;

            if (bomb) {
                const dx = p.x - bomb.x;
                const dy = p.y - bomb.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < CONFIG.BOMB_RADIUS * 1.2) {
                    const progress = bomb.tick / bomb.duration;
                    const shake = (Math.random() - 0.5) * 4 * progress;
                    drawX += shake; drawY += shake;
                    let scale = 1 + (0.5 * progress * (1 - dist / (CONFIG.BOMB_RADIUS * 1.5)));
                    if (scale < 1) scale = 1;
                    drawSize *= scale;
                    drawX -= (drawSize - size) / 2;
                    drawY -= (drawSize - size) / 2;
                }
            }

            ctx.fillStyle = p.color;
            ctx.fillRect(drawX, drawY, drawSize, drawSize);

            if (highlightColor && p.baseColor === highlightColor) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.fillRect(drawX, drawY, drawSize, drawSize);
            }
        }
    },
    draw3DPixel(ctx, x, y, size, color) {
        // 1. Vẽ màu nền
        ctx.fillStyle = color;
        ctx.fillRect(x, y, size, size);

        // Nếu size quá nhỏ (< 2px) thì không cần vẽ 3D cho đỡ nặng máy
        if (size < 2) return;

        // 2. Vẽ Highlight (Cạnh Trên và Trái - Màu trắng mờ)
        // Tạo cảm giác ánh sáng chiếu từ góc trên bên trái
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(x, y, size, size * 0.3); // Top edge
        ctx.fillRect(x, y, size * 0.3, size); // Left edge

        // 3. Vẽ Shadow (Cạnh Dưới và Phải - Màu đen mờ)
        // Tạo cảm giác bóng đổ
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x, y + size * 0.7, size, size * 0.3); // Bottom edge
        ctx.fillRect(x + size * 0.7, y, size * 0.3, size); // Right edge
    },

    drawFlyingParticles(ctx) {
        const pSize = CONFIG.PARTICLE_SIZE;
        for (let i = 0; i < STATE.flyingParticles.length; i++) {
            const p = STATE.flyingParticles[i];
            
            if (p.isVortexed) {
                // Hiệu ứng hạt bị hút: Tím + Thu nhỏ
                ctx.fillStyle = '#9d00ff';
                let scale = Math.min(1, Math.max(0, p.dist / 100)); 
                let drawSize = pSize * scale;
                let offset = (pSize - drawSize) / 2;
                ctx.fillRect(p.x + offset, p.y + offset, drawSize, drawSize);
            } else {
                // Hiệu ứng hạt bay thường
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, pSize, pSize);
            }
        }
    },

    drawVortexes(ctx) {
        for (const v of STATE.activeVortexes) {
            const radius = v.currentRadius;
            const gradient = ctx.createRadialGradient(v.x, v.y, 10, v.x, v.y, CONFIG.BOARD_WIDTH);
            gradient.addColorStop(0, 'rgba(0,0,0,1)');
            gradient.addColorStop(0.2, 'rgba(20,0,40,0.8)');
            gradient.addColorStop(0.5, 'rgba(157, 0, 255, 0.2)');
            gradient.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = gradient;
            ctx.beginPath(); ctx.arc(v.x, v.y, CONFIG.BOARD_WIDTH, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#000';
            ctx.beginPath(); ctx.arc(v.x, v.y, radius, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#9d00ff'; ctx.lineWidth = 2; ctx.stroke();
        }
    },

    drawEffects(ctx) {
        for (let i = STATE.activeEffects.length - 1; i >= 0; i--) {
            let e = STATE.activeEffects[i];
            if (e.type === 'shockwave') {
                ctx.beginPath(); ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255, 255, 255, ${e.life})`; ctx.lineWidth = 3; ctx.stroke();
            } else if (e.type === 'flash') {
                ctx.fillStyle = e.color; ctx.globalAlpha = e.life;
                ctx.beginPath(); ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2); ctx.fill();
                ctx.globalAlpha = 1.0;
            } else {
                let size = CONFIG.PARTICLE_SIZE * (0.5 + e.life);
                ctx.globalAlpha = e.life; ctx.fillStyle = e.color;
                ctx.fillRect(e.x, e.y, size, size); ctx.globalAlpha = 1.0;
            }
        }
    },

    drawDock(ctx) {
        const boardH = CONFIG.BOARD_HEIGHT || 480;
        const boardW = CONFIG.BOARD_WIDTH || 288;
        
        const grad = ctx.createLinearGradient(0, boardH, 0, this.height);
        grad.addColorStop(0, 'rgba(153, 69, 0, 1)');
        grad.addColorStop(1, 'rgba(136, 67, 3, 0.98)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, boardH, boardW, this.height - boardH);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, boardH); ctx.lineTo(boardW, boardH); ctx.stroke();

        // Gọi vẽ pieces với flag outline = true
        this.drawDockPieces(ctx, boardH, boardW);
        this.drawItems(ctx, boardH + 150, boardW);
    },

    drawDockPieces(ctx, boardH, boardW) {
        const slotW = boardW / 3;
        const piecesYStart = boardH + 10;
        const piecesHeight = 90;
        const yCenter = piecesYStart + piecesHeight / 2;

        for (let i = 0; i < 3; i++) {
            const cx = i * slotW + slotW / 2;
            
            // [UPDATE] VẼ Ô CHỨA (SLOT) CHO GẠCH
            // Tạo ô nổi bật để người chơi biết chỗ đặt gạch
            const slotBoxX = cx - slotW / 2 + 8;
            const slotBoxY = piecesYStart;
            const slotBoxW = slotW - 16;
            const slotBoxH = piecesHeight;

            // Nền slot tối hơn chút để tạo độ sâu
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            this.roundRect(ctx, slotBoxX, slotBoxY, slotBoxW, slotBoxH, 12);
            ctx.fill();

            // Viền slot sáng mờ
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Nếu có gạch, vẽ gạch vào giữa ô
            if (STATE.dockPieces && STATE.dockPieces[i]) {
                const piece = STATE.dockPieces[i];
                const scale = 0.8;
                const px = cx - (piece.width * scale) / 2;
                const py = yCenter - (piece.height * scale) / 2;
                
                // Vẽ gạch với hiệu ứng 3D
                this.drawPieceShape(ctx, piece, px, py, scale);
            }
        }
    },
    drawDockBackground(ctx) {
        // Nền Dock Gradient (Tím than tối)
        const boardH = CONFIG.BOARD_HEIGHT || 480;
        const grad = ctx.createLinearGradient(0, boardH, 0, this.height);
        grad.addColorStop(0, '#000000ff'); 
        grad.addColorStop(1, '#050505');
        
        ctx.fillStyle = grad;
        // Vẽ full màn hình trước, sau đó board đen sẽ đè lên phần trên
        ctx.fillRect(0, 0, this.width, this.height);
    },
    drawDockContent(ctx) {
        const boardH = CONFIG.BOARD_HEIGHT || 480;
        const boardW = CONFIG.BOARD_WIDTH || 288;

        // Đường kẻ phân cách Neon
        ctx.strokeStyle = 'rgba(255, 166, 0, 0.3)'; 
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, boardH); ctx.lineTo(boardW, boardH); ctx.stroke();

        this.drawDockPieces(ctx, boardH, boardW);
        this.drawItems(ctx, boardH + 150, boardW);
    },
    drawBoardFrame(ctx) {
        const boardW = CONFIG.BOARD_WIDTH;
        const boardH = CONFIG.BOARD_HEIGHT;
        const margin = 4;

        ctx.save();
        // Viền Neon Cyan dày
        ctx.strokeStyle = '#00F3FF'; 
        ctx.lineWidth = 6; 
        
        if (STATE.settings && STATE.settings.vfx) {
            ctx.shadowBlur = 15; 
            ctx.shadowColor = 'rgba(0, 243, 255, 0.5)';
        }

        // Vẽ khung bo tròn bao quanh vùng đen
        this.roundRect(ctx, margin, margin, boardW - margin*2, boardH - margin, 25);
        ctx.stroke();
        ctx.restore();
    },
    drawPieceShape(ctx, piece, ox, oy, scale = 1, outline = false) {
        const pSize = CONFIG.PARTICLE_SIZE;
        const size = pSize * scale;
        
        if (!piece.parts) return;
        
        // Vẽ phần màu nền (Fill) trước
        for (const p of piece.parts) {
            ctx.fillStyle = p.color;
            ctx.fillRect(ox + p.dx * scale, oy + p.dy * scale, size, size);
        }

        // Vẽ phần viền (Outline) đè lên nếu có yêu cầu
        if (outline) {
            ctx.lineWidth = 1; // Độ dày viền
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; // Viền trắng mờ
            
            for (const p of piece.parts) {
                // Vẽ khung chữ nhật rỗng bao quanh hạt cát
                ctx.strokeRect(ox + p.dx * scale, oy + p.dy * scale, size, size);
            }
        }
    },

    drawItems(ctx, y, boardW) {
        const slotW = boardW / 3;
        const icons = ['💣', '💧', '🌀'];
        const counts = [
            STATE.inventory?.bombs || 0,
            STATE.inventory?.erasers || 0,
            STATE.inventory?.vortex || 0
        ];
        const colors = ['#ff4d00', '#00f3ff', '#9d00ff'];

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        
        for(let i=0; i<3; i++) {
            const cx = i * slotW + slotW/2;
            ctx.fillStyle = 'rgba(255,255,255,0.05)';
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            this.roundRect(ctx, cx - 35, y - 35, 70, 70, 12);
            ctx.fill(); ctx.stroke();

            ctx.font = '30px Arial';
            ctx.fillStyle = colors[i];
            ctx.fillText(icons[i], cx, y - 10);
            
            ctx.font = 'bold 14px sans-serif';
            ctx.fillStyle = '#FFF';
            ctx.fillText(counts[i] > 99 ? '99+' : counts[i], cx, y + 20);
            
            const btnX = cx + 25;
            const btnY = y - 25;
            ctx.fillStyle = '#00ff41';
            ctx.beginPath(); ctx.arc(btnX, btnY, 10, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#000'; ctx.font = 'bold 14px Arial'; ctx.fillText('+', btnX, btnY + 1);
        }
    },

    drawDragOverlay(ctx) {
        if (STATE.draggingPiece) {
            const piece = STATE.draggingPiece;
            this.drawPieceShape(ctx, piece, piece.x, piece.y - 60, 1.1);
        }
        if (STATE.draggingItem) {
             const x = STATE.dragOffset?.currentX || 0;
             const y = STATE.dragOffset?.currentY || 0;
             const type = STATE.draggingItem;
             
             if (type === 'BOMB') {
                 ctx.fillStyle = 'rgba(255, 107, 107, 0.3)';
                 ctx.beginPath(); ctx.arc(x, y, CONFIG.BOMB_RADIUS, 0, Math.PI*2); ctx.fill();
                 ctx.strokeStyle = 'rgba(255, 107, 107, 0.5)'; 
                 ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(x, y, CONFIG.BLAST_RADIUS, 0, Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
             } 
             else if (type === 'VORTEX') {
                 ctx.fillStyle = 'rgba(157, 0, 255, 0.3)';
                 ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI*2); ctx.fill();
                 ctx.save(); ctx.translate(x, y); ctx.rotate(Date.now() / 100);
                 ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
                 for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.moveTo(10, 0); ctx.lineTo(30, 10); }
                 ctx.stroke(); ctx.restore();
             } 
             else if (type === 'ERASER') {
                 ctx.fillStyle = 'rgba(0, 243, 255, 0.3)';
                 ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI*2); ctx.fill();
             }
             
             ctx.font = '30px Arial'; ctx.fillStyle = '#FFF'; ctx.textAlign='center'; ctx.textBaseline='middle';
             ctx.fillText(type === 'BOMB' ? '💣' : (type === 'ERASER' ? '💧' : '🌀'), x, y);
        }
    },

    drawPieceShape(ctx, piece, ox, oy, scale = 1) {
        const pSize = CONFIG.PARTICLE_SIZE;
        const size = pSize * scale;
        if (!piece.parts) return;
        for (const p of piece.parts) {
            ctx.fillStyle = p.color;
            ctx.fillRect(ox + p.dx * scale, oy + p.dy * scale, size, size);
        }
    },

    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath(); 
        ctx.moveTo(x + radius, y); 
        ctx.lineTo(x + width - radius, y); 
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius); 
        ctx.lineTo(x + width, y + height - radius); 
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height); 
        ctx.lineTo(x + radius, y + height); 
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius); 
        ctx.lineTo(x, y + radius); 
        ctx.quadraticCurveTo(x, y, x + radius, y); 
        ctx.closePath();
    }
};