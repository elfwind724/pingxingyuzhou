
class AudioEngine {
    private ctx: AudioContext | null = null;
    private lowPassFilter: BiquadFilterNode | null = null;
    private gainNode: GainNode | null = null;

    // Engine Synth (FM Synthesis)
    private carrierOsc: OscillatorNode | null = null;
    private modulatorOsc: OscillatorNode | null = null;
    private modGain: GainNode | null = null;
    private engineGain: GainNode | null = null;

    private noiseNode: AudioBufferSourceNode | null = null;

    // Radio
    private radioElement: HTMLAudioElement | null = null;
    private radioSourceNode: MediaElementAudioSourceNode | null = null;
    private radioGain: GainNode | null = null;
    private analyser: AnalyserNode | null = null;
    private dataArray: Uint8Array | null = null;

    // Environmental Ambience (Rain/Wind)
    private envNoiseNode: AudioBufferSourceNode | null = null;
    private envFilter: BiquadFilterNode | null = null;
    private envGain: GainNode | null = null;

    // State Cache
    private currentWeatherCode: number = 0;
    private pendingRadioVolume: number = 0.5;
    private isRadioOn: boolean = false;

    public async init() {
        if (this.ctx) return;

        // Cross-browser support
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();

        this.setupMasterChain();
        this.initEngineSynth();
        this.startWhiteNoise(); // Tape hiss / Road noise
        this.initRadio();
        this.initAmbiance(); // Weather SFX

        // Apply cached states
        this.setWeatherAmbiance(this.currentWeatherCode);
        this.setRadioVolume(this.pendingRadioVolume);
    }

    // Phase 5.3: iOS Audio Unlocker
    public async resume() {
        if (!this.ctx) await this.init();

        if (this.ctx && this.ctx.state === 'suspended') {
            await this.ctx.resume();
            const buffer = this.ctx.createBuffer(1, 1, 22050);
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(this.ctx.destination);
            source.start(0);
        }

        // Resume radio if needed (iOS sometimes pauses elements)
        if (this.radioElement && !this.radioElement.paused) {
            this.radioElement.play().catch(() => { });
        }
    }

    private setupMasterChain() {
        if (!this.ctx) return;
        this.lowPassFilter = this.ctx.createBiquadFilter();
        this.lowPassFilter.type = 'lowpass';
        this.lowPassFilter.frequency.value = 400;
        this.lowPassFilter.Q.value = 1;

        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = 0.3;

        this.lowPassFilter.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);
    }

    private initEngineSynth() {
        if (!this.ctx || !this.lowPassFilter) return;

        this.carrierOsc = this.ctx.createOscillator();
        this.carrierOsc.type = 'sawtooth';
        this.carrierOsc.frequency.value = 60;

        this.modulatorOsc = this.ctx.createOscillator();
        this.modulatorOsc.type = 'sine';
        this.modulatorOsc.frequency.value = 30;

        this.modGain = this.ctx.createGain();
        this.modGain.gain.value = 50;

        this.modulatorOsc.connect(this.modGain);
        this.modGain.connect(this.carrierOsc.frequency);

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.05;

        this.carrierOsc.connect(this.engineGain);
        this.engineGain.connect(this.lowPassFilter);

        this.carrierOsc.start();
        this.modulatorOsc.start();
    }

    private initRadio() {
        if (!this.ctx || !this.lowPassFilter) return;

        this.radioElement = new Audio();
        this.radioElement.crossOrigin = "anonymous";
        this.radioElement.loop = true;

        this.radioSourceNode = this.ctx.createMediaElementSource(this.radioElement);
        this.radioGain = this.ctx.createGain();
        this.radioGain.gain.value = this.pendingRadioVolume;

        // Analyser Setup
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64; // Low res for performance
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

        this.radioSourceNode.connect(this.radioGain);
        this.radioGain.connect(this.analyser);
        this.analyser.connect(this.lowPassFilter);
    }

    private initAmbiance() {
        if (!this.ctx || !this.lowPassFilter) return;

        // Create "Pink Noise" approx buffer for better environmental texture
        const bufferSize = 2 * this.ctx.sampleRate;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        let b0, b1, b2, b3, b4, b5, b6;
        b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11; // Auto-normalize pink noise
            b6 = white * 0.115926;
        }

        this.envNoiseNode = this.ctx.createBufferSource();
        this.envNoiseNode.buffer = buffer;
        this.envNoiseNode.loop = true;

        this.envFilter = this.ctx.createBiquadFilter();
        this.envFilter.type = 'lowpass'; // Will change based on weather
        this.envFilter.frequency.value = 500;

        this.envGain = this.ctx.createGain();
        this.envGain.gain.value = 0; // Start silent

        this.envNoiseNode.connect(this.envFilter);
        this.envFilter.connect(this.envGain);
        // Connect to LowPass so it gets muffled when inside car
        this.envGain.connect(this.lowPassFilter);

        this.envNoiseNode.start();
    }

    public setRadioVolume(volume: number) {
        this.pendingRadioVolume = Math.max(0, Math.min(1, volume));

        if (this.ctx && this.radioGain) {
            const t = this.ctx.currentTime;
            this.radioGain.gain.cancelScheduledValues(t);
            this.radioGain.gain.linearRampToValueAtTime(this.pendingRadioVolume, t + 0.1);
        }
    }

    public setWeatherAmbiance(code: number) {
        this.currentWeatherCode = code;

        if (!this.ctx || !this.envGain || !this.envFilter) return;
        const t = this.ctx.currentTime;

        // 0-3: Clear/Cloudy (Silent or very faint wind)
        // 50-67: Rain (Bandpass, sharp)
        // 71-77: Snow (Lowpass, rumble)
        // 95+: Storm (Mixed)

        this.envGain.gain.cancelScheduledValues(t);
        this.envFilter.frequency.cancelScheduledValues(t);

        if (code < 48 && code !== 45) {
            // Clear - Silent
            this.envGain.gain.linearRampToValueAtTime(0, t + 2);
        } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
            // Rain - Higher pitch noise
            this.envFilter.type = 'bandpass';
            this.envFilter.frequency.linearRampToValueAtTime(800, t + 1);
            this.envFilter.Q.value = 1;
            const vol = (code >= 63 || code === 82) ? 0.4 : 0.2; // Heavy rain vs Light
            this.envGain.gain.linearRampToValueAtTime(vol, t + 2);
        } else if (code >= 71 || code === 85 || code === 86) {
            // Snow/Wind - Low rumble
            this.envFilter.type = 'lowpass';
            this.envFilter.frequency.linearRampToValueAtTime(200, t + 1);
            this.envFilter.Q.value = 0.5;
            this.envGain.gain.linearRampToValueAtTime(0.3, t + 2);
        } else if (code >= 95) {
            // Storm - Loud, mid-range wind/rain mix
            this.envFilter.type = 'lowpass';
            this.envFilter.frequency.linearRampToValueAtTime(600, t + 1);
            this.envFilter.Q.value = 1;
            this.envGain.gain.linearRampToValueAtTime(0.5, t + 2);
        } else {
            // Default Fog/Mist - Silent
            this.envGain.gain.linearRampToValueAtTime(0, t + 2);
        }
    }

    public playRadio(url: string) {
        if (!this.radioElement) return;
        this.isRadioOn = true;
        this.radioElement.src = url;
        this.radioElement.play().catch(e => console.error("Radio play failed", e));
    }

    public startGenerativeRadio() {
        // Replaced by Static Noise in future updates, currently does nothing as we prefer local MP3
        this.isRadioOn = true;
        if (this.radioElement) {
            // Stop current track
            this.radioElement.pause();
        }
    }

    public stopRadio() {
        this.isRadioOn = false;
        if (this.radioElement) {
            this.radioElement.pause();
        }
    }

    public getAudioEnergy(): number {
        if (!this.analyser || !this.dataArray || !this.isRadioOn) return 0;

        this.analyser.getByteFrequencyData(this.dataArray);

        // Calculate average of lower frequencies (Bass)
        let sum = 0;
        // Bin count is 32 (half of 64). We take first 8 for bass.
        const bands = 8;
        for (let i = 0; i < bands; i++) {
            sum += this.dataArray[i];
        }
        return (sum / bands) / 255;
    }

    public updateEngineRPM(speedKmh: number) {
        if (!this.ctx || !this.carrierOsc || !this.modulatorOsc || !this.engineGain) return;
        if (this.ctx.state === 'suspended') return; // Optimisation

        const baseFreq = 60 + (speedKmh * 2.5);
        const now = this.ctx.currentTime;

        this.carrierOsc.frequency.linearRampToValueAtTime(baseFreq, now + 0.1);
        this.modulatorOsc.frequency.linearRampToValueAtTime(baseFreq * 0.5, now + 0.1);

        const targetVol = 0.05 + (Math.min(speedKmh, 100) / 100) * 0.1;
        this.engineGain.gain.linearRampToValueAtTime(targetVol, now + 0.1);
    }

    private startWhiteNoise() {
        if (!this.ctx || !this.lowPassFilter) return;

        const bufferSize = 2 * this.ctx.sampleRate;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.noiseNode = this.ctx.createBufferSource();
        this.noiseNode.buffer = buffer;
        this.noiseNode.loop = true;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.value = 0.02;

        this.noiseNode.connect(noiseGain);
        noiseGain.connect(this.lowPassFilter);
        this.noiseNode.start();
    }

    public setMode(isInside: boolean) {
        if (!this.ctx || !this.lowPassFilter) return;
        const targetFreq = isInside ? 450 : 18000;
        const now = this.ctx.currentTime;
        this.lowPassFilter.frequency.cancelScheduledValues(now);
        this.lowPassFilter.frequency.exponentialRampToValueAtTime(targetFreq, now + 1.5);
    }

    public playHapticTone(type: 'SHARP' | 'HEAVY' | 'ERROR') {
        if (!this.ctx || this.ctx.state === 'suspended') return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const now = this.ctx.currentTime;

        if (type === 'SHARP') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.05);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === 'HEAVY') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(60, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
            gain.gain.setValueAtTime(0.5, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'ERROR') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(80, now);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        }
    }

    public playImpact(heavy: boolean = false) {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.setValueAtTime(heavy ? 60 : 150, t);
        osc.frequency.exponentialRampToValueAtTime(20, t + 0.1);

        gain.gain.setValueAtTime(heavy ? 0.6 : 0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
    }

    public playMechanical(type: 'WRENCH' | 'DRILL') {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (type === 'WRENCH') {
            // Metallic clank
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, t);
            osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
            gain.gain.setValueAtTime(0.3, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
        } else {
            // Drill whine
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(400, t);
            osc.frequency.linearRampToValueAtTime(600, t + 0.5);
            gain.gain.setValueAtTime(0.1, t);
            gain.gain.linearRampToValueAtTime(0, t + 0.5);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + (type === 'WRENCH' ? 0.2 : 0.6));
    }

    /**
     * Phase 5: Weight-aware placement sound
     * Heavier items produce lower, louder thuds
     */
    public playPlaceSound(weightKg: number = 1) {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // Scale parameters based on weight
        // Light items: higher pitch, softer (tink sound)
        // Heavy items: lower pitch, louder (thud sound)
        const normalizedWeight = Math.min(weightKg / 25, 1); // Max weight ~25kg

        const baseFreq = 200 - (normalizedWeight * 140); // 200Hz (light) -> 60Hz (heavy)
        const volume = 0.15 + (normalizedWeight * 0.35);   // 0.15 (light) -> 0.5 (heavy)
        const duration = 0.05 + (normalizedWeight * 0.1);  // Longer decay for heavy items

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.3, t + duration);

        // Add some "metallic" character for heavier items
        filter.type = 'lowpass';
        filter.frequency.value = 800 - (normalizedWeight * 400);

        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    /**
     * Phase 5: Rejection/error sound for failed placements
     */
    public playRejectSound() {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const t = this.ctx.currentTime;

        // Discordant two-tone warning
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';

        // Dissonant interval (minor second)
        osc1.frequency.setValueAtTime(200, t);
        osc2.frequency.setValueAtTime(212, t); // Slightly detuned

        gain.gain.setValueAtTime(0.15, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.2);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.2);
        osc2.stop(t + 0.2);
    }

    /**
     * Phase 5: Subtle snap/tick sound for grid alignment
     */
    public playSnapSound() {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(400, t + 0.02);

        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.02);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + 0.03);
    }
}

export const audioEngine = new AudioEngine();
