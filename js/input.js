import { sound } from './audio.js';

export function setupInputs(canvas, player, getGameState, onStart, onRestart, onSpecial) {
    const keys = {
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        KeyW: false, KeyS: false, KeyA: false, KeyD: false
    };

    function updateTarget(clientX, clientY, isTouch = false) {
        const state = getGameState();
        if (!state.started || state.gameOver || state.victory || state.paused) return;

        // No celular usa o recuo do dedo; no mouse aponta direto para o cursor
        const offset = isTouch ? (state.fingerOffset ?? 60) : 0;
        player.targetX = clientX;
        player.targetY = clientY - offset;
    }

    function handlePress(e, clientX, clientY, isTouch = false) {
        if (e.target !== canvas) return;

        sound.init();
        const state = getGameState();
        if (state.paused) return;

        if (!state.started) {
            onStart();
        } else if (state.gameOver || state.victory) {
            onRestart();
        }
        updateTarget(clientX, clientY, isTouch);
    }

    // --- TOQUE (CELULAR) ---
    canvas.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        handlePress(e, touch.clientX, touch.clientY, true);
    });

    canvas.addEventListener('touchmove', (e) => {
        if (getGameState().paused) return;
        e.preventDefault();
        const touch = e.touches[0];
        updateTarget(touch.clientX, touch.clientY, true);
    }, { passive: false });

    // --- MOUSE (COMPUTADOR) ---
    canvas.addEventListener('mousedown', (e) => {
        handlePress(e, e.clientX, e.clientY, false);
    });

    canvas.addEventListener('mousemove', (e) => {
        // No PC, a nave acompanha o mouse suavemente sem precisar segurar o botão
        updateTarget(e.clientX, e.clientY, false);
    });

    // --- TECLADO (COMPUTADOR) ---
    window.addEventListener('keydown', (e) => {
        if (e.code in keys) {
            keys[e.code] = true;
            e.preventDefault();
        }

        const state = getGameState();
        sound.init();

        // Espaço ou Enter: Inicia, Reinicia ou dispara o Tiro Especial
        if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            if (!state.started) {
                onStart();
            } else if (state.gameOver || state.victory) {
                onRestart();
            } else if (!state.paused && onSpecial) {
                onSpecial();
            }
        }

        // Tecla ESC abre/fecha o menu de configurações (Pause)
        if (e.code === 'Escape' && state.started && !state.gameOver && !state.victory) {
            const modal = document.getElementById('settingsModal');
            state.paused = !state.paused;
            if (modal) modal.classList.toggle('hidden', !state.paused);
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.code in keys) {
            keys[e.code] = false;
        }
    });

    // Função chamada a cada quadro para mover a nave pelas teclas
    return function updateKeyboardMovement(canvasWidth, canvasHeight) {
        const state = getGameState();
        if (!state.started || state.gameOver || state.victory || state.paused) return;

        const speed = 7.5;
        let moved = false;

        if (keys.ArrowLeft || keys.KeyA) { player.targetX -= speed; moved = true; }
        if (keys.ArrowRight || keys.KeyD) { player.targetX += speed; moved = true; }
        if (keys.ArrowUp || keys.KeyW) { player.targetY -= speed; moved = true; }
        if (keys.ArrowDown || keys.KeyS) { player.targetY += speed; moved = true; }

        if (moved) {
            player.targetX = Math.max(player.width / 2, Math.min(canvasWidth - player.width / 2, player.targetX));
            player.targetY = Math.max(player.height / 2, Math.min(canvasHeight - player.height / 2, player.targetY));
        }
    };
}
