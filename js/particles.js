export class ParticleSystem {
    constructor(maxParticles = 120) {
        this.particles = [];
        this.maxParticles = maxParticles;
    }

    explode(x, y, color = '#ff4b5c', count = 14) {
        for (let i = 0; i < count; i++) {
            // Se atingir o limite, recicla a partícula mais antiga em vez de travar
            if (this.particles.length >= this.maxParticles) {
                this.particles.shift();
            }

            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4.5 + 1.5;

            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Math.random() * 4 + 2,
                color,
                alpha: 1,
                decay: Math.random() * 0.03 + 0.025
            });
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.95;
            p.vy *= 0.95;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        if (this.particles.length === 0) return;
        ctx.save();
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            // fillRect é muito mais leve que arc() para faíscas
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.restore();
    }

    clear() {
        this.particles = [];
    }
}
