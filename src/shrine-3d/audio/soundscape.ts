import type { TimeOfDay, WorshipPosture } from '../types/shrine';

/**
 * Procedural Web Audio API Sanctuary Soundscape
 * Features:
 * - Synthetic stereo stone-courtyard impulse response reverb (ConvolverNode)
 * - Inharmonic cast-bronze temple bell & singing-bowl synthesis with mallet transient
 * - Organic tanpura-style meditation drone with slow breathing lowpass modulation
 * - Filtered pink-noise courtyard breeze & time-of-day acoustic cues (dawn birds / night chorus)
 */
class ShrineSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private nightChorusGain: GainNode | null = null;

  private pinkBuffer: AudioBuffer | null = null;
  private ambientSources: Array<{ stop: () => void; disconnect: () => void }> = [];
  private schedulerId: number | null = null;

  private isAmbientRunning = false;
  private volume = 0.75;
  private timeOfDay: TimeOfDay = 'dusk';
  private posture: WorshipPosture = 'kneeling';

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      const master = ctx.createGain();
      master.gain.value = this.volume;
      master.connect(compressor);
      compressor.connect(ctx.destination);
      this.masterGain = master;

      const dry = ctx.createGain();
      dry.gain.value = 0.85;
      dry.connect(master);
      this.dryBus = dry;

      // Synthetic stone courtyard impulse response reverb
      const convolver = ctx.createConvolver();
      convolver.buffer = this.createCourtyardImpulse(ctx, 2.9);

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2700;

      const wet = ctx.createGain();
      wet.gain.value = 0.52;

      wet.connect(convolver);
      convolver.connect(wetFilter);
      wetFilter.connect(master);
      this.wetBus = wet;

      this.pinkBuffer = this.createPinkNoiseBuffer(ctx, 6);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createCourtyardImpulse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buffer = ctx.createBuffer(2, length, rate);

    // Early stone-wall reflections (in seconds)
    const earlyMs = [0.016, 0.029, 0.044, 0.067, 0.091];

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / rate;
        const env = Math.exp(-t * 1.95) * (1 - Math.exp(-t * 60));
        const white = Math.random() * 2 - 1;
        // Gentle air-absorption smoothing
        lp = lp * 0.62 + white * 0.38;
        data[i] = lp * env * 0.48;
      }

      earlyMs.forEach((sec, idx) => {
        const sampleIdx = Math.floor((sec + ch * 0.004) * rate);
        if (sampleIdx < length) {
          data[sampleIdx] += (0.28 / (idx + 1)) * (ch === 0 ? 1 : -0.9);
        }
      });
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public setTimeOfDay(time: TimeOfDay): void {
    this.timeOfDay = time;
    this.applyAcousticEnvironment();
  }

  public setPosture(posture: WorshipPosture): void {
    this.posture = posture;
    this.applyAcousticEnvironment();
  }

  private applyAcousticEnvironment(): void {
    if (!this.ctx || !this.isAmbientRunning) return;
    const now = this.ctx.currentTime;

    // Drone warmth shifts subtly with time of day
    if (this.droneFilter) {
      const targetFreq =
        this.timeOfDay === 'night'
          ? 270
          : this.timeOfDay === 'dusk'
            ? 340
            : this.timeOfDay === 'dawn'
              ? 430
              : 480;
      this.droneFilter.frequency.setTargetAtTime(targetFreq, now, 1.4);
    }

    // Open-air breeze opens up slightly when standing or looking up at the Golden Canopy
    if (this.windFilter) {
      const baseWind =
        this.posture === 'canopy' || this.posture === 'balcony' ? 540 : 380;
      this.windFilter.frequency.setTargetAtTime(baseWind, now, 0.8);
    }

    // Night/dusk cicada/cricket ambience fades in gently after sunset
    if (this.nightChorusGain) {
      const targetNight =
        this.timeOfDay === 'night' ? 0.022 : this.timeOfDay === 'dusk' ? 0.011 : 0.0001;
      this.nightChorusGain.gain.setTargetAtTime(targetNight, now, 1.5);
    }
  }

  /**
   * Deep cast-bronze Kandyan temple bell (used on Bow / Sanctuary Awakening)
   */
  public playBell(pitchMultiplier = 1, gainScale = 1): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const now = ctx.currentTime;
    const pan = ctx.createStereoPanner();
    pan.pan.value = (Math.random() - 0.5) * 0.18;

    const voiceDry = ctx.createGain();
    voiceDry.gain.value = 0.52 * gainScale;
    const voiceWet = ctx.createGain();
    voiceWet.gain.value = 0.78 * gainScale;

    pan.connect(voiceDry);
    pan.connect(voiceWet);
    voiceDry.connect(this.dryBus);
    voiceWet.connect(this.wetBus);

    // 1. Felt-mallet strike transient
    if (this.pinkBuffer) {
      const strike = ctx.createBufferSource();
      strike.buffer = this.pinkBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 280 * pitchMultiplier;
      bp.Q.value = 2.4;

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.32, now + 0.006);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      strike.connect(bp);
      bp.connect(sg);
      sg.connect(pan);
      strike.start(now);
      strike.stop(now + 0.12);
    }

    // 2. Inharmonic bronze bell partials with warm shimmer beating
    const base = 146.83 * pitchMultiplier; // D3 deep bronze fundamental
    const partials: Array<{ ratio: number; gain: number; decay: number }> = [
      { ratio: 0.5, gain: 0.18, decay: 6.2 }, // sub-hum
      { ratio: 1.0, gain: 0.42, decay: 5.4 }, // prime
      { ratio: 1.0035, gain: 0.24, decay: 5.1 }, // shimmer beat pair
      { ratio: 1.189, gain: 0.2, decay: 4.1 }, // minor third tierce
      { ratio: 2.0, gain: 0.22, decay: 3.4 }, // nominal octave
      { ratio: 2.756, gain: 0.11, decay: 2.3 },
      { ratio: 4.07, gain: 0.05, decay: 1.4 },
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * ratio, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain * 0.42, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(g);
      g.connect(pan);
      osc.start(now);
      osc.stop(now + decay + 0.1);
    });
  }

  /**
   * Delicate singing-bowl chime for flower offerings (pentatonic ascent per batch)
   */
  public playLotusChime(batchCount: number): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const pentatonic = [587.33, 659.25, 739.99, 880.0]; // D5, E5, F#5, A5
    const rootFreq = pentatonic[batchCount % pentatonic.length];
    const now = ctx.currentTime;

    [1, 1.5].forEach((interval, idx) => {
      const osc = ctx.createOscillator();
      const oscBeat = ctx.createOscillator();
      const g = ctx.createGain();
      const pan = ctx.createStereoPanner();
      pan.pan.value = idx === 0 ? -0.25 : 0.25;

      const t0 = now + idx * 0.09;
      osc.type = 'sine';
      oscBeat.type = 'sine';
      osc.frequency.setValueAtTime(rootFreq * interval, t0);
      oscBeat.frequency.setValueAtTime(rootFreq * interval * 1.0025, t0);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.075, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);

      osc.connect(g);
      oscBeat.connect(g);
      g.connect(pan);
      pan.connect(this.dryBus!);
      pan.connect(this.wetBus!);

      osc.start(t0);
      oscBeat.start(t0);
      osc.stop(t0 + 2.7);
      oscBeat.stop(t0 + 2.7);
    });
  }

  /**
   * Warm brass & flame resonance when lighting or dimming the oil lamps
   */
  public playLampSound(lit: boolean): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const now = ctx.currentTime;
    // Soft flame breath
    if (this.pinkBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.pinkBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(lit ? 520 : 680, now);
      bp.frequency.exponentialRampToValueAtTime(lit ? 1150 : 240, now + 0.38);
      bp.Q.value = 1.6;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      noise.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus);
      g.connect(this.wetBus);
      noise.start(now);
      noise.stop(now + 0.5);
    }

    if (lit) {
      this.playSoftChime();
    }
  }

  /**
   * Subtle wooden clack + airy exhale when toggling sandalwood incense
   */
  public playIncenseSound(lit: boolean): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(lit ? 310 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(lit ? 420 : 150, now + 0.08);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(g);
    g.connect(this.dryBus);
    g.connect(this.wetBus);
    osc.start(now);
    osc.stop(now + 0.22);

    if (lit) {
      this.playSoftChime();
    }
  }

  public playSoftChime(): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now); // A4 warm brass shimmer

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(g);
    g.connect(this.dryBus);
    g.connect(this.wetBus);
    osc.start(now);
    osc.stop(now + 2.3);
  }

  private playDistantBird(): void {
    const ctx = this.ctx;
    if (!ctx || !this.wetBus || !this.isAmbientRunning) return;

    const now = ctx.currentTime;
    const notes = [1567.98, 1760.0, 2093.0]; // G6, A6, C7 soft songbird
    const pan = ctx.createStereoPanner();
    pan.pan.value = (Math.random() - 0.5) * 1.4;

    const wetOnly = ctx.createGain();
    wetOnly.gain.value = 0.042;
    pan.connect(wetOnly);
    wetOnly.connect(this.wetBus);

    const calls = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < calls; i++) {
      const t = now + i * 0.16;
      const f = notes[Math.floor(Math.random() * notes.length)];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.11);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.35, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

      osc.connect(g);
      g.connect(pan);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  public setAmbientEnabled(enabled: boolean): void {
    if (enabled === this.isAmbientRunning) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.dryBus || !this.wetBus) return;

    if (enabled) {
      this.isAmbientRunning = true;
      const now = ctx.currentTime;

      const ambGain = ctx.createGain();
      ambGain.gain.setValueAtTime(0.0001, now);
      ambGain.gain.setTargetAtTime(1.0, now, 0.8);
      ambGain.connect(this.dryBus);
      ambGain.connect(this.wetBus);
      this.ambientGain = ambGain;

      // 1. Warm Tanpura-style Meditative Fifth Drone (D2, A2, D3, A3)
      const droneBus = ctx.createGain();
      droneBus.gain.value = 0.036;

      const dFilter = ctx.createBiquadFilter();
      dFilter.type = 'lowpass';
      dFilter.frequency.value = 340;
      dFilter.Q.value = 1.1;
      this.droneFilter = dFilter;

      // Slow breathing LFO on drone filter
      const dLfo = ctx.createOscillator();
      const dLfoGain = ctx.createGain();
      dLfo.frequency.value = 0.075;
      dLfoGain.gain.value = 85;
      dLfo.connect(dLfoGain);
      dLfoGain.connect(dFilter.frequency);
      dLfo.start(now);
      this.ambientSources.push(dLfo);

      droneBus.connect(dFilter);
      dFilter.connect(ambGain);

      const droneVoices: Array<{ freq: number; type: OscillatorType; gain: number; pan: number }> = [
        { freq: 73.42, type: 'triangle', gain: 0.45, pan: 0 },
        { freq: 110.0, type: 'sawtooth', gain: 0.18, pan: -0.28 },
        { freq: 146.83, type: 'triangle', gain: 0.28, pan: 0.24 },
        { freq: 147.2, type: 'sine', gain: 0.2, pan: -0.15 }, // gentle chorus beat
        { freq: 220.0, type: 'sine', gain: 0.11, pan: 0.3 },
      ];

      droneVoices.forEach(({ freq, type, gain, pan }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const p = ctx.createStereoPanner();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.value = gain;
        p.pan.value = pan;
        osc.connect(g);
        g.connect(p);
        p.connect(droneBus);
        osc.start(now);
        this.ambientSources.push(osc);
      });

      // 2. Courtyard Breeze (Filtered Pink Noise with Slow Sweeping Bandpass)
      if (this.pinkBuffer) {
        const windSrc = ctx.createBufferSource();
        windSrc.buffer = this.pinkBuffer;
        windSrc.loop = true;

        const wFilter = ctx.createBiquadFilter();
        wFilter.type = 'bandpass';
        wFilter.frequency.value = 400;
        wFilter.Q.value = 0.85;
        this.windFilter = wFilter;

        const wLfo = ctx.createOscillator();
        const wLfoGain = ctx.createGain();
        wLfo.frequency.value = 0.09;
        wLfoGain.gain.value = 130;
        wLfo.connect(wLfoGain);
        wLfoGain.connect(wFilter.frequency);
        wLfo.start(now);
        this.ambientSources.push(wLfo);

        const windGain = ctx.createGain();
        windGain.gain.value = 0.14;

        windSrc.connect(wFilter);
        wFilter.connect(windGain);
        windGain.connect(ambGain);
        windSrc.start(now);
        this.ambientSources.push(windSrc);

        // 3. Soft Nocturnal Courtyard Chorus (Dusk / Night only via gain)
        const nightSrc = ctx.createBufferSource();
        nightSrc.buffer = this.pinkBuffer;
        nightSrc.loop = true;

        const nBp = ctx.createBiquadFilter();
        nBp.type = 'bandpass';
        nBp.frequency.value = 4150;
        nBp.Q.value = 14;

        const nPulse = ctx.createOscillator();
        const nPulseGain = ctx.createGain();
        nPulse.frequency.value = 5.5;
        nPulseGain.gain.value = 0.5;

        const nMod = ctx.createGain();
        nMod.gain.value = 0.5;
        nPulse.connect(nPulseGain);
        nPulseGain.connect(nMod.gain);
        nPulse.start(now);
        this.ambientSources.push(nPulse);

        const nMaster = ctx.createGain();
        nMaster.gain.value = 0.0001;
        this.nightChorusGain = nMaster;

        nightSrc.connect(nBp);
        nBp.connect(nMod);
        nMod.connect(nMaster);
        nMaster.connect(ambGain);
        nightSrc.start(now);
        this.ambientSources.push(nightSrc);
      }

      this.applyAcousticEnvironment();

      // 4. Gentle Ecological / Distant Temple Bell Scheduler
      let tickCount = 0;
      this.schedulerId = window.setInterval(() => {
        if (!this.isAmbientRunning) return;
        tickCount++;

        if ((this.timeOfDay === 'dawn' || this.timeOfDay === 'day') && Math.random() < 0.55) {
          this.playDistantBird();
        }

        // Occasional distant soft monastery bell every ~25s
        if (tickCount % 5 === 0 && Math.random() < 0.7) {
          this.playBell(2.0, 0.22);
        }
      }, 4800);
    } else {
      this.isAmbientRunning = false;
      if (this.schedulerId !== null) {
        clearInterval(this.schedulerId);
        this.schedulerId = null;
      }

      const oldAmb = this.ambientGain;
      const oldSources = this.ambientSources;
      this.ambientGain = null;
      this.droneFilter = null;
      this.windFilter = null;
      this.nightChorusGain = null;
      this.ambientSources = [];

      if (oldAmb && this.ctx) {
        const now = this.ctx.currentTime;
        oldAmb.gain.setTargetAtTime(0.0001, now, 0.25);
      }

      window.setTimeout(() => {
        oldSources.forEach((src) => {
          try {
            src.stop();
            src.disconnect();
          } catch {
            // ignore already stopped
          }
        });
        oldAmb?.disconnect();
      }, 950);
    }
  }

  public dispose(): void {
    this.setAmbientEnabled(false);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const soundscape = new ShrineSoundscape();
