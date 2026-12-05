/**
 * GoldenHour — CPR Rhythmic Compression Metronome Engine
 * Generates an audio beat at 110 BPM (Target range 100-120 compressions/min)
 * Uses Web Audio API for zero-latency, high-precision timing without external audio files.
 */

class CprMetronome {
  constructor() {
    this.audioCtx = null;
    this.bpm = 110;
    this.isPlaying = false;
    this.timerId = null;
    this.beatCount = 0;
    this.onBeatCallback = null;
  }

  init() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
  }

  start(onBeat) {
    this.stop();
    this.init();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    this.isPlaying = true;
    this.beatCount = 0;
    this.onBeatCallback = onBeat;

    const intervalMs = (60 / this.bpm) * 1000;

    const playClick = () => {
      if (!this.isPlaying) return;

      this.beatCount++;
      if (this.audioCtx) {
        try {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();

          // High pitch accent for beat 1 of 30, solid tone for rest
          osc.frequency.value = (this.beatCount % 30 === 1) ? 950 : 750;
          osc.type = 'sine';

          gain.gain.setValueAtTime(0.22, this.audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.08);

          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
          };

          osc.start();
          osc.stop(this.audioCtx.currentTime + 0.08);
        } catch (_) {}
      }

      if (typeof this.onBeatCallback === 'function') {
        this.onBeatCallback(this.beatCount);
      }
    };

    playClick();
    this.timerId = setInterval(playClick, intervalMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.beatCount = 0;
  }
}

const cprMetronome = new CprMetronome();
if (typeof window !== 'undefined') {
  window.cprMetronome = cprMetronome;
}
