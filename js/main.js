import { Player } from './player.js';
import { setupInputs } from './input.js';
import { drawUI } from './ui.js';
import { sound } from './audio.js';
import { ParticleSystem } from './particles.js';
import { Boss } from './boss.js';
import {
    createStars,
    updateAndDrawStars,
    spawnEnemy,
    updateEnemies,
    trySpawnPowerUp,
    drawEntities
} from './entities.js';
import { setupSettings } from './settings.js';
import { getLevelConfig } from './levels.js';
import { BackgroundManager } from './background.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const STORAGE_KEY = 'defensor_estelar_highscore';
const savedHighScore = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);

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
    levelBannerTimer: 150
};

const player = new Player(canvas.width, canvas.height);
const particles = new ParticleSystem();
let bullets = [];
let enemies = [];
let powerUps = [];
let boss = null;
const background = new BackgroundManager(canvas.width, canvas.height);



function handleGameOver() {
    state.gameOver = true;
    sound.setBossMusic(false);
    if (state.score > state.highScore) {
        state.highScore = state.score;
        state.isNewRecord = true;
        localStorage.setItem(STORAGE_KEY, state.highScore.toString());
    }
}
function handleVictory() {
    state.victory = true;
    sound.setBossMusic(false);
    sound.playVictory();
    if (state.score > state.highScore) {
        state.highScore = state.score;
        state.isNewRecord = true;
        localStorage.setItem(STORAGE_KEY, state.highScore.toString());
    }
}

function resetGame() {
    state.score = 0;
    state.isNewRecord = false;
    state.gameOver = false;
    state.victory = false
    state.currentLevel = 1;
    state.levelData = getLevelConfig(1);
    state.levelKills = 0;
    state.bossActive = false;
    state.levelBannerTimer = 150;
    bullets = [];
    enemies = [];
    powerUps = [];
    boss = null;
    particles.clear();
    player.reset(canvas.width, canvas.height);
    background.setTheme(state.levelData.bgTheme);
    sound.setBossMusic(false);
}

const startScreen = document.getElementById('startScreen');
const playBtn = document.getElementById('playBtn');
const settingsBtn = document.getElementById('settingsBtn');
const menuHighScore = document.getElementById('menuHighScore');

if (menuHighScore) menuHighScore.textContent = state.highScore;


function startGame() {
    sound.init();
    sound.startMusic();
    state.started = true;
    startScreen.classList.add('hidden');
    settingsBtn.classList.remove('hidden');
}

playBtn.addEventListener('click', startGame);

// Agora sim chama setupInputs e setupSettings:
setupInputs(canvas, player, () => state, startGame, resetGame);
setupSettings(state, player, () => {
    state.highScore = 0;
    localStorage.setItem(STORAGE_KEY, '0');
});

function update() {
    state.frameCount++;

    if (!state.started || state.gameOver || state.victory || state.paused) return;

    player.update(canvas.width, canvas.height);
    particles.update();

    if (state.levelBannerTimer > 0) state.levelBannerTimer--;

    // Disparo automático
    if (state.frameCount % 12 === 0) {
        player.shoot(bullets);
        sound.playShoot(player.weaponLevel);
    }

    // Atualiza tiros do jogador
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < 0 || b.x < 0 || b.x > canvas.width) {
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

        if (p.y > canvas.height + p.radius) powerUps.splice(i, 1);
    }

    // Invoca o Chefão ao atingir a meta de abates da fase
    if (!boss && state.levelKills >= state.levelData.killsToBoss) {
        boss = new Boss(canvas.width, state.levelData);
        state.bossActive = true;
        sound.setBossMusic(true);
        enemies = [];
    }

    // --- LÓGICA DO CHEFÃO ---
    if (boss) {
        boss.update(canvas.width, state.frameCount, player);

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

                    state.score += 500; // Bônus por derrotar o chefão
                    state.bossActive = false;
                    boss = null;
                            
                    // Se derrotou o Chefão do Nível 4, zera o jogo!
                    if (state.currentLevel >= 4) {
                        handleVictory();
                    } else {
                        // Caso contrário, avança para a próxima fase normalmente
                        powerUps.push({ x: canvas.width / 2 - 25, y: 120, radius: 14, speed: 2.2, type: 'weapon' });
                        powerUps.push({ x: canvas.width / 2 + 25, y: 120, radius: 14, speed: 2.2, type: 'shield' });
                       
                        state.currentLevel++;
                        state.levelData = getLevelConfig(state.currentLevel);
                        background.setTheme(state.levelData.bgTheme);
                        state.levelKills = 0;
                        state.levelBannerTimer = 150;
                    }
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
            // 1. Passa o objeto state.levelData completo
            spawnEnemy(enemies, canvas.width, state.levelData);
        }

        // 2. Atualiza movimento vertical e zigue-zague
        updateEnemies(enemies, canvas.width);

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

                    // 3. Só destrói quando a vida (hp) zerar
                    if (enemy.hp <= 0) {
                        sound.playExplosion();
                        const blastColor = enemy.type === 'tank' ? '#8338ec' : (enemy.type === 'zigzag' ? '#ffbe0b' : '#ff4b5c');
                        particles.explode(enemy.x, enemy.y, blastColor, 16);
                        particles.explode(enemy.x, enemy.y, '#ffea00', 6);
                        trySpawnPowerUp(powerUps, enemy.x, enemy.y);
                        enemies.splice(i, 1);
                        state.score += enemy.points;
                        state.levelKills++;
                    } else {
                        // Faísca branca na blindagem do Tanque
                        particles.explode(bullet.x, bullet.y, '#ffffff', 5);
                    }
                    break;
                }
            }

            if (enemy && enemy.y > canvas.height + enemy.size) {
                enemies.splice(i, 1);            }

        }
    }
}
function draw() {
    background.updateAndDraw(ctx, state.levelData.bgColor, state.paused);

    if (state.started) {
        drawEntities(ctx, bullets, enemies, powerUps, player.weaponLevel);
        if (boss) boss.draw(ctx, canvas.width);
        particles.draw(ctx);
    }

    player.draw(ctx, state.frameCount);
    drawUI(ctx, canvas, state, player);
}


function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
