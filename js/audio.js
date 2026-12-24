class SoundManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.bgmInterval = null;
        this.step = 0;
        this.isBossTheme = false;
    }

    // Inicializa e desbloqueia o áudio no primeiro toque
    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // --- TRILHA SONORA ESPACIAL EM LOOP ---
    startMusic() {
        this.init();
        if (this.bgmInterval) return;

        // Notas graves (linha de baixo) e notas agudas (arpejo espacial) em Hz
        const bassNormal = [110, 110, 130.81, 146.83, 98, 98, 130.81, 146.83];
        const leadNormal = [440, 523.25, 659.25, 523.25, 392, 493.88, 587.33, 493.88];

        // Tema mais tenso e rápido para batalhas contra Chefões
        const bassBoss = [82.41, 82.41, 98, 82.41, 87.31, 87.31, 110, 98];
        const leadBoss = [329.63, 392, 493.88, 659.25, 349.23, 440, 523.25, 698.46];

        this.bgmInterval = setInterval(() => {
            if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

            const now = this.ctx.currentTime;
            const bassNotes = this.isBossTheme ? bassBoss : bassNormal;
            const leadNotes = this.isBossTheme ? leadBoss : leadNormal;

            const bassFreq = bassNotes[this.step % bassNotes.length];
            const leadFreq = leadNotes[this.step % leadNotes.length];

            // 1. Sintetizador de Baixo (Pulso grave)
            const bassOsc = this.ctx.createOscillator();
            const bassGain = this.ctx.createGain();
            bassOsc.type = 'triangle';
            bassOsc.frequency.setValueAtTime(bassFreq, now);

            bassGain.gain.setValueAtTime(0.055, now);
            bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

            bassOsc.connect(bassGain);
            bassGain.connect(this.ctx.destination);
            bassOsc.start(now);
            bassOsc.stop(now + 0.22);

            // 2. Arpejo Espacial (Toca a cada 2 passos para não poluir)
            if (this.step % 2 === 0 || this.isBossTheme) {
                const leadOsc = this.ctx.createOscillator();
                const leadGain = this.ctx.createGain();
                leadOsc.type = 'sine';
                leadOsc.frequency.setValueAtTime(leadFreq, now);

                leadGain.gain.setValueAtTime(0.025, now);
                leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

                leadOsc.connect(leadGain);
                leadGain.connect(this.ctx.destination);
                leadOsc.start(now);
                leadOsc.stop(now + 0.18);
            }

            this.step++;
        }, 230); // Ritmo constante (230ms por nota)
    }

    stopMusic() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }

    setBossMusic(active) {
        this.isBossTheme = active;
    }

    // --- EFEITOS SONOROS (SFX) ---
    playShoot(weaponLevel = 1) {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = weaponLevel > 1 ? 'sawtooth' : 'square';
        const startFreq = weaponLevel > 1 ? 650 : 520;

        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);

        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.08);
    }

    playExplosion() {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const duration = 0.25;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(60, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playPowerUp() {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(660, now + 0.07);
        osc.frequency.setValueAtTime(880, now + 0.14);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    playHit() {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(45, now + 0.3);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
    }
        // Fanfarra de vitória ao zerar o jogo
    playVictory() {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // Dó, Mi, Sol, Dó agudo

        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const startTime = now + index * 0.14;
            const duration = index === notes.length - 1 ? 0.5 : 0.16;

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(0.15, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        });
    }
        // Som grave e potente do Tiro Especial
    playSpecial() {
        if (this.muted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.65);

        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.65);
    }


}

export const sound = new SoundManager();
