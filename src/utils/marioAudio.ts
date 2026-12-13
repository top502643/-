class MarioAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopBgm();
    }
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  public playJump(isBig: boolean): void {
    const base = isBig ? 260 : 340;
    this.playTone(base, 0.16, 'square', 0.06, 0, base * 2.1);
  }

  public playCoin(): void {
    this.playTone(987.77, 0.07, 'square', 0.06, 0);
    this.playTone(1318.51, 0.22, 'square', 0.06, 0.07);
  }

  public playStomp(): void {
    this.playTone(440, 0.09, 'triangle', 0.09, 0, 140);
  }

  public playKick(): void {
    this.playTone(220, 0.08, 'square', 0.07, 0, 520);
  }

  public playBrickBreak(): void {
    this.playTone(180, 0.06, 'sawtooth', 0.08, 0, 75);
    this.playTone(130, 0.08, 'square', 0.06, 0.04, 55);
  }

  public playBlockBump(): void {
    this.playTone(170, 0.08, 'triangle', 0.08, 0, 110);
  }

  public playPowerUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, 0.08, 'square', 0.055, i * 0.06);
    });
  }

  public playPowerDown(): void {
    const notes = [659.25, 523.25, 392.0, 261.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.09, 'sawtooth', 0.055, i * 0.065);
    });
  }

  public playFireball(): void {
    this.playTone(720, 0.08, 'sawtooth', 0.05, 0, 280);
  }

  public playOneUp(): void {
    const notes = [329.63, 392.0, 659.25, 523.25, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.09, 'square', 0.06, i * 0.075);
    });
  }

  public playDeath(): void {
    this.stopBgm();
    const notes = [493.88, 659.25, 659.25, 659.25, 587.33, 523.25, 493.88, 392.0, 329.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.13, 'square', 0.06, i * 0.11);
    });
  }

  public playStageClear(): void {
    this.stopBgm();
    const notes = [
      { f: 392.0, d: 0.1, t: 0 },
      { f: 523.25, d: 0.1, t: 0.1 },
      { f: 659.25, d: 0.1, t: 0.2 },
      { f: 783.99, d: 0.12, t: 0.3 },
      { f: 659.25, d: 0.1, t: 0.44 },
      { f: 783.99, d: 0.35, t: 0.56 },
    ];
    notes.forEach((n) => {
      this.playTone(n.f, n.d, 'square', 0.06, n.t);
    });
  }

  public startBgm(theme: 'overworld' | 'underground' | 'sunset'): void {
    this.stopBgm();
    if (this.muted || !this.bgmEnabled) return;

    const overworldMelody = [
      659, 659, 0, 659, 0, 523, 659, 0,
      784, 0, 0, 0, 392, 0, 0, 0,
      523, 0, 0, 392, 0, 0, 330, 0,
      0, 440, 0, 494, 0, 466, 440, 0,
    ];
    const undergroundMelody = [
      262, 523, 220, 440, 233, 466, 0, 0,
      262, 523, 220, 440, 233, 466, 0, 0,
      175, 349, 147, 294, 156, 311, 0, 0,
      175, 349, 147, 294, 156, 311, 0, 0,
    ];
    const sunsetMelody = [
      587, 0, 659, 784, 0, 659, 587, 494,
      523, 0, 587, 659, 0, 523, 440, 0,
      392, 440, 494, 587, 0, 523, 494, 440,
      392, 0, 494, 587, 659, 0, 587, 0,
    ];

    const melody =
      theme === 'underground'
        ? undergroundMelody
        : theme === 'sunset'
          ? sunsetMelody
          : overworldMelody;

    this.bgmStep = 0;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmEnabled) return;
      const freq = melody[this.bgmStep % melody.length];
      if (freq > 0) {
        this.playTone(freq, 0.11, 'triangle', 0.025, 0);
      }
      this.bgmStep++;
    }, 155);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const marioAudio = new MarioAudioEngine();
