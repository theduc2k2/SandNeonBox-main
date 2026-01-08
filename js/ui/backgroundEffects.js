/**
 * BACKGROUND EFFECTS - Sparkle Canvas Animation
 * Animated background sparkles for menu
 */

export class BackgroundEffects {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.sparkles = [];
        this.width = 0;
        this.height = 0;
        this.animationId = null;
    }
    
    /**
     * Initialize background effects
     */
    init() {
        if (!this.canvas || !this.ctx) return;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Create sparkles
        for (let i = 0; i < 40; i++) {
            this.sparkles.push(this.createSparkle());
        }
        
        this.animate();
    }
    
    /**
     * Resize canvas to match container
     */
    resize() {
        if (!this.canvas.parentElement) return;
        
        this.width = this.canvas.parentElement.offsetWidth;
        this.height = this.canvas.parentElement.offsetHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }
    
    /**
     * Create sparkle object
     */
    createSparkle() {
        const colors = ['#FFD93D', '#FF69B4', '#9D5CFF', '#5DADE2', '#52D681'];
        
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            size: Math.random() * 3 + 1,
            alpha: Math.random(),
            alphaSpeed: (Math.random() * 0.03 + 0.01) * (Math.random() > 0.5 ? 1 : -1),
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() * 0.02 - 0.01),
            color: colors[Math.floor(Math.random() * colors.length)]
        };
    }
    
    /**
     * Animate sparkles
     */
    animate() {
        if (!this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.sparkles.forEach(s => {
            // Update alpha
            s.alpha += s.alphaSpeed;
            if (s.alpha > 1 || s.alpha < 0.3) {
                s.alphaSpeed *= -1;
            }
            
            // Fall down slowly
            s.y += 0.3;
            if (s.y > this.height) {
                s.y = -10;
                s.x = Math.random() * this.width;
            }
            
            // Rotate
            s.rotation += s.rotationSpeed;
            
            // Draw sparkle
            this.ctx.save();
            this.ctx.translate(s.x, s.y);
            this.ctx.rotate(s.rotation);
            this.ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));
            
            // Draw diamond shape
            this.ctx.fillStyle = s.color;
            this.ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                const angle = (Math.PI / 2) * i;
                const x = Math.cos(angle) * s.size;
                const y = Math.sin(angle) * s.size;
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.closePath();
            this.ctx.fill();
            
            // Draw cross
            this.ctx.strokeStyle = s.color;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(-s.size * 1.5, 0);
            this.ctx.lineTo(s.size * 1.5, 0);
            this.ctx.moveTo(0, -s.size * 1.5);
            this.ctx.lineTo(0, s.size * 1.5);
            this.ctx.stroke();
            
            this.ctx.restore();
        });
        
        this.ctx.globalAlpha = 1.0;
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    /**
     * Stop animation
     */
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}