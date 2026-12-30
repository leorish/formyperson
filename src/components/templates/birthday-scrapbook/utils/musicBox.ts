// Gentle Web Audio API music-box lullaby & playful sound effects (starts muted; user-initiated only)

const MELODY_NOTES: Array<{ freq: number; duration: number }> = [
  // Gentle music-box "Happy Birthday" in F major, slow dreamy tempo
  { freq: 523.25, duration: 0.45 }, // C5
  { freq: 523.25, duration: 0.35 }, // C5
  { freq: 587.33, duration: 0.8 },  // D5
  { freq: 523.25, duration: 0.8 },  // C5
  { freq: 698.46, duration: 0.8 },  // F5
  { freq: 659.25, duration: 1.45 }, // E5

  { freq: 523.25, duration: 0.45 }, // C5
  { freq: 523.25, duration: 0.35 }, // C5
  { freq: 587.33, duration: 0.8 },  // D5
  { freq: 523.25, duration: 0.8 },  // C5
  { freq: 783.99, duration: 0.8 },  // G5
  { freq: 698.46, duration: 1.45 }, // F5

  { freq: 523.25, duration: 0.45 }, // C5
  { freq: 523.25, duration: 0.35 }, // C5
  { freq: 1046.5, duration: 0.8 },  // C6
  { freq: 880.0, duration: 0.8 },   // A5
  { freq: 698.46, duration: 0.8 },  // F5
  { freq: 659.25, duration: 0.8 },  // E5
  { freq: 587.33, duration: 1.35 }, // D5

  { freq: 932.33, duration: 0.45 }, // Bb5
  { freq: 932.33, duration: 0.35 }, // Bb5
  { freq: 880.0, duration: 0.8 },   // A5
  { freq: 698.46, duration: 0.8 },  // F5
  { freq: 783.99, duration: 0.8 },  // G5
  { freq: 698.46, duration: 1.8 },  // F5
];

class GentleMusicBox {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, lengthSec: number, gainPeak = 0.052, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + lengthSec * 1.35);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(gainPeak * 0.2, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + lengthSec * 0.65);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(ctx.destination);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + lengthSec * 1.45);
    overtone.stop(now + lengthSec * 0.75);
  }

  public start() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlaying = true;
    this.scheduleNext();
  }

  private scheduleNext() {
    if (!this.isPlaying) return;
    const note = MELODY_NOTES[this.noteIndex % MELODY_NOTES.length];
    this.playTone(note.freq, note.duration);
    this.noteIndex = (this.noteIndex + 1) % MELODY_NOTES.length;
    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, note.duration * 1000);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  /** Soft sparkle chime on slide transition or gentle click */
  public playSparkleChime() {
    if (!this.isPlaying) return;
    this.playTone(1046.5, 0.3, 0.032);
    window.setTimeout(() => {
      if (this.isPlaying) this.playTone(1318.5, 0.36, 0.028);
    }, 85);
  }

  /** Cute bubbly wooden pop for vintage buttons, fortunes, and mushroom boops */
  public playPop(pitchOffset = 0) {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 420 + (pitchOffset % 6) * 48;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.75, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Warm sweet heart ding for hugs and heart bursts */
  public playHeartDing() {
    if (!this.isPlaying) return;
    this.playTone(783.99, 0.25, 0.042);
    window.setTimeout(() => {
      if (this.isPlaying) this.playTone(1174.66, 0.4, 0.036);
    }, 75);
  }

  /** Soft breathy puff + twinkle when blowing out a birthday candle */
  public playCandleBlow() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle filtered noise puff
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    window.setTimeout(() => {
      if (this.isPlaying) this.playTone(987.77, 0.32, 0.03);
    }, 110);
  }

  /** Joyful rising celesta arpeggio for secrets, wishes, and confetti bursts */
  public playCelebrationFanfare() {
    if (!this.isPlaying) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        if (this.isPlaying) this.playTone(freq, 0.42, 0.04);
      }, idx * 75);
    });
  }
}

export const musicBox = new GentleMusicBox();
