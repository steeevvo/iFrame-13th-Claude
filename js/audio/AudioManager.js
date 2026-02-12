import { SoundSynth } from './SoundSynth.js';

export class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.synth = null;
        this.initialized = false;
        this.heartbeatInterval = null;
        this.heartbeatBPM = 60;
    }

    init() {
        if (this.initialized) return;

        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.6;
        this.masterGain.connect(this.ctx.destination);

        this.synth = new SoundSynth(this.ctx, this.masterGain);
        this.initialized = true;
    }

    play(soundName) {
        if (!this.initialized || !this.synth) return;

        // Resume context if suspended (browser policy)
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        switch (soundName) {
            case 'xpError':
                this.synth.playXPError();
                break;
            case 'dismiss':
                this.synth.playDismiss();
                break;
            case 'popupAppear':
                this.synth.playPopupAppear();
                break;
            case 'edgeHit':
                this.synth.playEdgeHit();
                break;
            case 'dialup':
                this.synth.playDialup();
                break;
            case 'breakout':
                this.synth.playBreakout();
                break;
            case 'gameOver':
                this.synth.playGameOver();
                break;
            case 'click':
                this.synth.playClick();
                break;
            case 'phaseUp':
                this.synth.playPhaseUp();
                break;
        }
    }

    startHeartbeat() {
        this.stopHeartbeat();
        this.heartbeatLoop();
    }

    heartbeatLoop() {
        if (!this.initialized) return;

        this.synth.playHeartbeat();

        const interval = 60000 / this.heartbeatBPM;
        this.heartbeatInterval = setTimeout(() => this.heartbeatLoop(), interval);
    }

    setHeartbeatBPM(bpm) {
        this.heartbeatBPM = Math.min(Math.max(bpm, 40), 200);
    }

    stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearTimeout(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    setVolume(value) {
        if (this.masterGain) {
            this.masterGain.gain.value = Math.min(Math.max(value, 0), 1);
        }
    }
}
