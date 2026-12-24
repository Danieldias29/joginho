export class Boss {
    constructor(canvasWidth, levelConfig) {
        this.level = levelConfig.number;
        this.name = levelConfig.bossName || `CHEFÃO NÍVEL ${this.level}`;
        this.style = levelConfig.bossStyle || 'sentinel';

        this.width = this.style === 'colossus' ? 150 : 130;
        this.height = this.style === 'colossus' ? 95 : 80;
        this.x = canvasWidth / 2;
        this.y = -this.height;
        this.targetY = 120;

        this.maxHp = levelConfig.bossHp;
        this.hp = this.maxHp;

        // Velocidade lateral varia por estilo
        const baseSpeed = this.style === 'solar' ? 3.4 : (this.style === 'colossus' ? 1.6 : 2.3);
        this.vx = baseSpeed + (this.level * 0.2);

        this.hitFlash = 0;
        this.bullets = [];
        this.attackCount = 0;
    }

    update(canvasWidth, frameCount, player) {
        if (this.hitFlash > 0) this.hitFlash--;

        if (this.y < this.targetY) {
            this.y += 2;
        } else {
            this.x += this.vx;
            if (this.x - this.width / 2 < 15 || this.x + this.width / 2 > canvasWidth - 15) {
                this.vx *= -1;
            }
        }

        // Intervalo de ataque muda conforme o chefão
        const fireInterval = this.style === 'solar' ? 45 : (this.style === 'colossus' ? 85 : 65);

        if (this.y >= this.targetY && frameCount % fireInterval === 0) {
            this.shoot(player);
        }

        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.x += b.vx;
            b.y += b.vy;

            if (b.y > window.innerHeight + 30 || b.x < -30 || b.x > canvasWidth + 30 || b.y < -30) {
                this.bullets.splice(i, 1);
            }
        }
    }

    shoot(player) {
        this.attackCount++;
        const startY = this.y + this.height / 2;

        if (this.style === 'solar') {
            // ATAQUE 2 (Destruidor Solar): Rajada dupla rápida dos canhões laterais
            const speed = 7.2;
            this.bullets.push({ x: this.x - 38, y: startY - 10, vx: 0, vy: speed, radius: 6, color: '#ff9f1c' });
            this.bullets.push({ x: this.x + 38, y: startY - 10, vx: 0, vy: speed, radius: 6, color: '#ff9f1c' });

        } else if (this.style === 'colossus') {
            // ATAQUE 3 (Colosso Carmesim): Explosão circular de 8 tiros em todas as direções
            const count = 8;
            const speed = 4.6;
            for (let i = 0; i < count; i++) {
                const angle = (i * Math.PI * 2) / count + (this.attackCount * 0.2);
                this.bullets.push({
                    x: this.x,
                    y: this.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    radius: 7,
                    color: '#ff2a55'
                });
            }

        } else if (this.style === 'sovereign') {
            // ATAQUE 4 (Soberano Cósmico): Alterna entre leque de 5 tiros e tiro mirado no jogador
            if (this.attackCount % 2 === 0 && player) {
                const angleToPlayer = Math.atan2(player.y - startY, player.x - this.x);
                const speed = 6.8;
                this.bullets.push({
                    x: this.x,
                    y: startY,
                    vx: Math.cos(angleToPlayer) * speed,
                    vy: Math.sin(angleToPlayer) * speed,
                    radius: 8,
                    color: '#00f5d4'
                });
            } else {
                const angles = [-0.45, -0.22, 0, 0.22, 0.45];
                angles.forEach(angle => {
                    this.bullets.push({
                        x: this.x,
                        y: startY,
                        vx: Math.sin(angle) * 5.8,
                        vy: Math.cos(angle) * 5.8,
                        radius: 6,
                        color: '#00f5d4'
                    });
                });
            }

        } else {
            // ATAQUE 1 (Sentinela Orbital): Leque clássico de 3 projéteis
            const angles = [-0.28, 0, 0.28];
            angles.forEach(angle => {
                this.bullets.push({
                    x: this.x,
                    y: startY,
                    vx: Math.sin(angle) * 5.5,
                    vy: Math.cos(angle) * 5.5,
                    radius: 7,
                    color: '#ff007f'
                });
            });
        }
    }

    takeDamage(amount = 1) {
        this.hp -= amount;
        this.hitFlash = 4;
        return this.hp <= 0;
    }

    draw(ctx, canvasWidth) {
        // Desenha projéteis com a cor de cada chefão
        this.bullets.forEach(b => {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = b.color || '#ff007f';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        });

        ctx.save();
        ctx.translate(this.x, this.y);

        // Desenha o formato e cor específicos de cada Chefão
        if (this.style === 'solar') {
            // VISUAL 2: Destruidor Solar (Asas duplas pontudas laranja/ouro)
            ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : '#ff9f1c';
            ctx.beginPath();
            ctx.moveTo(0, this.height / 2 + 10);
            ctx.lineTo(this.width / 2, -this.height / 3);
            ctx.lineTo(this.width / 3, this.height / 3);
            ctx.lineTo(this.width * 0.2, -this.height / 2);
            ctx.lineTo(-this.width * 0.2, -this.height / 2);
            ctx.lineTo(-this.width / 3, this.height / 3);
            ctx.lineTo(-this.width / 2, -this.height / 3);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#ffea00';
            ctx.beginPath();
            ctx.arc(0, 5, 14, 0, Math.PI * 2);
            ctx.fill();

        } else if (this.style === 'colossus') {
            // VISUAL 3: Colosso Carmesim (Fortaleza hexagonal blindada vermelha)
            ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : '#c9184a';
            ctx.beginPath();
            ctx.moveTo(-this.width * 0.3, -this.height / 2);
            ctx.lineTo(this.width * 0.3, -this.height / 2);
            ctx.lineTo(this.width / 2, 0);
            ctx.lineTo(this.width * 0.35, this.height / 2);
            ctx.lineTo(-this.width * 0.35, this.height / 2);
            ctx.lineTo(-this.width / 2, 0);
            ctx.closePath();
            ctx.fill();

            ctx.lineWidth = 3;
            ctx.strokeStyle = '#ff758f';
            ctx.stroke();

            ctx.fillStyle = '#ffccd5';
            ctx.beginPath();
            ctx.arc(0, 0, 18, 0, Math.PI * 2);
            ctx.fill();

        } else if (this.style === 'sovereign') {
            // VISUAL 4: Soberano Cósmico (Nave alienígena em crescente esmeralda)
            ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : '#00bbf9';
            ctx.beginPath();
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(this.width / 2, this.height / 2);
            ctx.lineTo(this.width * 0.15, this.height * 0.15);
            ctx.lineTo(0, this.height * 0.4);
            ctx.lineTo(-this.width * 0.15, this.height * 0.15);
            ctx.lineTo(-this.width / 2, this.height / 2);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#00f5d4';
            ctx.beginPath();
            ctx.arc(0, -5, 15, 0, Math.PI * 2);
            ctx.fill();

        } else {
            // VISUAL 1: Sentinela Orbital (Clássico roxo)
            ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : '#9b5de5';
            ctx.beginPath();
            ctx.moveTo(-this.width / 2, -this.height / 3);
            ctx.lineTo(this.width / 2, -this.height / 3);
            ctx.lineTo(this.width / 3, this.height / 2);
            ctx.lineTo(0, this.height / 3);
            ctx.lineTo(-this.width / 3, this.height / 2);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#ff007f';
            ctx.beginPath();
            ctx.arc(0, 0, 16, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // Barra de vida do Chefão no topo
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
        ctx.fillText(this.name, canvasWidth / 2, barY - 5);
    }
}
