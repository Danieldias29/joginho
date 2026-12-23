export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    // Cria uma explosão em (x, y) com cor e quantidade definidas
    explode(x, y, color = '#ff4b5c', count = 16) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4.5 + 1.5;

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 1.5,
                color: color,
                alpha: 1,
                decay: Math.random() * 0.025 + 0.02 // Velocidade com que desaparece
            });
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.x += p.vx;
            p.y += p.vy;
            
            // Atrito leve para as faíscas desacelerarem no espaço
            p.vx *= 0.96;
            p.vy *= 0.96;
            
            // Diminui a opacidade aos poucos
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        ctx.save();
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    clear() {
        this.particles = [];
    }
}
