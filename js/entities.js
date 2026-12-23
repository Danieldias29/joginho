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

export function spawnEnemy(enemies, canvasWidth, speedMultiplier = 1) {
    const size = Math.random() * 20 + 25;
    enemies.push({
        x: Math.random() * (canvasWidth - size) + size / 2,
        y: -size,
        size: size,
        speed: (Math.random() * 2 + 2.8) * speedMultiplier
    });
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
    // Tiros
    ctx.fillStyle = weaponLevel > 1 ? '#ff9f1c' : '#ffea00';
    bullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
    });

    // Inimigos
    ctx.fillStyle = '#ff4b5c';
    enemies.forEach(e => {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size / 2, 0, Math.PI * 2);
        ctx.fill();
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
