// Soft procedural Web Audio ambient music-box & romantic sound effects engine
// Never autoplays; starts only after explicit user interaction.

export type SfxName = 'paper' | 'chime' | 'envelope' | 'tick' | 'photo' | 'firework';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customSrc = '';
  private playing = false;
  private muted = false;
  private volume = 0.45;
  private ducked = false;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.effectiveVolume();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private effectiveVolume(): number {
    if (this.muted) return 0;
    return this.ducked ? this.volume * 0.22 : this.volume;
  }

  public setCustomTrack(src: string) {
    if (src === this.customSrc) return;
    this.customSrc = src;
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (src && this.playing) {
      this.stopMusicBoxLoop();
      this.startCustomAudio();
    }
  }

  private startCustomAudio() {
    if (!this.customSrc) return;
    const audio = new Audio(this.customSrc);
    audio.loop = true;
    audio.volume = this.effectiveVolume();
    audio.play().catch(() => {});
    this.customAudio = audio;
  }

  public startAmbient() {
    this.playing = true;
    this.ensureContext();
    if (this.customSrc) {
      this.stopMusicBoxLoop();
      if (!this.customAudio) {
        this.startCustomAudio();
      } else {
        this.customAudio.volume = this.effectiveVolume();
        this.customAudio.play().catch(() => {});
      }
      return;
    }
    this.startMusicBoxLoop();
  }

  public pauseAmbient() {
    this.playing = false;
    this.stopMusicBoxLoop();
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.syncGain();
  }

  public setMuted(m: boolean) {
    this.muted = m;
    this.syncGain();
  }

  public setDucked(duck: boolean) {
    this.ducked = duck;
    this.syncGain();
  }

  private syncGain() {
    const val = this.effectiveVolume();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.volume = val;
    }
  }

  private startMusicBoxLoop() {
    if (this.musicTimer !== null) return;
    // Gentle F-major / D-minor celestial music-box arpeggio
    const melody = [
      261.63, 329.63, 392.0, 523.25, 440.0, 392.0,
      293.66, 349.23, 440.0, 587.33, 523.25, 440.0,
      220.0, 329.63, 392.0, 493.88, 440.0, 329.63,
      261.63, 349.23, 440.0, 523.25, 392.0, 329.63,
    ];
    const playNext = () => {
      if (!this.playing || this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const freq = melody[this.noteIndex % melody.length];
      this.noteIndex++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    };
    playNext();
    this.musicTimer = window.setInterval(playNext, 1350);
  }

  private stopMusicBoxLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playSfx(name: SfxName) {
    if (this.muted || !this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (name === 'chime') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        g.gain.setValueAtTime(0.0001, now + i * 0.07);
        g.gain.linearRampToValueAtTime(0.12, now + i * 0.07 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.85);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.9);
      });
      return;
    }

    if (name === 'tick') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
      return;
    }

    if (name === 'paper' || name === 'envelope' || name === 'photo') {
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = name === 'envelope' ? 1100 : name === 'photo' ? 800 : 1600;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      noise.start(now);
      return;
    }

    if (name === 'firework') {
      const bufferSize = Math.floor(ctx.sampleRate * 0.35);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      noise.start(now);
    }
  }
}

export const soundEngine = new SoundEngine();
