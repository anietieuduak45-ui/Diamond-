// ============================================
// AUDIO MANAGER
// ============================================

class AudioManager {
    constructor() {
        this.sounds = {};
        this.volume = 0.7;
        this.isMuted = false;
        this.backgroundMusicEnabled = true;

        this.initializeSounds();
        this.loadAudioSettings();
    }

    initializeSounds() {
        // Create audio context with Web Audio API
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Define sound effects as simple beeps/tones
        this.sounds = {
            spin: this.createSpinSound.bind(this),
            win: this.createWinSound.bind(this),
            jackpot: this.createJackpotSound.bind(this),
            tick: this.createTickSound.bind(this),
            error: this.createErrorSound.bind(this)
        };
    }

    // ============================================
    // SOUND GENERATORS (Web Audio API)
    // ============================================

    createSpinSound() {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.5);

        gain.gain.setValueAtTime(this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.start(now);
        osc.stop(now + 0.5);
    }

    createWinSound() {
        const now = this.audioContext.currentTime;
        const duration = 0.3;

        for (let i = 0; i < 3; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.frequency.value = 400 + (i * 100);
            gain.gain.setValueAtTime(this.volume, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration + i * 0.1);

            osc.start(now + i * 0.1);
            osc.stop(now + duration + i * 0.1);
        }
    }

    createJackpotSound() {
        const now = this.audioContext.currentTime;
        
        for (let i = 0; i < 5; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.frequency.value = 300 + (i * 150);
            gain.gain.setValueAtTime(this.volume, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4 + i * 0.08);

            osc.start(now + i * 0.08);
            osc.stop(now + 0.4 + i * 0.08);
        }
    }

    createTickSound() {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.frequency.value = 800;
        gain.gain.setValueAtTime(this.volume * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    createErrorSound() {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);

        gain.gain.setValueAtTime(this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        osc.start(now);
        osc.stop(now + 0.3);
    }

    // ============================================
    // PLAYBACK CONTROL
    // ============================================

    play(soundName) {
        if (this.isMuted) return;

        const soundGenerator = this.sounds[soundName];
        if (soundGenerator) {
            try {
                soundGenerator();
            } catch (e) {
                console.error('Error playing sound:', e);
            }
        }
    }

    setVolume(value) {
        this.volume = value / 100;
        localStorage.setItem('gameVolume', this.volume);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('gameMuted', this.isMuted);
        return this.isMuted;
    }

    // ============================================
    // SETTINGS PERSISTENCE
    // ============================================

    loadAudioSettings() {
        const saved = localStorage.getItem('gameVolume');
        if (saved) this.volume = parseFloat(saved);

        const muted = localStorage.getItem('gameMuted');
        if (muted) this.isMuted = muted === 'true';
    }
}

const audioManager = new AudioManager();