import { sound } from './audio.js';

const SETTINGS_KEY = 'defensor_estelar_settings';

export function setupSettings(state, player, onResetHighScore) {
    const settingsBtn = document.getElementById('settingsBtn');
    const openFromMenuBtn = document.getElementById('openSettingsFromMenuBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const toggleSoundBtn = document.getElementById('toggleSoundBtn');
    const fingerOffsetInput = document.getElementById('fingerOffsetInput');
    const offsetValue = document.getElementById('offsetValue');
    const resetScoreBtn = document.getElementById('resetScoreBtn');
    const modelButtons = document.querySelectorAll('.model-btn');
    const colorButtons = document.querySelectorAll('.color-btn');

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
        toggleSoundBtn.textContent = sound.muted ? 'Desligado' : 'Ligado';
        toggleSoundBtn.classList.toggle('active', !sound.muted);
    }

    function updateShipUI() {
        modelButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.model === player.model));
        colorButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.color === player.color));
    }

    updateSoundUI();
    updateShipUI();
    fingerOffsetInput.value = state.fingerOffset;
    offsetValue.textContent = `${state.fingerOffset}px`;

    function openModal(e) {
        if (e) e.stopPropagation();
        sound.init();
        state.paused = true;
        settingsModal.classList.remove('hidden');
    }

    // Abre pelo botão da tela inicial ou pelo botão da partida
    if (settingsBtn) settingsBtn.addEventListener('click', openModal);
    if (openFromMenuBtn) openFromMenuBtn.addEventListener('click', openModal);

    closeSettingsBtn.addEventListener('click', () => {
        state.paused = false;
        settingsModal.classList.add('hidden');
    });

    modelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            player.model = btn.dataset.model;
            updateShipUI();
            saveSettings();
        });
    });

    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            player.color = btn.dataset.color;
            updateShipUI();
            saveSettings();
        });
    });

    toggleSoundBtn.addEventListener('click', () => {
        sound.init();
        sound.muted = !sound.muted;
        updateSoundUI();
        saveSettings();
    });

    fingerOffsetInput.addEventListener('input', (e) => {
        state.fingerOffset = parseInt(e.target.value, 10);
        offsetValue.textContent = `${state.fingerOffset}px`;
        saveSettings();
    });

    resetScoreBtn.addEventListener('click', () => {
        onResetHighScore();
        const menuHighScore = document.getElementById('menuHighScore');
        if (menuHighScore) menuHighScore.textContent = '0';
        resetScoreBtn.textContent = 'Zerado!';
        setTimeout(() => { resetScoreBtn.textContent = 'Zerar'; }, 1200);
    });
}
