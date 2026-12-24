import { sound } from './audio.js';

export function setupInputs(canvas, player, getGameState, onStart, onRestart) {
        function updateTarget(clientX, clientY) {
        const state = getGameState();
        if (!state.started || state.gameOver || state.victory || state.paused) return;
        player.targetX = clientX;
        player.targetY = clientY - (state.fingerOffset ?? 60);
    }

    function handlePress(e, clientX, clientY) {
        if (e.target !== canvas) return;

        sound.init();
        const state = getGameState();
        if (state.paused) return;

        if (!state.started) {
            onStart();
        } else if (state.gameOver || state.victory) {
            onRestart();
        }
        updateTarget(clientX, clientY);
    }


    canvas.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        handlePress(e, touch.clientX, touch.clientY);
    });

    canvas.addEventListener('touchmove', (e) => {
        if (getGameState().paused) return;
        e.preventDefault();
        const touch = e.touches[0];
        updateTarget(touch.clientX, touch.clientY);
    }, { passive: false });

    canvas.addEventListener('mousedown', (e) => {
        handlePress(e, e.clientX, e.clientY);
    });

    canvas.addEventListener('mousemove', (e) => {
        if (e.buttons === 1) {
            updateTarget(e.clientX, e.clientY);
        }
    });
}

