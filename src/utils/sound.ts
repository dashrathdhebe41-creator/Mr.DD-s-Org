const MUTE_KEY = 'chainfold_muted_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage failures in restricted frames
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTileTap(): void {
    this.playTone(460, 0.04, 'triangle', 0.06);
  }

  public playBackspace(): void {
    this.playTone(270, 0.045, 'sine', 0.05);
  }

  public playError(): void {
    this.playTone(170, 0.08, 'triangle', 0.07, 0);
    this.playTone(145, 0.09, 'triangle', 0.07, 0.07);
  }

  public playTileFlip(status: 'exact' | 'present' | 'absent', index: number): void {
    const delay = index * 0.055;
    if (status === 'exact') {
      this.playTone(587.33 + index * 35, 0.09, 'sine', 0.065, delay);
    } else if (status === 'present') {
      this.playTone(440 + index * 20, 0.08, 'triangle', 0.05, delay);
    } else {
      this.playTone(220, 0.06, 'sine', 0.035, delay);
    }
  }

  public playHint(tier: 1 | 2 | 3): void {
    if (tier === 1) {
      this.playTone(523.25, 0.1, 'sine', 0.06, 0);
    } else if (tier === 2) {
      this.playTone(523.25, 0.09, 'sine', 0.06, 0);
      this.playTone(659.25, 0.12, 'sine', 0.065, 0.07);
    } else {
      this.playTone(440, 0.1, 'triangle', 0.06, 0);
      this.playTone(554.37, 0.12, 'triangle', 0.06, 0.07);
    }
  }

  public playLinkSolved(): void {
    this.playTone(523.25, 0.12, 'sine', 0.075, 0);
    this.playTone(783.99, 0.18, 'sine', 0.08, 0.09);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.08, idx * 0.085);
    });
  }
}

export const sound = new SoundEngine();
