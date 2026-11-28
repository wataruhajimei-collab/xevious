class RetroAudio {
    constructor() {
        this.ctx = null;
        this.masterVolume = null;
        this.isPlaying = false;
        this.muted = false;
        this.bgmType = 'gameplay'; // 'gameplay' or 'boss'
        
        // Sequencer variables
        this.bpm = 135;
        this.tempo = 60 / this.bpm;
        this.stepDuration = this.tempo / 4; // 16th note step
        this.currentStep = 0;
        this.nextStepTime = 0.0;
        this.schedulerTimerId = null;
        this.lookahead = 25.0; // ms
        this.scheduleAheadTime = 0.1; // sec
        
        // Note frequencies
        this.NOTES = {
            'C2': 65.41, 'Db2': 69.30, 'D2': 73.42, 'Eb2': 77.78, 'E2': 82.41, 'F2': 87.31, 'Gb2': 92.50, 'G2': 98.00, 'Ab2': 103.83, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
            'C3': 130.81, 'Db3': 138.59, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'Gb3': 185.00, 'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
            'C4': 261.63, 'Db4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'Gb4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
            'C5': 523.25, 'Db5': 554.37, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.25, 'F5': 698.46, 'Gb5': 739.99, 'G5': 783.99, 'Ab5': 830.61, 'A5': 880.00, 'Bb5': 932.33, 'B5': 987.77,
            'C6': 1046.50, 'Db6': 1108.73, 'D6': 1174.66, 'Eb6': 1244.51, 'E6': 1318.51, 'F6': 1396.91, 'Gb6': 1479.98, 'G6': 1567.98, 'Ab6': 1661.22, 'A6': 1760.00, 'Bb6': 1864.66, 'B6': 1975.53
        };

        // Loops: Melody (Square), Bass (Triangle)
        // Loops: Melody (Square), Bass (Triangle)
        // Authentic XEVIOS repeating gameplay theme (128 steps)
        const baseMelody = [
            'D5', 'F5', 'D5', 'C5', 'D5', 'F5', 'D5', 'C5',
            'G5', 'Bb5', 'G5', 'F5', 'G5', 'Bb5', 'G5', 'F5',
            'D5', 'F5', 'D5', 'C5', 'D5', 'F5', 'D5', 'C5',
            'G5', 'Bb5', 'G5', 'F5', 'G5', 'Bb5', 'G5', 'F5'
        ];
        this.melodyPattern = [...baseMelody, ...baseMelody, ...baseMelody, ...baseMelody];
        
        const baseHarmony = [
            'A4', 'C5', 'A4', 'G4', 'A4', 'C5', 'A4', 'G4',
            'D5', 'F5', 'D5', 'C5', 'D5', 'F5', 'D5', 'C5',
            'A4', 'C5', 'A4', 'G4', 'A4', 'C5', 'A4', 'G4',
            'D5', 'F5', 'D5', 'C5', 'D5', 'F5', 'D5', 'C5'
        ];
        this.harmonyPattern = [...baseHarmony, ...baseHarmony, ...baseHarmony, ...baseHarmony];

        const baseBass = [
            'D3', 'D3', 'D3', 'D3', 'D3', 'D3', 'D3', 'D3',
            'G3', 'G3', 'G3', 'G3', 'G3', 'G3', 'G3', 'G3',
            'D3', 'D3', 'D3', 'D3', 'D3', 'D3', 'D3', 'D3',
            'G3', 'G3', 'G3', 'G3', 'G3', 'G3', 'G3', 'G3'
        ];
        this.bassPattern = [...baseBass, ...baseBass, ...baseBass, ...baseBass];

        // Boss loop: Tense repeating fast BGM (128 steps - 起承転結)
        // 起 (Intro) - low notes, sparse
        const bossMelodyIntro = [
            'C4', null, null, null, 'Gb4', null, null, null,
            'Db4', null, null, null, 'G4', null, null, null,
            'C4', null, null, null, 'Gb4', null, null, null,
            'Ab4', null, null, null, 'E4', null, null, null
        ];
        // 承 (Development) - Frantic 16th notes, highly dissonant
        const bossMelodyHalf = [
            'C5', 'Db5', 'Gb5', 'C5', 'G5', 'Db5', 'F5', 'B4',
            'C5', 'Db5', 'Gb5', 'C5', 'A5', 'Eb5', 'Ab4', 'Db5',
            'C5', 'Db5', 'Gb5', 'C5', 'G5', 'Db5', 'F5', 'B4',
            'Bb4', 'E5', 'A4', 'Eb5', 'Ab4', 'D5', 'G4', 'Db5'
        ];
        // 転 (Twist) - higher pitch, more chaotic
        const bossMelodyTwist = [
            'Eb5', 'E5', 'A5', 'Eb5', 'Bb5', 'E5', 'Ab5', 'D5',
            'Eb5', 'E5', 'A5', 'Eb5', 'C6', 'Gb5', 'B5', 'E5',
            'Eb5', 'E5', 'A5', 'Eb5', 'Bb5', 'E5', 'Ab5', 'D5',
            'Db5', 'G5', 'C5', 'Gb5', 'B4', 'F5', 'Bb4', 'E5'
        ];
        // 結 (Conclusion/Climax) - Wailing high notes and trills
        const bossMelodyClimax = [
            'C6', 'Gb5', 'C6', 'Gb5', 'Db6', 'G5', 'Db6', 'G5',
            'D6', 'Ab5', 'D6', 'Ab5', 'Eb6', 'A5', 'Eb6', 'A5',
            'E6', 'Bb5', 'E6', 'Bb5', 'F6', 'B5', 'F6', 'B5',
            'Gb6', 'C6', 'Gb6', 'C6', 'G6', 'Db6', 'G6', 'Db6'
        ];
        this.bossMelodyPattern = [...bossMelodyIntro, ...bossMelodyHalf, ...bossMelodyTwist, ...bossMelodyClimax];
        
        // Bass
        const bossBassIntro = [
            'C2', 'C2', 'Db2', 'C2', 'Gb1', 'C2', 'Db2', 'C2',
            'C2', 'C2', 'Db2', 'C2', 'Gb1', 'C2', 'Db2', 'C2',
            'C2', 'C2', 'Db2', 'C2', 'Gb1', 'C2', 'Db2', 'C2',
            'C2', 'C2', 'Db2', 'C2', 'Gb1', 'C2', 'Db2', 'C2'
        ];
        const bossBassHalf = [
            'C3', 'C3', 'Db3', 'C3', 'Gb2', 'C3', 'Db3', 'C3',
            'C3', 'C3', 'Db3', 'C3', 'Gb2', 'C3', 'Db3', 'C3',
            'C3', 'C3', 'Db3', 'C3', 'Gb2', 'C3', 'Db3', 'C3',
            'C3', 'Db3', 'D3', 'Eb3', 'E3', 'F3', 'Gb3', 'G3'
        ];
        const bossBassTwist = [
            'Eb3', 'Eb3', 'E3', 'Eb3', 'A2', 'Eb3', 'E3', 'Eb3',
            'Eb3', 'Eb3', 'E3', 'Eb3', 'A2', 'Eb3', 'E3', 'Eb3',
            'Eb3', 'Eb3', 'E3', 'Eb3', 'A2', 'Eb3', 'E3', 'Eb3',
            'Eb3', 'E3', 'F3', 'Gb3', 'G3', 'Ab3', 'A3', 'Bb3'
        ];
        this.bossBassPattern = [...bossBassIntro, ...bossBassHalf, ...bossBassTwist, ...bossBassHalf];

        // Exciting Boss Chords
        const bossChordIntro = new Array(32).fill(null);
        bossChordIntro[0] = ['C3','Eb3','G3'];
        bossChordIntro[16] = ['Db3','F3','Ab3'];
        
        const bossChordHalf = [
            ['C4','Eb4','G4'], null, ['C4','Eb4','G4'], null, null, ['C4','Eb4','G4'], null, null,
            ['C4','Eb4','G4'], null, ['C4','Eb4','G4'], null, null, ['Eb4','G4','Bb4'], null, ['F4','Ab4','C5'],
            ['C4','Eb4','G4'], null, ['C4','Eb4','G4'], null, null, ['C4','Eb4','G4'], null, null,
            ['Db4','F4','Ab4'], null, ['Db4','F4','Ab4'], null, null, ['Db4','F4','Ab4'], null, null
        ];
        
        const bossChordTwist = [
            ['Eb4','Gb4','Bb4'], null, ['Eb4','Gb4','Bb4'], null, null, ['Eb4','Gb4','Bb4'], null, null,
            ['Eb4','Gb4','Bb4'], null, ['Eb4','Gb4','Bb4'], null, null, ['Gb4','Bb4','Db5'], null, ['Ab4','B4','Eb5'],
            ['Eb4','Gb4','Bb4'], null, ['Eb4','Gb4','Bb4'], null, null, ['Eb4','Gb4','Bb4'], null, null,
            ['E4','G4','B4'], null, ['E4','G4','B4'], null, null, ['E4','G4','B4'], null, null
        ];
        this.bossChordPattern = [...bossChordIntro, ...bossChordHalf, ...bossChordTwist, ...bossChordHalf];

        // Orchestra hit triggers
        const bossHitIntro = [
            1, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0
        ];
        const bossHitHalf = [
            1, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 1, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 1, 0, 1, 0
        ];
        const bossHitClimax = [
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 1, 0, 1, 0, 1, 0,
            1, 1, 1, 1, 1, 1, 1, 1
        ];
        this.bossHitPattern = [...bossHitIntro, ...bossHitHalf, ...bossHitHalf, ...bossHitClimax];

        // Drums (128 steps)
        const bossKickIntro = [
            1, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0
        ];
        const bossKickBase1 = [
            1, 0, 0, 0, 0, 0, 1, 0,
            1, 0, 1, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 1, 0,
            1, 1, 0, 0, 1, 0, 0, 0
        ];
        const bossKickBase2 = [
            1, 0, 0, 0, 0, 0, 1, 0,
            1, 0, 1, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 1, 0,
            0, 0, 1, 0, 1, 1, 1, 0
        ];
        const bossKickClimax = [
            1, 0, 1, 0, 1, 0, 1, 0,
            1, 1, 1, 0, 1, 0, 1, 0,
            1, 0, 1, 0, 1, 0, 1, 0,
            1, 1, 1, 1, 1, 1, 1, 1
        ];
        this.bossKickPattern = [...bossKickIntro, ...bossKickBase1, ...bossKickBase2, ...bossKickClimax];
        
        const bossSnareIntro = new Array(32).fill(0);
        const bossSnareBase1 = [
            0, 0, 0, 0, 1, 0, 0, 2,
            0, 2, 0, 0, 1, 0, 0, 0,
            0, 0, 0, 0, 1, 0, 0, 2,
            0, 2, 0, 0, 1, 0, 2, 2
        ];
        const bossSnareBase2 = [
            0, 0, 0, 0, 1, 0, 0, 2,
            0, 2, 0, 0, 1, 0, 0, 0,
            0, 0, 0, 0, 1, 0, 0, 0,
            1, 2, 1, 2, 1, 1, 1, 1
        ];
        const bossSnareClimax = [
            0, 0, 1, 0, 0, 0, 1, 0,
            0, 0, 1, 0, 0, 0, 1, 0,
            1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1, 1
        ];
        this.bossSnarePattern = [...bossSnareIntro, ...bossSnareBase1, ...bossSnareBase2, ...bossSnareClimax];

        const bossHihatIntro = [
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 0, 0
        ];
        const bossHihatBase1 = [
            1, 0, 1, 1, 1, 0, 1, 0,
            1, 0, 1, 1, 1, 0, 1, 0,
            1, 0, 1, 1, 1, 0, 1, 0,
            1, 0, 1, 1, 1, 1, 1, 1
        ];
        const bossHihatBase2 = [
            1, 0, 1, 1, 1, 0, 1, 0,
            1, 0, 1, 1, 1, 0, 1, 0,
            1, 0, 1, 1, 1, 0, 1, 0,
            0, 0, 0, 0, 0, 0, 0, 0 
        ];
        const bossHihatClimax = [
            1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1, 1,
            1, 1, 1, 1, 1, 1, 1, 1
        ];
        this.bossHihatPattern = [...bossHihatIntro, ...bossHihatBase1, ...bossHihatBase2, ...bossHihatClimax];

        const bossCrashBase = [
            1, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0
        ];
        const bossCrashClimax = [
            1, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 0, 0, 0, 0,
            1, 0, 0, 0, 1, 0, 0, 0,
            1, 0, 1, 0, 1, 1, 1, 0
        ];
        this.bossCrashPattern = [...bossCrashBase, ...bossCrashBase, ...bossCrashBase, ...bossCrashClimax];

        // Original Xevious gameplay BGM has no percussion channel (set to 0)
        const basePerc = [
            0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0
        ];
        this.percussionPattern = [...basePerc, ...basePerc, ...basePerc, ...basePerc];

        // White Noise Buffer cache
        this.noiseBuffer = null;
    }

    init() {
        if (this.ctx) return;
        
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        this.ctx = new AudioContextClass();
        this.masterVolume = this.ctx.createGain();
        this.masterVolume.gain.setValueAtTime(0.3, this.ctx.currentTime);
        this.masterVolume.connect(this.ctx.destination);

        // Pre-generate noise buffer
        const bufferSize = this.ctx.sampleRate * 2; // 2 seconds
        this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.masterVolume) {
            this.masterVolume.gain.setValueAtTime(this.muted ? 0 : 0.3, this.ctx.currentTime);
        }
        return this.muted;
    }

    // Play retro laser shoot (Sapper)
    playSapper() {
        if (!this.ctx || this.muted) return;
        this.resume();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // XEVIOS laser: clean pulse wave with fast decay sweep
        osc.type = 'square';
        osc.frequency.setValueAtTime(1400, time);
        osc.frequency.exponentialRampToValueAtTime(120, time + 0.12);

        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start(time);
        osc.stop(time + 0.13);
    }

    // Play bomb drop whistle (Buster)
    playBusterDrop() {
        if (!this.ctx || this.muted) return;
        this.resume();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // High to low frequency slide
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1800, time);
        osc.frequency.exponentialRampToValueAtTime(300, time + 0.6);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.linearRampToValueAtTime(0.01, time + 0.6);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start(time);
        osc.stop(time + 0.65);
    }

    // Play air enemy explosion
    playAirExplosion() {
        if (!this.ctx || this.muted || !this.noiseBuffer) return;
        this.resume();

        const time = this.ctx.currentTime;
        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, time);
        filter.frequency.exponentialRampToValueAtTime(300, time + 0.25);
        filter.Q.value = 5;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

        noiseNode.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterVolume);

        noiseNode.start(time);
        noiseNode.stop(time + 0.3);
    }

    // Play ground enemy explosion (heavier bass)
    playGroundExplosion() {
        if (!this.ctx || this.muted || !this.noiseBuffer) return;
        this.resume();

        const time = this.ctx.currentTime;
        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = this.noiseBuffer;

        // Heavy low-pass crash
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, time);
        filter.frequency.exponentialRampToValueAtTime(80, time + 0.65);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);

        noiseNode.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterVolume);

        noiseNode.start(time);
        noiseNode.stop(time + 0.7);
    }

    // Play player death crash
    playPlayerExplosion() {
        if (!this.ctx || this.muted || !this.noiseBuffer) return;
        this.resume();

        const time = this.ctx.currentTime;
        
        // 1. Noise element for crash
        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = this.noiseBuffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, time);
        filter.frequency.exponentialRampToValueAtTime(50, time + 1.2);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.4, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 1.2);

        noiseNode.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.masterVolume);

        // 2. Synthesized rumble
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, time);
        osc.frequency.linearRampToValueAtTime(10, time + 1.0);

        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(0.3, time);
        oscGain.gain.exponentialRampToValueAtTime(0.001, time + 1.0);

        osc.connect(oscGain);
        oscGain.connect(this.masterVolume);

        noiseNode.start(time);
        osc.start(time);
        
        noiseNode.stop(time + 1.3);
        osc.stop(time + 1.3);
    }

    // Play retro extra-life 1UP chime
    play1UP() {
        if (!this.ctx || this.muted) return;
        this.resume();

        const time = this.ctx.currentTime;
        // Fast rising arpeggio chime
        const notes = ['E5', 'G5', 'E6'];
        const duration = 0.08;

        notes.forEach((note, index) => {
            const noteTime = time + index * duration;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(this.NOTES[note], noteTime);

            gain.gain.setValueAtTime(0, time);
            gain.gain.setValueAtTime(0.12, noteTime);
            gain.gain.setValueAtTime(0.12, noteTime + duration - 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, noteTime + duration);

            osc.connect(gain);
            gain.connect(this.masterVolume);

            osc.start(noteTime);
            osc.stop(noteTime + duration);
        });
    }

    // Play metallic shield bounce ping (Valchura laser impact)
    playMetalPing() {
        if (!this.ctx || this.muted) return;
        this.resume();

        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Ultra high pitch clean triangle note decaying instantly
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2800, time);
        osc.frequency.exponentialRampToValueAtTime(1200, time + 0.08);

        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

        osc.connect(gain);
        gain.connect(this.masterVolume);

        osc.start(time);
        osc.stop(time + 0.09);
    }

    // Game Start Fanfare - Majestic, slow-tempo, long-tone retro arcade fanfare (5.7 seconds)
    // Uses dual-channel square wave delay (echo) with longer sustain for a spacious, non-rushed vintage feel
    // Game Start Fanfare - Beethoven "Fate" (運命) Style Grand Orchestral Tutti
    // Dramatic, aggressive "JAAAN!" tutti hit featuring multi-octave Strings, Heavy Brass, Timpani & Crash
    playStartFanfare(onComplete) {
        this.init();
        this.resume();
        if (this.muted) {
            if (onComplete) onComplete();
            return;
        }

        const time = this.ctx.currentTime + 0.05;

        // --- Grand Concert Hall Space (Deep convolution-style multi-tap reverb) ---
        const reverbNode = this.ctx.createGain();
        reverbNode.gain.value = 0.55;

        const delay1 = this.ctx.createDelay();
        delay1.delayTime.value = 0.16;
        const delayFeedback1 = this.ctx.createGain();
        delayFeedback1.gain.value = 0.45;

        const delay2 = this.ctx.createDelay();
        delay2.delayTime.value = 0.28;
        const delayFeedback2 = this.ctx.createGain();
        delayFeedback2.gain.value = 0.35;

        const filterReverb = this.ctx.createBiquadFilter();
        filterReverb.type = 'lowpass';
        filterReverb.frequency.value = 3200;

        reverbNode.connect(delay1);
        delay1.connect(filterReverb);
        filterReverb.connect(delayFeedback1);
        delayFeedback1.connect(delay1);

        reverbNode.connect(delay2);
        delay2.connect(filterReverb);
        filterReverb.connect(delayFeedback2);
        delayFeedback2.connect(delay2);

        filterReverb.connect(this.masterVolume);

        // --- Helper: Aggressive Full-Orchestra Tutti Hit (運命風の鋭く重厚な「ジャーン！」) ---
        const playOrchestraHit = (rootFreq, startTime, duration, isLongTutti = false) => {
            // Octave stacking: Sub-bass, Bass, Mid Horns, High Trumpet/Violin
            const octaves = [
                { mult: 0.5, vol: 0.12, type: 'sawtooth', detune: 0 },    // Low Cello/Double Bass
                { mult: 1.0, vol: 0.14, type: 'sawtooth', detune: -5 },   // Mid French Horns
                { mult: 1.0, vol: 0.14, type: 'sawtooth', detune: 5 },    // Mid Violins
                { mult: 1.5, vol: 0.08, type: 'sawtooth', detune: 0 },    // 5th Harmony (Tutti richness)
                { mult: 2.0, vol: 0.09, type: 'sawtooth', detune: -7 },   // High Trumpet
                { mult: 2.0, vol: 0.09, type: 'sawtooth', detune: 7 }     // High Violins (Staccato bite)
            ];

            const noteGain = this.ctx.createGain();
            const noteFilter = this.ctx.createBiquadFilter();

            // Aggressive biting attack envelope for Beethoven style
            noteFilter.type = 'lowpass';
            noteFilter.frequency.setValueAtTime(Math.min(9000, rootFreq * 7.0), startTime);
            noteFilter.frequency.exponentialRampToValueAtTime(Math.max(600, rootFreq * 2.8), startTime + Math.min(0.25, duration * 0.6));

            // Sharp immediate "JAH!" attack (0.005s) then sustained power
            noteGain.gain.setValueAtTime(0, startTime);
            noteGain.gain.linearRampToValueAtTime(0.28, startTime + 0.008); // explosive attack!
            if (isLongTutti) {
                noteGain.gain.setValueAtTime(0.22, startTime + duration - 0.15);
                noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
            } else {
                noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
            }

            octaves.forEach(oct => {
                const osc = this.ctx.createOscillator();
                osc.type = oct.type;
                osc.frequency.setValueAtTime(rootFreq * oct.mult, startTime);
                osc.detune.setValueAtTime(oct.detune, startTime);

                const subGain = this.ctx.createGain();
                subGain.gain.value = oct.vol;

                osc.connect(subGain);
                subGain.connect(noteFilter);

                osc.start(startTime);
                osc.stop(startTime + duration + 0.1);
            });

            // Initial pick/bow noise crack (Transient snap of orchestra tutti)
            if (this.noiseBuffer) {
                const noise = this.ctx.createBufferSource();
                noise.buffer = this.noiseBuffer;
                const noiseFilter = this.ctx.createBiquadFilter();
                noiseFilter.type = 'bandpass';
                noiseFilter.frequency.value = 1800;
                noiseFilter.Q.value = 1.2;

                const noiseGain = this.ctx.createGain();
                noiseGain.gain.setValueAtTime(0.18, startTime);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(this.masterVolume);
                noiseGain.connect(reverbNode);

                noise.start(startTime);
                noise.stop(startTime + 0.06);
            }

            noteFilter.connect(noteGain);
            noteGain.connect(this.masterVolume);
            noteGain.connect(reverbNode);
        };

        // --- Helper: Heavy Timpani Strike (オーケストラ・ティンパニ連打＆強打) ---
        const playTimpani = (noteName, startTime, power = 0.35) => {
            const baseFreq = this.NOTES[noteName] || 73.42;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            // Classic heavy timpani pitch drop
            osc.frequency.setValueAtTime(baseFreq * 1.5, startTime);
            osc.frequency.exponentialRampToValueAtTime(baseFreq, startTime + 0.06);

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(power, startTime + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.85);

            osc.connect(gain);
            gain.connect(this.masterVolume);
            gain.connect(reverbNode);

            osc.start(startTime);
            osc.stop(startTime + 0.9);
        };

        // --- Helper: Orchestral Crash Cymbal (大太鼓＋シンバル衝撃) ---
        const playCrashCymbal = (startTime, volume = 0.22) => {
            if (!this.noiseBuffer) return;
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.noiseBuffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 4500;

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(volume, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.2);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterVolume);
            gain.connect(reverbNode);

            noise.start(startTime);
            noise.stop(startTime + 1.25);
        };

        // --- Beethoven Fate Style Melody Phrasing ---
        // Part 1: Majestic D minor "JAAAAN!" motif with heavy accents
        // Part 2: G minor "JAAAAN!" motif
        // Part 3: Grand Resolving Orchestral Finale
        const melody = [
            // --- Phrase 1: D minor Tutti (重厚なジャーン！) ---
            { note: 'D5', chord: [-9, -5, 0], start: 0.0, dur: 0.70, longTutti: true, crash: true },
            { note: 'D5', chord: [-9, -5, 0], start: 0.85, dur: 0.13 },
            { note: 'C5', chord: [-8, -5, 0], start: 1.00, dur: 0.13 },
            { note: 'D5', chord: [-9, -5, 0], start: 1.15, dur: 0.13 },
            { note: 'F5', chord: [-8, -5, 0], start: 1.30, dur: 0.13 },
            { note: 'D5', chord: [-9, -5, 0], start: 1.45, dur: 0.45, longTutti: true },
            
            // --- Phrase 2: G minor Tutti (運命の転換ジャーン！) ---
            { note: 'G5', chord: [-9, -5, 0], start: 2.00, dur: 0.70, longTutti: true, crash: true },
            { note: 'G5', chord: [-9, -5, 0], start: 2.85, dur: 0.13 },
            { note: 'F5', chord: [-8, -5, 0], start: 3.00, dur: 0.13 },
            { note: 'G5', chord: [-9, -5, 0], start: 3.15, dur: 0.13 },
            { note: 'Bb5', chord: [-8, -5, 0], start: 3.30, dur: 0.13 },
            { note: 'G5', chord: [-9, -5, 0], start: 3.45, dur: 0.45, longTutti: true },

            // --- Phrase 3: Rising Grand Climax ---
            { note: 'A5', chord: [-8, -5, 0], start: 4.00, dur: 0.16 },   
            { note: 'G5', chord: [-8, -5, 0], start: 4.18, dur: 0.16 },
            { note: 'A5', chord: [-8, -5, 0], start: 4.36, dur: 0.16 },
            { note: 'C6', chord: [-8, -5, 0], start: 4.54, dur: 0.16 },
            
            // Climax D6 Grand Tutti Finish (フィナーレの超ド迫力ジャーーーン！)
            { note: 'D6', chord: [-8, -5, 0], start: 4.72, dur: 1.25, longTutti: true, crash: true }
        ];

        melody.forEach((item) => {
            const noteTime = time + item.start;
            const baseFreq = this.NOTES[item.note];

            // Trigger Tutti chords
            item.chord.forEach((offset) => {
                const freq = baseFreq * Math.pow(2, offset / 12);
                playOrchestraHit(freq, noteTime, item.dur, item.longTutti);
            });

            if (item.crash) {
                playCrashCymbal(noteTime, 0.24);
            }
        });

        // Timpani strikes on the heavy accents
        playTimpani('D2', time + 0.0, 0.45);
        playTimpani('D2', time + 0.85, 0.28);
        playTimpani('D2', time + 1.45, 0.35);
        playTimpani('G2', time + 2.0, 0.45);
        playTimpani('G2', time + 2.85, 0.28);
        playTimpani('G2', time + 3.45, 0.35);
        playTimpani('A2', time + 4.0, 0.32);
        playTimpani('D2', time + 4.72, 0.50);

        if (onComplete) {
            setTimeout(onComplete, 5800);
        }
    }

    playVictoryFanfare(onComplete) {
        if (!this.ctx || this.muted) return;
        this.resume();

        this.stopBGM(); // Ensure background music stops
        const time = this.ctx.currentTime;

        // Triumphant Fanfare (Trumpet-like saw wave with bright chords)
        // C Major -> F Major -> G Major -> C Major (grand finale)
        const chords = [
            { chord: ['C4', 'E4', 'G4', 'C5'], start: 0.0, dur: 0.2 },
            { chord: ['C4', 'E4', 'G4', 'C5'], start: 0.25, dur: 0.2 },
            { chord: ['C4', 'E4', 'G4', 'C5'], start: 0.5, dur: 0.4 },
            { chord: ['F4', 'A4', 'C5', 'F5'], start: 1.0, dur: 0.6 },
            { chord: ['G4', 'B4', 'D5', 'G5'], start: 1.6, dur: 0.6 },
            { chord: ['C4', 'E4', 'G4', 'C5', 'E5'], start: 2.3, dur: 1.5 }
        ];

        chords.forEach((item) => {
            const noteTime = time + item.start;
            item.chord.forEach(note => {
                if (this.NOTES[note]) {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(this.NOTES[note], noteTime);

                    gain.gain.value = 0;
                    gain.gain.setValueAtTime(0, noteTime);
                    // Trumpet-like brassy attack
                    gain.gain.linearRampToValueAtTime(0.06, noteTime + 0.03);
                    gain.gain.setValueAtTime(0.06, noteTime + item.dur - 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.001, noteTime + item.dur);

                    osc.connect(gain);
                    gain.connect(this.masterVolume);

                    osc.start(noteTime);
                    osc.stop(noteTime + item.dur);
                }
            });
        });
        
        // Deep bass support for the fanfare
        const bass = [
            { note: 'C3', start: 0.0, dur: 0.9 },
            { note: 'F3', start: 1.0, dur: 0.6 },
            { note: 'G3', start: 1.6, dur: 0.6 },
            { note: 'C3', start: 2.3, dur: 1.5 }
        ];

        bass.forEach((item) => {
            const noteTime = time + item.start;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(this.NOTES[item.note], noteTime);

            gain.gain.value = 0;
            gain.gain.setValueAtTime(0, noteTime);
            gain.gain.linearRampToValueAtTime(0.12, noteTime + 0.05);
            gain.gain.setValueAtTime(0.12, noteTime + item.dur - 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, noteTime + item.dur);

            osc.connect(gain);
            gain.connect(this.masterVolume);

            osc.start(noteTime);
            osc.stop(noteTime + item.dur);
        });

        if (onComplete) {
            setTimeout(onComplete, 4000); // 4 seconds before restarting BGM
        }
    }

    // Step Sequencer Engine for main BGM loop
    startBGM(type = 'gameplay') {
        this.init();
        this.resume();
        
        this.bgmType = type;
        
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.currentStep = 0;
        
        // Speed up the BPM for Boss battles
        this.bpm = (type === 'boss') ? 155 : 135;
        this.tempo = 60 / this.bpm;
        this.stepDuration = this.tempo / 4;

        this.nextStepTime = this.ctx.currentTime;
        
        this.scheduler();
    }

    stopBGM() {
        this.isPlaying = false;
        if (this.schedulerTimerId) {
            clearTimeout(this.schedulerTimerId);
            this.schedulerTimerId = null;
        }
    }

    scheduler() {
        if (!this.isPlaying) return;
        
        // While there are notes to play before the next interval
        while (this.nextStepTime < this.ctx.currentTime + this.scheduleAheadTime) {
            this.scheduleNote(this.currentStep, this.nextStepTime);
            this.advanceStep();
        }
        
        this.schedulerTimerId = setTimeout(() => this.scheduler(), this.lookahead);
    }

    advanceStep() {
        this.currentStep = (this.currentStep + 1) % 128;
        this.nextStepTime += this.stepDuration;
    }

    scheduleNote(step, time) {
        if (this.muted) return;

        const isBoss = this.bgmType === 'boss';

        // 1. Play Melody
        const melodyNote = isBoss ? this.bossMelodyPattern[step] : this.melodyPattern[step];
        if (melodyNote && this.NOTES[melodyNote]) {
            if (isBoss) {
                // Boss melody: Creepy dual-sawtooth lead
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc1.type = 'sawtooth';
                osc2.type = 'sawtooth';
                
                const freq = this.NOTES[melodyNote];
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq * 1.015, time); // Detuned for uneasy feeling
                
                // Slight pitch sweep up for a creepy "wail" effect
                osc1.frequency.setTargetAtTime(freq * 1.05, time + 0.1, 0.1);
                osc2.frequency.setTargetAtTime(freq * 1.065, time + 0.1, 0.1);
                
                gain.gain.setValueAtTime(0.06, time);
                gain.gain.setTargetAtTime(0.001, time + 0.15, 0.1);
                
                osc1.connect(gain);
                osc2.connect(gain);
                gain.connect(this.masterVolume);
                
                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + 0.4);
                osc2.stop(time + 0.4);
            } else {
                // Normal gameplay melody: Flute (Sine wave, breathy attack)
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(this.NOTES[melodyNote], time);
                
                // Vibrato for flute
                const lfo = this.ctx.createOscillator();
                lfo.type = 'sine';
                lfo.frequency.value = 5.0; // 5Hz vibrato
                const lfoGain = this.ctx.createGain();
                lfoGain.gain.value = 5.0; // +/- 5Hz depth
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                // Smooth attack and release for flute
                gain.gain.setValueAtTime(0, time);
                gain.gain.linearRampToValueAtTime(0.1, time + 0.05); // Attack
                gain.gain.linearRampToValueAtTime(0.08, time + this.stepDuration - 0.05);
                gain.gain.linearRampToValueAtTime(0.001, time + this.stepDuration + 0.1); // Release

                osc.connect(gain);
                gain.connect(this.masterVolume);

                osc.start(time);
                lfo.start(time);
                osc.stop(time + this.stepDuration + 0.15); 
                lfo.stop(time + this.stepDuration + 0.15); 
                
                // Normal gameplay harmony: Flute 2
                const harmonyNote = this.harmonyPattern[step];
                if (harmonyNote && this.NOTES[harmonyNote]) {
                    const oscH = this.ctx.createOscillator();
                    const gainH = this.ctx.createGain();

                    oscH.type = 'sine';
                    oscH.frequency.setValueAtTime(this.NOTES[harmonyNote], time);
                    
                    const lfoH = this.ctx.createOscillator();
                    lfoH.type = 'sine';
                    lfoH.frequency.value = 4.8;
                    const lfoGainH = this.ctx.createGain();
                    lfoGainH.gain.value = 5.0;
                    lfoH.connect(lfoGainH);
                    lfoGainH.connect(oscH.frequency);

                    gainH.gain.setValueAtTime(0, time);
                    gainH.gain.linearRampToValueAtTime(0.08, time + 0.05);
                    gainH.gain.linearRampToValueAtTime(0.06, time + this.stepDuration - 0.05);
                    gainH.gain.linearRampToValueAtTime(0.001, time + this.stepDuration + 0.1);

                    oscH.connect(gainH);
                    gainH.connect(this.masterVolume);

                    oscH.start(time);
                    lfoH.start(time);
                    oscH.stop(time + this.stepDuration + 0.15);
                    lfoH.stop(time + this.stepDuration + 0.15);
                }
            }
        }

        // 1.5 Boss Chords & Orchestra Hits
        if (isBoss) {
            const chord = this.bossChordPattern[step];
            if (chord) {
                chord.forEach(note => {
                    if (this.NOTES[note]) {
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        osc.type = 'sawtooth'; // richer sound for chords
                        
                        // slight detuning for fat sound
                        const detune = 1 + (Math.random() * 0.01 - 0.005);
                        osc.frequency.setValueAtTime(this.NOTES[note] * detune, time);
                        
                        // Chords should sustain and pump
                        gain.gain.setValueAtTime(0.05, time);
                        gain.gain.setTargetAtTime(0.001, time + 0.05, 0.15);
                        
                        osc.connect(gain);
                        gain.connect(this.masterVolume);
                        osc.start(time);
                        osc.stop(time + 0.5);
                    }
                });
            }

            const hit = this.bossHitPattern[step];
            if (hit && this.noiseBuffer) {
                // Synth Orchestra Hit (Noise + huge cluster chord)
                const noiseNode = this.ctx.createBufferSource();
                noiseNode.buffer = this.noiseBuffer;
                const noiseGain = this.ctx.createGain();
                
                // Reduce noise volume significantly so it doesn't obscure the song
                noiseGain.gain.setValueAtTime(0.08, time);
                noiseGain.gain.setTargetAtTime(0.001, time + 0.05, 0.2);
                
                noiseNode.connect(noiseGain);
                noiseGain.connect(this.masterVolume);
                noiseNode.start(time);
                noiseNode.stop(time + 0.5);

                // Huge BRAAM cluster (C minor 9th chord spread out for realism)
                ['C2','G2','C3','Eb3','G3','D4'].forEach((note, i) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
                    
                    // Add a tiny bit of attack pitch sweep for a brassy feel
                    const freq = this.NOTES[note];
                    osc.frequency.setValueAtTime(freq * 1.05, time); // start slightly sharp
                    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.05); // quickly drop to pitch
                    
                    // Reduce individual gain so it doesn't clip or overwhelm
                    gain.gain.setValueAtTime(0.06, time);
                    gain.gain.setValueAtTime(0.06, time + 0.1); 
                    gain.gain.setTargetAtTime(0.001, time + 0.15, 0.2); 

                    osc.connect(gain);
                    gain.connect(this.masterVolume);
                    osc.start(time);
                    osc.stop(time + 0.8);
                });
            }
        }

        // 2. Play Bass (Flute 3 for normal, Square for boss)
        const bassNote = isBoss ? this.bossBassPattern[step] : this.bassPattern[step];
        if (bassNote && this.NOTES[bassNote]) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            if (isBoss) {
                // Boss gets a gritty square wave bass
                osc.type = 'square';
                osc.frequency.setValueAtTime(this.NOTES[bassNote] / 2, time);

                gain.gain.setValueAtTime(0.08, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + this.stepDuration * 0.8);

                osc.connect(gain);
                gain.connect(this.masterVolume);

                osc.start(time);
                osc.stop(time + this.stepDuration);
            } else {
                // Normal gets a flute bass (sine with vibrato)
                osc.type = 'sine';
                osc.frequency.setValueAtTime(this.NOTES[bassNote], time); // don't drop octave, flute range
                
                const lfo = this.ctx.createOscillator();
                lfo.type = 'sine';
                lfo.frequency.value = 4.5;
                const lfoGain = this.ctx.createGain();
                lfoGain.gain.value = 5.0;
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                gain.gain.setValueAtTime(0, time);
                gain.gain.linearRampToValueAtTime(0.08, time + 0.05); // Attack
                gain.gain.linearRampToValueAtTime(0.06, time + this.stepDuration - 0.05);
                gain.gain.linearRampToValueAtTime(0.001, time + this.stepDuration + 0.1); // Release

                osc.connect(gain);
                gain.connect(this.masterVolume);

                osc.start(time);
                lfo.start(time);
                osc.stop(time + this.stepDuration + 0.15);
                lfo.stop(time + this.stepDuration + 0.15);
            }
        }

        // 3. Play Percussion / Drums
        if (isBoss) {
            // Boss Kick
            if (this.bossKickPattern[step]) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                
                // Add a tiny square wave click for attack
                const click = this.ctx.createOscillator();
                const clickGain = this.ctx.createGain();
                click.type = 'square';
                click.frequency.setValueAtTime(120, time);
                clickGain.gain.setValueAtTime(0.3, time);
                clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.02);
                click.connect(clickGain);
                clickGain.connect(this.masterVolume);
                click.start(time);
                click.stop(time + 0.02);

                // Fast pitch drop for punchy kick body
                osc.frequency.setValueAtTime(150, time);
                osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
                
                gain.gain.setValueAtTime(0.8, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
                
                osc.connect(gain);
                gain.connect(this.masterVolume);
                osc.start(time);
                osc.stop(time + 0.15);
            }
            
            // Boss Snare
            const snareVal = this.bossSnarePattern[step];
            if (snareVal) {
                const isGhost = (snareVal === 2);
                const volMult = isGhost ? 0.2 : 1.0;
                
                // Tonal part (body of the snare)
                const osc = this.ctx.createOscillator();
                const oscGain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(isGhost ? 350 : 300, time);
                osc.frequency.exponentialRampToValueAtTime(150, time + 0.1);
                oscGain.gain.setValueAtTime(0.5 * volMult, time);
                oscGain.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.05 : 0.15));
                osc.connect(oscGain);
                oscGain.connect(this.masterVolume);
                osc.start(time);
                osc.stop(time + (isGhost ? 0.05 : 0.15));
                
                // Noise part (snappy wires)
                if (this.noiseBuffer) {
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = this.noiseBuffer;
                    const noiseFilter = this.ctx.createBiquadFilter();
                    noiseFilter.type = 'highpass';
                    noiseFilter.frequency.value = isGhost ? 2000 : 1500;
                    const noiseGain = this.ctx.createGain();
                    noiseGain.gain.setValueAtTime(0.6 * volMult, time);
                    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.08 : 0.2));
                    
                    noise.connect(noiseFilter);
                    noiseFilter.connect(noiseGain);
                    noiseGain.connect(this.masterVolume);
                    noise.start(time);
                    noise.stop(time + (isGhost ? 0.08 : 0.2));
                }
            }

            // Boss Hi-hat
            if (this.bossHihatPattern[step] && this.noiseBuffer) {
                const noise = this.ctx.createBufferSource();
                noise.buffer = this.noiseBuffer;
                const filter = this.ctx.createBiquadFilter();
                filter.type = 'highpass';
                filter.frequency.value = 8000;
                const gain = this.ctx.createGain();
                
                // Accent every 4th 16th note (downbeats)
                const vol = (step % 4 === 0) ? 0.2 : 0.08;
                gain.gain.setValueAtTime(vol, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
                
                noise.connect(filter);
                filter.connect(gain);
                gain.connect(this.masterVolume);
                noise.start(time);
                noise.stop(time + 0.05);
            }

            // Boss Crash Cymbal
            if (this.bossCrashPattern && this.bossCrashPattern[step] && this.noiseBuffer) {
                const noise = this.ctx.createBufferSource();
                noise.buffer = this.noiseBuffer;
                const filter = this.ctx.createBiquadFilter();
                filter.type = 'highpass';
                filter.frequency.value = 4000;
                const gain = this.ctx.createGain();
                gain.gain.setValueAtTime(0.12, time); // Reduced from 0.4 to 0.12
                gain.gain.exponentialRampToValueAtTime(0.001, time + 1.2);
                
                noise.connect(filter);
                filter.connect(gain);
                gain.connect(this.masterVolume);
                noise.start(time);
                noise.stop(time + 1.2);
                
                // Add metallic ring
                ['C5','Eb5','Gb5','Bb5'].forEach(note => {
                    if (this.NOTES[note]) {
                        const osc = this.ctx.createOscillator();
                        const oscGain = this.ctx.createGain();
                        osc.type = 'square';
                        osc.frequency.setValueAtTime(this.NOTES[note], time);
                        oscGain.gain.setValueAtTime(0.015, time); // Reduced metallic ring gain
                        oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
                        osc.connect(oscGain);
                        oscGain.connect(this.masterVolume);
                        osc.start(time);
                        osc.stop(time + 0.8);
                    }
                });
            }
        } else {
            // Gameplay Percussion (Vintage closed hi-hat simulator)
            const drumTrigger = this.percussionPattern[step];
            if (drumTrigger && this.noiseBuffer) {
                const noiseNode = this.ctx.createBufferSource();
                noiseNode.buffer = this.noiseBuffer;

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'highpass';
                filter.frequency.setValueAtTime(6000, time);

                const gain = this.ctx.createGain();
                // Vary hi-hat velocity for organic retro feel
                const vol = step % 4 === 0 ? 0.025 : 0.012;
                gain.gain.setValueAtTime(vol, time);
                gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

                noiseNode.connect(filter);
                filter.connect(gain);
                gain.connect(this.masterVolume);

                noiseNode.start(time);
                noiseNode.stop(time + 0.05);
            }
        }
    }
}
