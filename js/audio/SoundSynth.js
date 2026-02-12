export class SoundSynth {
    constructor(ctx, destination) {
        this.ctx = ctx;
        this.dest = destination;
    }

    // Windows XP error chime - two descending tones
    playXPError() {
        const now = this.ctx.currentTime;

        // First tone: C5 (523Hz)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'square';
        osc1.frequency.value = 523;
        gain1.gain.setValueAtTime(0.15, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc1.connect(gain1);
        gain1.connect(this.dest);
        osc1.start(now);
        osc1.stop(now + 0.12);

        // Second tone: G4 (392Hz)
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'square';
        osc2.frequency.value = 392;
        gain2.gain.setValueAtTime(0, now + 0.1);
        gain2.gain.linearRampToValueAtTime(0.15, now + 0.12);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc2.connect(gain2);
        gain2.connect(this.dest);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.3);
    }

    // Satisfying click/dismiss
    playDismiss() {
        const now = this.ctx.currentTime;
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.03, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.15));
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 4000;
        filter.Q.value = 2;

        const gain = this.ctx.createGain();
        gain.gain.value = 0.2;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.dest);
        source.start(now);
    }

    // Quick click sound
    playClick() {
        const now = this.ctx.currentTime;
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.015, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.1));
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.1;
        source.connect(gain);
        gain.connect(this.dest);
        source.start(now);
    }

    // Popup appearing - rising tone
    playPopupAppear() {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2000;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.dest);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Edge hit / iframe grow - low thud + crack
    playEdgeHit() {
        const now = this.ctx.currentTime;

        // Low thud
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.3);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(this.dest);
        osc.start(now);
        osc.stop(now + 0.3);

        // Crack noise
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.08));
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.value = 0.12;
        const hipass = this.ctx.createBiquadFilter();
        hipass.type = 'highpass';
        hipass.frequency.value = 3000;
        source.connect(hipass);
        hipass.connect(noiseGain);
        noiseGain.connect(this.dest);
        source.start(now + 0.02);
    }

    // Simplified dial-up modem sounds
    playDialup() {
        const now = this.ctx.currentTime;

        // Initial tone
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 1000;
        gain1.gain.setValueAtTime(0.1, now);
        gain1.gain.setValueAtTime(0.1, now + 1.5);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        osc1.connect(gain1);
        gain1.connect(this.dest);
        osc1.start(now);
        osc1.stop(now + 2.0);

        // Frequency sweep (the classic screech)
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(300, now + 1.8);
        osc2.frequency.linearRampToValueAtTime(2800, now + 3.5);
        osc2.frequency.linearRampToValueAtTime(1200, now + 4.0);
        gain2.gain.setValueAtTime(0, now + 1.8);
        gain2.gain.linearRampToValueAtTime(0.08, now + 2.0);
        gain2.gain.setValueAtTime(0.08, now + 3.5);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 4.5);

        const filter2 = this.ctx.createBiquadFilter();
        filter2.type = 'bandpass';
        filter2.frequency.value = 1500;
        filter2.Q.value = 3;

        osc2.connect(filter2);
        filter2.connect(gain2);
        gain2.connect(this.dest);
        osc2.start(now + 1.8);
        osc2.stop(now + 4.5);

        // Static/noise burst
        const noiseLength = this.ctx.sampleRate * 1.5;
        const buffer = this.ctx.createBuffer(1, noiseLength, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < noiseLength; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.5;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0, now + 4.0);
        noiseGain.gain.linearRampToValueAtTime(0.06, now + 4.2);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 5.5);
        const noiseFilt = this.ctx.createBiquadFilter();
        noiseFilt.type = 'bandpass';
        noiseFilt.frequency.value = 2000;
        noiseFilt.Q.value = 1;
        noise.connect(noiseFilt);
        noiseFilt.connect(noiseGain);
        noiseGain.connect(this.dest);
        noise.start(now + 4.0);
    }

    // Heartbeat - low sine pulse
    playHeartbeat() {
        const now = this.ctx.currentTime;

        // Double thump (lub-dub)
        for (let i = 0; i < 2; i++) {
            const offset = i * 0.15;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = i === 0 ? 55 : 45;
            gain.gain.setValueAtTime(0, now + offset);
            gain.gain.linearRampToValueAtTime(i === 0 ? 0.15 : 0.1, now + offset + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
            osc.connect(gain);
            gain.connect(this.dest);
            osc.start(now + offset);
            osc.stop(now + offset + 0.15);
        }
    }

    // Breakout - glass shatter + bass + dissonant chord
    playBreakout() {
        const now = this.ctx.currentTime;

        // Glass shatter (noise through highpass with long decay)
        const shatterLen = this.ctx.sampleRate * 1.5;
        const buffer = this.ctx.createBuffer(1, shatterLen, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < shatterLen; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (shatterLen * 0.3));
        }
        const shatter = this.ctx.createBufferSource();
        shatter.buffer = buffer;
        const hipass = this.ctx.createBiquadFilter();
        hipass.type = 'highpass';
        hipass.frequency.value = 4000;
        const shatterGain = this.ctx.createGain();
        shatterGain.gain.value = 0.25;
        shatter.connect(hipass);
        hipass.connect(shatterGain);
        shatterGain.connect(this.dest);
        shatter.start(now);

        // Deep bass rumble
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.value = 35;
        bassGain.gain.setValueAtTime(0.3, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
        bass.connect(bassGain);
        bassGain.connect(this.dest);
        bass.start(now);
        bass.stop(now + 2.5);

        // Dissonant chord (stacked tritones)
        const freqs = [110, 155.6, 220, 311.1]; // A2, Eb3, A3, Eb4 (tritones)
        for (const freq of freqs) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.06, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
            osc.connect(gain);
            gain.connect(this.dest);
            osc.start(now + 0.1);
            osc.stop(now + 2.0);
        }
    }

    // Game over cacophony
    playGameOver() {
        // Stagger multiple XP error sounds
        for (let i = 0; i < 8; i++) {
            setTimeout(() => this.playXPError(), i * 200 + Math.random() * 150);
        }

        // Fading dial-up fragments
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.linearRampToValueAtTime(200, now + 3.0);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.dest);
        osc.start(now);
        osc.stop(now + 3.0);
    }

    // Phase transition sting
    playPhaseUp() {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(this.dest);
        osc.start(now);
        osc.stop(now + 0.5);
    }
}
