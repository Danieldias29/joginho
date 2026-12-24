import { Player } from './player.js';
import { setupInputs } from './input.js';
import { drawUI } from './ui.js';
import { sound } from './audio.js';
import { ParticleSystem } from './particles.js';
import { Boss } from './boss.js';
import {
    spawnEnemy,
    updateEnemies,
    trySpawnPowerUp,
    drawEntities
} from './entities.js';
import { setupSettings } from './settings.js';
import { getLevelConfig } from './levels.js';
import { BackgroundManager } from './background.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });

const STORAGE_KEY = 'defensor_estelar_highscore';
const savedHighScore = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);

// Dimensões lógicas da tela (independente do zoom/DPR do celular)
let viewWidth = canvas.clientWidth || window.innerWidth;
let viewHeight = canvas.clientHeight || window.innerHeight;

const state = {
    started: false,
    paused: false,
    fingerOffset: 60,
    score: 0,
    highScore: savedHighScore,
    isNewRecord: false,
    gameOver: false,
    victory: false,
    frameCount: 0,
    currentLevel: 1,
    levelData: getLevelConfig(1),
    levelKills: 0,
    bossActive: false,
    levelBannerTimer: 150,
    specialCharge: 0,
    specialMax: 100,
    specialActiveTimer: 0
};

const background = new BackgroundManager(viewWidth, viewHeight);

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    viewWidth = canvas.clientWidth || window.innerWidth;
    viewHeight = canvas.clientHeight || window.innerHeight;

    canvas.width = viewWidth * dpr;
    canvas.height = viewHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    background.resize(viewWidth, viewHeight);
}
window.addEventListener('resize', resize);
resize();

const player = new Player(viewWidth, viewHeight);
const particles = new ParticleSystem();
let bullets = [];
let enemies = [];
let powerUps = [];
let boss = null;

// --- ELEMENTOS DE INTERFACE HTML ---
const startScreen = document.getElementById('startScreen');
const playBtn = document.getElementById('playBtn');
const settingsBtn = document.getElementById('settingsBtn');
const specialBtn = document.getElementById('specialBtn');
const menuHighScore = document.getElementById('menuHighScore');

if (menuHighScore) menuHighScore.textContent = state.highScore;

function saveHighScore() {
    if (state.score > state.highScore) {
        state.highScore = state.score;
        state.isNewRecord = true;
        localStorage.setItem(STORAGE_KEY, state.highScore.toString());
    }
}

function handleGameOver() {
    state.gameOver = true;
    state.specialActiveTimer = 0;
    if (specialBtn) specialBtn.classList.add('hidden');
    sound.setBossMusic(false);
    saveHighScore();
}

function handleVictory() {
    state.victory = true;
    state.specialActiveTimer = 0;
    if (specialBtn) specialBtn.classList.add('hidden');
    sound.setBossMusic(false);
    sound.playVictory();
    saveHighScore();
}

function advanceLevel() {
    if (state.currentLevel >= 20) {
        handleVictory();
        return;
    }

    powerUps.push({ x: viewWidth / 2 - 25, y: 120, radius: 14, speed: 2.2, type: 'weapon' });
    powerUps.push({ x: viewWidth / 2 + 25, y: 120, radius: 14, speed: 2.2, type: 'shield' });

    state.currentLevel++;
    state.levelData = getLevelConfig(state.currentLevel);
    background.setTheme(state.levelData.bgTheme);
    state.levelKills = 0;
    state.bossActive = false;
    state.levelBannerTimer = 150;
}

function resetGame() {
    state.score = 0;
    state.isNewRecord = false;
    state.gameOver = false;
    state.victory = false;
    state.currentLevel = 1;
    state.levelData = getLevelConfig(1);
    state.levelKills = 0;
    state.bossActive = false;
    state.levelBannerTimer = 150;
    state.specialCharge = 0;
    state.specialActiveTimer = 0;
    if (specialBtn) specialBtn.classList.add('hidden');

    bullets = [];
    enemies = [];
    powerUps = [];
    boss = null;
    particles.clear();
    player.reset(viewWidth, viewHeight);
    background.setTheme(state.levelData.bgTheme);
    sound.setBossMusic(false);
}

function startGame() {
    sound.init();
    sound.startMusic();
    state.started = true;
    startScreen.classList.add('hidden');
    settingsBtn.classList.remove('hidden');
}

function activateSpecial(e) {
    if (e) e.stopPropagation();
    if (state.specialCharge < state.specialMax || state.paused || state.gameOver || state.victory) return;

    state.specialCharge = 0;
    state.specialActiveTimer = 90;
    if (specialBtn) specialBtn.classList.add('hidden');
    sound.playSpecial();
    particles.explode(player.x, player.y - 20, '#ffea00', 25);
}

playBtn.addEventListener('click', startGame);
if (specialBtn) specialBtn.addEventListener('click', activateSpecial);

// Chamada única e no lugar certo (após todas as funções existirem)
const updateKeyboard = setupInputs(
    canvas,
    player,
    () => state,
    startGame,
    resetGame,
    activateSpecial
);

setupSettings(state, player, () => {
    state.highScore = 0;
    localStorage.setItem(STORAGE_KEY, '0');
});

function update() {
    state.frameCount++;

    if (!state.started || state.gameOver || state.victory || state.paused) return;

   if (typeof updateKeyboard === 'function') {
    updateKeyboard(viewWidth, viewHeight);
    }

    player.update(viewWidth, viewHeight);
    particles.update();

    if (state.levelBannerTimer > 0) state.levelBannerTimer--;

    // --- LÓGICA DO TIRO ESPECIAL (RAIO DE PLASMA) ---
    if (state.specialActiveTimer > 0) {
        state.specialActiveTimer--;
        const beamHalfWidth = 38;

        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            if (Math.abs(e.x - player.x) < beamHalfWidth + e.size / 2 && e.y < player.y) {
                sound.playExplosion();
                particles.explode(e.x, e.y, '#ffea00', 18);
                trySpawnPowerUp(powerUps, e.x, e.y);
                enemies.splice(i, 1);
                state.score += e.points;
                state.levelKills++;
            }
        }

        if (boss && state.frameCount % 4 === 0) {
            if (Math.abs(boss.x - player.x) < beamHalfWidth + boss.width / 2) {
                particles.explode(boss.x, boss.y + 20, '#ffea00', 6);
                if (boss.takeDamage(1)) {
                    sound.playExplosion();
                    sound.setBossMusic(false);
                    particles.explode(boss.x, boss.y, '#00f5d4', 50);
                    state.score += 500;
                    state.bossActive = false;
                    boss = null;
                    advanceLevel();
                }
            }
        }
    }

    // Disparo automático normal
    if (state.frameCount % 12 === 0) {
        player.shoot(bullets);
        sound.playShoot(player.weaponLevel);
    }

    // Atualiza tiros do jogador
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < 0 || b.x < 0 || b.x > viewWidth) {
            bullets.splice(i, 1);
        }
    }

    // Atualiza Power-Ups
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const p = powerUps[i];
        p.y += p.speed;

        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < player.width / 2 + p.radius) {
            if (p.type === 'weapon') {
                player.weaponLevel = Math.min(3, player.weaponLevel + 1);
                player.weaponTimer = 480;
                particles.explode(p.x, p.y, '#ff9f1c', 12);
            } else if (p.type === 'shield') {
                player.hasShield = true;
                particles.explode(p.x, p.y, '#2ec4b6', 12);
            } else if (p.type === 'life') {
                player.lives = Math.min(player.maxLives, player.lives + 1);
                particles.explode(p.x, p.y, '#ff3366', 12);
            }
            sound.playPowerUp();
            state.score += 25;
            powerUps.splice(i, 1);
            continue;
        }

        if (p.y > viewHeight + p.radius) powerUps.splice(i, 1);
    }

    // --- VERIFICA FIM DA ONDA DA FASE ---
    if (!boss && state.levelKills >= state.levelData.killsToBoss) {
        if (state.levelData.hasBoss) {
            boss = new Boss(viewWidth, state.levelData);
            state.bossActive = true;
            sound.setBossMusic(true);
            enemies = [];
        } else {
            sound.playPowerUp();
            enemies = [];
            advanceLevel();
        }
    }

    // --- LÓGICA DO CHEFÃO ---
    if (boss) {
        boss.update(viewWidth, state.frameCount, player);

        for (let j = bullets.length - 1; j >= 0; j--) {
            const b = bullets[j];
            if (
                b.x > boss.x - boss.width / 2 &&
                b.x < boss.x + boss.width / 2 &&
                b.y > boss.y - boss.height / 2 &&
                b.y < boss.y + boss.height / 2
            ) {
                bullets.splice(j, 1);
                particles.explode(b.x, b.y, '#ffea00', 5);

                if (boss.takeDamage(1)) {
                    sound.playExplosion();
                    sound.setBossMusic(false);
                    particles.explode(boss.x, boss.y, '#00f5d4', 50);
                    particles.explode(boss.x, boss.y, '#ffea00', 30);

                    state.score += 500;
                    state.bossActive = false;
                    boss = null;
                    advanceLevel();
                    break;
                }
            }
        }

        if (boss) {
            for (let k = boss.bullets.length - 1; k >= 0; k--) {
                const eb = boss.bullets[k];
                const dist = Math.hypot(player.x - eb.x, player.y - eb.y);
                if (dist < player.width / 2 + eb.radius) {
                    boss.bullets.splice(k, 1);
                    sound.playHit();

particles.explode(player.x, player.y, '#00d2ff', 22);
if (player.takeDamage()) handleGameOver();
}
}
const distBody = Math.hypot(player.x - boss.x, player.y - boss.y);
if (distBody < (player.width + boss.width) * 0.4) {
sound.playHit();
particles.explode(player.x, player.y, '#00d2ff', 22);
if (player.takeDamage()) handleGameOver();
}
}
} else {
// --- INIMIGOS COMUNS ---
if (state.frameCount % state.levelData.spawnRate === 0) {
spawnEnemy(enemies, viewWidth, state.levelData);
}
updateEnemies(enemies, viewWidth);
for (let i = enemies.length - 1; i >= 0; i--) {
const enemy = enemies[i];
const distPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
if (distPlayer < (player.width / 2 + enemy.size / 2) * 0.8) {
enemies.splice(i, 1);
sound.playHit();
particles.explode(player.x, player.y, '#00d2ff', 22);
if (player.takeDamage()) handleGameOver();
continue;
}
for (let j = bullets.length - 1; j >= 0; j--) {
const bullet = bullets[j];
const distBullet = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);
if (distBullet < enemy.size / 2 + bullet.radius) {
bullets.splice(j, 1);
enemy.hp--;
enemy.hitFlash = 4;
if (enemy.hp <= 0) {
sound.playExplosion();
const blastColor = enemy.type === 'tank' ? '#8338ec' : (enemy.type === 'zigzag' ? '#ffbe0b' : '#ff4b5c');
particles.explode(enemy.x, enemy.y, blastColor, 16);
particles.explode(enemy.x, enemy.y, '#ffea00', 6);
trySpawnPowerUp(powerUps, enemy.x, enemy.y);
enemies.splice(i, 1);
state.score += enemy.points;
state.levelKills++;
if (state.specialCharge < state.specialMax) {
state.specialCharge = Math.min(state.specialMax, state.specialCharge + 10);
if (state.specialCharge >= state.specialMax && specialBtn) {
specialBtn.classList.remove('hidden');
}
}
} else {
particles.explode(bullet.x, bullet.y, '#ffffff', 5);
}
break;
}
}
if (enemy && enemy.y > viewHeight + enemy.size) {
enemies.splice(i, 1);
}
}
}
}
function draw() {
background.updateAndDraw(ctx, state.levelData.bgColor, state.paused);
if (state.started) {
drawEntities(ctx, bullets, enemies, powerUps, player.weaponLevel);
if (boss) boss.draw(ctx, viewWidth);
particles.draw(ctx);
}
if (state.specialActiveTimer > 0) {
const beamWidth = 64 + Math.sin(state.frameCount * 0.8) * 12;
ctx.save();
ctx.fillStyle = 'rgba(255, 234, 0, 0.35)';
ctx.fillRect(player.x - beamWidth / 2, 0, beamWidth, player.y);
ctx.fillStyle = '#ffffff';
ctx.fillRect(player.x - beamWidth * 0.22, 0, beamWidth * 0.44, player.y);
ctx.restore();
}
player.draw(ctx, state.frameCount);
// Passa o objeto lógico { width: viewWidth, height: viewHeight } para a UI
drawUI(ctx, { width: viewWidth, height: viewHeight }, state, player);
}
// Pausa automaticamente ao minimizar ou trocar de aba
document.addEventListener('visibilitychange', () => {
if (document.hidden && state.started && !state.gameOver && !state.victory) {
state.paused = true;
const settingsModal = document.getElementById('settingsModal');
if (settingsModal) settingsModal.classList.remove('hidden');
}
});
function gameLoop() {
update();
draw();
requestAnimationFrame(gameLoop);
}
gameLoop();

