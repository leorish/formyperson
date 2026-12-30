// Original Web Audio API soft instrumental loop player for licensed in-studio ambient tracks.
// Requires user interaction to start (respecting browser autoplay policies).

class AmbientPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private playing = false;
  private trackId = 'warm-music-box';
  private volume = 0.45;
  private step = 0;

  private readonly melodies: Record<string, number[]> = {
    'warm-music-box': [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99, 880.0, 659.25, 523.25, 659.25],
    'rainy-cafe-keys': [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 392.0, 493.88, 587.33, 440.0, 392.0, 349.23],
    'twilight-chimes': [440.0, 554.37, 659.25, 880.0, 739.99, 659.25, 554.37, 493.88, 659.25, 587.33, 493.88, 440.0],
  };

  private playNote(freq: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.trackId === 'rainy-cafe-keys' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.02, Math.min(0.18, this.volume * 0.16));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  public start(trackId: string, volume = 0.45) {
    this.trackId = trackId || 'warm-music-box';
    this.volume = volume;
    if (this.playing) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.playing = true;
    const notes = this.melodies[this.trackId] ?? this.melodies['warm-music-box'];
    this.playNote(notes[this.step % notes.length]);
    this.step += 1;

    this.timer = window.setInterval(() => {
      if (!this.playing) return;
      const seq = this.melodies[this.trackId] ?? this.melodies['warm-music-box'];
      this.playNote(seq[this.step % seq.length]);
      this.step += 1;
    }, 680);
  }

  public setVolume(volume: number) {
    this.volume = volume;
  }

  public setTrack(trackId: string) {
    this.trackId = trackId;
    this.step = 0;
  }

  public stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  public isPlaying() {
    return this.playing;
  }
}

export const ambientPlayer = new AmbientPlayer();
