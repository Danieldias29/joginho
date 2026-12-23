export class Player {
    constructor(canvasWidth, canvasHeight) {
        this.width = 40;
        this.height = 45;
        this.maxLives = 5;
        this.color = '#00d2ff';
        this.model = 'interceptor'; // 'interceptor', 'viper', 'heavy'
        this.reset(canvasWidth, canvasHeight);
    }

    reset(canvasWidth, canvasHeight) {
        this.x = canvasWidth / 2;
        this.y = canvasHeight - 100;
        this.targetX = this.x;
        this.targetY = this.y;
        this.lives = 3;
        this.hasShield = false;
        this.weaponLevel = 1;
        this.weaponTimer = 0;
        this.invulnerableTimer = 0;
    }

    update(canvasWidth, canvasHeight) {
        if (this.invulnerableTimer > 0) this.invulnerableTimer--;

        if (this.weaponTimer > 0) {
            this.weaponTimer--;
            if (this.weaponTimer <= 0) this.weaponLevel = 1;
        }

        this.x += (this.targetX - this.x) * 0.25;
        this.y += (this.targetY - this.y) * 0.25;

        this.x = Math.max(this.width / 2, Math.min(canvasWidth - this.width / 2, this.x));
        this.y = Math.max(this.height / 2, Math.min(canvasHeight - this.height / 2, this.y));
    }

    shoot(bullets) {
        const startY = this.y - this.height / 2;

        if (this.weaponLevel === 1) {
            bullets.push({ x: this.x, y: startY, vx: 0, vy: -10, radius: 4 });
        } else if (this.weaponLevel === 2) {
            bullets.push({ x: this.x - 12, y: startY + 5, vx: 0, vy: -10, radius: 4 });
            bullets.push({ x: this.x + 12, y: startY + 5, vx: 0, vy: -10, radius: 4 });
        } else {
            bullets.push({ x: this.x, y: startY, vx: 0, vy: -10, radius: 4 });
            bullets.push({ x: this.x - 10, y: startY + 5, vx: -1.8, vy: -9.8, radius: 4 });
            bullets.push({ x: this.x + 10, y: startY + 5, vx: 1.8, vy: -9.8, radius: 4 });
        }
    }

    takeDamage() {
        if (this.invulnerableTimer > 0) return false;

        if (this.hasShield) {
            this.hasShield = false;
            this.invulnerableTimer = 60;
            return false;
        }

        this.lives--;
        this.weaponLevel = 1;
        this.weaponTimer = 0;
        this.invulnerableTimer = 90;

        return this.lives <= 0;
    }

    draw(ctx, frameCount) {
        const isBlinking = this.invulnerableTimer > 0 && Math.floor(frameCount / 5) % 2 === 0;
        if (isBlinking) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Escudo protetor
        if (this.hasShield) {
            ctx.beginPath();
            ctx.arc(0, 0, this.height * 0.75, 0, Math.PI * 2);
            ctx.strokeStyle = '#2ec4b6';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = 'rgba(46, 196, 182, 0.2)';
            ctx.fill();
        }

        ctx.fillStyle = this.color;
        ctx.beginPath();

        if (this.model === 'viper') {
            // Modelo 2: Víbora (Asas pontudas e bico fino)
            ctx.moveTo(0, -this.height / 2 - 4);
            ctx.lineTo(this.width * 0.6, this.height / 2);
            ctx.lineTo(this.width * 0.2, this.height / 4);
            ctx.lineTo(0, this.height / 2);
            ctx.lineTo(-this.width * 0.2, this.height / 4);
            ctx.lineTo(-this.width * 0.6, this.height / 2);
        } else if (this.model === 'heavy') {
            // Modelo 3: Cruzador (Corpo robusto com asas duplas)
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(this.width * 0.35, -this.height * 0.1);
            ctx.lineTo(this.width * 0.65, this.height * 0.2);
            ctx.lineTo(this.width * 0.55, this.height / 2);
            ctx.lineTo(-this.width * 0.55, this.height / 2);
            ctx.lineTo(-this.width * 0.65, this.height * 0.2);
            ctx.lineTo(-this.width * 0.35, -this.height * 0.1);
        } else {
            // Modelo 1: Caça Clássico
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(this.width / 2, this.height / 2);
            ctx.lineTo(0, this.height / 3);
            ctx.lineTo(-this.width / 2, this.height / 2);
        }

        ctx.closePath();
        ctx.fill();

        // Detalhe da cabine (cockpit) no centro
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 5, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
