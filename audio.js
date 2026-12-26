/**
 * Bonsai Centrifuge — Web Audio Synthesizer
 * Generates clean, relaxing sound effects without external audio assets.
 */

class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, type = 'sine', volume = 0.12, endFreq = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this._playTone(520, 0.06, 'triangle', 0.08, 380);
  }

  playRotate() {
    this._playTone(260, 0.09, 'sine', 0.07, 340);
  }

  playCollect() {
    this._playTone(587.33, 0.14, 'sine', 0.12, 880);
  }

  playIncorrect() {
    this._playTone(190, 0.18, 'triangle', 0.1, 130);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.22, 'sine', 0.11), i * 90);
    });
  }

  playGameOver() {
    const notes = [392.0, 311.13, 261.63];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.24, 'triangle', 0.1), i * 120);
    });
  }
}
