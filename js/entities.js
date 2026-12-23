export function createStars(count, width, height) {
    const stars = [];
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 3 + 1
        });
    }
    return stars;
}

export function updateAndDrawStars(ctx, stars, width, height) {
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > height) {
            star.y = 0;
            star.x = Math.random() * width;
        }
        ctx.globalAlpha = star.speed / 4;
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.globalAlpha = 1;
}

// Gera inimigos baseados nos tipos permitidos na fase atual
export function spawnEnemy(enemies, canvasWidth, levelData) {
    const allowedTypes = levelData.enemyTypes || ['basic'];
    const type = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    const mult = levelData.enemySpeedMultiplier || 1;

    if (type === 'zigzag') {
        const size = 32;
        enemies.push({
            type: 'zigzag',
            x: Math.random() * (canvasWidth - size * 2) + size,
            y: -size,
            size: size,
            speed: (Math.random() * 1.5 + 3.0) * mult,
            hp: 1,
            points: 15,
            hitFlash: 0,
            angle: Math.random() * Math.PI * 2,
            amplitude: 3.5 // Força do balanço lateral
        });
    } else if (type === 'tank') {
        const size = 48;
        enemies.push({
            type: 'tank',
            x: Math.random() * (canvasWidth - size) + size / 2,
            y: -size,
            size: size,
            speed: (Math.random() * 0.8 + 1.8) * mult, // Mais lento, porém resistente
            hp: 3, // Aguenta 3 tiros
            points: 30,
            hitFlash: 0
        });
    } else {
        // Inimigo comum (basic)
        const size = Math.random() * 16 + 26;
        enemies.push({
            type: 'basic',
            x: Math.random() * (canvasWidth - size) + size / 2,
            y: -size,
            size: size,
            speed: (Math.random() * 2 + 2.8) * mult,
            hp: 1,
            points: 10,
            hitFlash: 0
        });
    }
}

// Atualiza movimento especial de cada inimigo
export function updateEnemies(enemies, canvasWidth) {
    for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.hitFlash > 0) e.hitFlash--;

        e.y += e.speed;

        if (e.type === 'zigzag') {
            e.angle += 0.08;
            e.x += Math.cos(e.angle) * e.amplitude;
            // Mantém dentro das bordas da tela
            e.x = Math.max(e.size / 2, Math.min(canvasWidth - e.size / 2, e.x));
        }
    }
}

export function trySpawnPowerUp(powerUps, x, y) {
    if (Math.random() > 0.25) return;

    const rand = Math.random();
    let type = 'weapon';
    if (rand < 0.55) type = 'weapon';
    else if (rand < 0.85) type = 'shield';
    else type = 'life';

    powerUps.push({ x, y, radius: 14, speed: 2.5, type });
}

export function drawEntities(ctx, bullets, enemies, powerUps, weaponLevel) {
    // Tiros do jogador
    ctx.fillStyle = weaponLevel > 1 ? '#ff9f1c' : '#ffea00';
    bullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
    });

    // Inimigos com visuais distintos por tipo
    enemies.forEach(e => {
        ctx.save();
        ctx.translate(e.x, e.y);

        if (e.type === 'zigzag') {
            // Triângulo invertido amarelo/laranja (Batedor)
            ctx.fillStyle = '#ffbe0b';
            ctx.beginPath();
            ctx.moveTo(0, e.size / 2);
            ctx.lineTo(e.size / 2, -e.size / 2);
            ctx.lineTo(0, -e.size / 4);
            ctx.lineTo(-e.size / 2, -e.size / 2);
            ctx.closePath();
            ctx.fill();
        } else if (e.type === 'tank') {
            // Hexágono roxo blindado (pisca branco ao levar tiro)
            ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#8338ec';
            ctx.beginPath();
            const r = e.size / 2;
            for (let side = 0; side < 6; side++) {
                const a = (side * Math.PI) / 3;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (side === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#ff006e';
            ctx.stroke();
        } else {
            // Círculo vermelho padrão
            ctx.fillStyle = '#ff4b5c';
            ctx.beginPath();
            ctx.arc(0, 0, e.size / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    });

    // Power-Ups
    powerUps.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        if (p.type === 'weapon') ctx.fillStyle = '#ff9f1c';
        else if (p.type === 'shield') ctx.fillStyle = '#2ec4b6';
        else ctx.fillStyle = '#ff3366';

        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = p.type === 'weapon' ? 'W' : (p.type === 'shield' ? 'S' : '+');
        ctx.fillText(label, p.x, p.y);
    });
}
