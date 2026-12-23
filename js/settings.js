import { sound } from './audio.js';

const SETTINGS_KEY = 'defensor_estelar_settings';

export function setupSettings(state, player, onResetHighScore) {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const toggleSoundBtn = document.getElementById('toggleSoundBtn');
    const fingerOffsetInput = document.getElementById('fingerOffsetInput');
    const offsetValue = document.getElementById('offsetValue');
    const resetScoreBtn = document.getElementById('resetScoreBtn');
    const modelButtons = document.querySelectorAll('.model-btn');
    const colorButtons = document.querySelectorAll('.color-btn');

    // Carrega preferências salvas
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    sound.muted = saved.muted ?? false;
    state.fingerOffset = saved.fingerOffset ?? 60;
    player.model = saved.shipModel ?? 'interceptor';
    player.color = saved.shipColor ?? '#00d2ff';

    function saveSettings() {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({
            muted: sound.muted,
            fingerOffset: state.fingerOffset,
            shipModel: player.model,
            shipColor: player.color
        }));
    }

    function updateSoundUI() {
        if (sound.muted) {
            toggleSoundBtn.textContent = 'Desligado';
            toggleSoundBtn.classList.remove('active');
        } else {
            toggleSoundBtn.textContent = 'Ligado';
            toggleSoundBtn.classList.add('active');
        }
    }

    function updateShipUI() {
        modelButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.model === player.model);
        });
        colorButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === player.color);
        });
    }

    // Inicializa estado visual dos botões
    updateSoundUI();
    updateShipUI();
    fingerOffsetInput.value = state.fingerOffset;
    offsetValue.textContent = `${state.fingerOffset}px`;

    // Eventos de Seleção de Modelo
    modelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            player.model = btn.dataset.model;
            updateShipUI();
            saveSettings();
        });
    });

    // Eventos de Seleção de Cor
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            player.color = btn.dataset.color;
            updateShipUI();
            saveSettings();
        });
    });

    // Abrir / Fechar menu
    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.init();
        state.paused = true;
        settingsModal.classList.remove('hidden');
    });

    closeSettingsBtn.addEventListener('click', () => {
        state.paused = false;
        settingsModal.classList.add('hidden');
    });

    // Som
    toggleSoundBtn.addEventListener('click', () => {
        sound.init();
        sound.muted = !sound.muted;
        updateSoundUI();
        saveSettings();
    });

    // Distância do dedo
    fingerOffsetInput.addEventListener('input', (e) => {
        state.fingerOffset = parseInt(e.target.value, 10);
        offsetValue.textContent = `${state.fingerOffset}px`;
        saveSettings();
    });

    // Zerar recorde
    resetScoreBtn.addEventListener('click', () => {
        onResetHighScore();
        resetScoreBtn.textContent = 'Zerado!';
        setTimeout(() => {
            resetScoreBtn.textContent = 'Zerar';
        }, 1200);
    });
}
