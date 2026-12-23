export class Boss {
    constructor(canvasWidth, levelConfig) {
        this.level = levelConfig.number;
        this.width = 130;
        this.height = 80;
        this.x = canvasWidth / 2;
        this.y = -this.height;
        this.targetY = 120; // Posição onde ele estaciona no topo
        
        // Vida aumenta a cada chefão derrotado
        this.maxHp = levelConfig.bossHp;
        this.hp = this.maxHp;
        
        this.vx = 2.2 + (this.level  * 0.3);
        this.hitFlash = 0; // Pisca em branco quando leva tiro
        this.bullets = [];
    }

    update(canvasWidth, frameCount) {
        if (this.hitFlash > 0) this.hitFlash--;

        // Entra descendo suavemente até o topo da tela
        if (this.y < this.targetY) {
            this.y += 2;
        } else {
            // Move-se de um lado para o outro
            this.x += this.vx;
            if (this.x - this.width / 2 < 15 || this.x + this.width / 2 > canvasWidth - 15) {
                this.vx *= -1;
            }
        }

        // Atira em leque contra o jogador a cada 65 frames
        if (this.y >= this.targetY && frameCount % 65 === 0) {
            this.shoot();
        }

        // Atualiza os tiros do chefão
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.x += b.vx;
            b.y += b.vy;

            if (b.y > window.innerHeight + 20 || b.x < -20 || b.x > canvasWidth + 20) {
                this.bullets.splice(i, 1);
            }
        }
    }

    shoot() {
        const startY = this.y + this.height / 2;
        // Dispara 3 projéteis em leque
        const angles = [-0.28, 0, 0.28];
        const speed = 5.5;

        angles.forEach(angle => {
            this.bullets.push({
                x: this.x,
                y: startY,
                vx: Math.sin(angle) * speed,
                vy: Math.cos(angle) * speed,
                radius: 7
            });
        });
    }

    takeDamage(amount = 1) {
        this.hp -= amount;
        this.hitFlash = 4;
        return this.hp <= 0;
    }

    draw(ctx, canvasWidth) {
        // Desenha os tiros do chefão (esferas roxas/magenta)
        this.bullets.forEach(b => {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#ff007f';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        });

        // Desenha a nave gigante do Chefão
        ctx.save();
        ctx.translate(this.x, this.y);

        ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : '#9b5de5';
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, -this.height / 3);
        ctx.lineTo(this.width / 2, -this.height / 3);
        ctx.lineTo(this.width / 3, this.height / 2);
        ctx.lineTo(0, this.height / 3);
        ctx.lineTo(-this.width / 3, this.height / 2);
        ctx.closePath();
        ctx.fill();

        // Núcleo brilhante central
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Barra de vida do Chefão no topo da tela
        const barWidth = Math.min(280, canvasWidth - 40);
        const barHeight = 12;
        const barX = (canvasWidth - barWidth) / 2;
        const barY = 68;
        const hpRatio = Math.max(0, this.hp / this.maxHp);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = '#ff007f';
        ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`CHEFÃO NÍVEL ${this.level}`, canvasWidth / 2, barY - 5);
    }
}
