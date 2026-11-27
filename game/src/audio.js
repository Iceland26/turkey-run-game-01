// audio.js — every sound in Gobble on the Run is synthesised with WebAudio at play time:
// oscillators and filtered noise, no audio files, no network. A lazy AudioContext wakes on the
// first user gesture; screenshot scenes never create one, so stills stay silent and offline.

function sweep(osc, from, to, start, seconds) {
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
}

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
  }

  /** Create (or resume) the context; call from a user gesture before playing anything. */
  unlock() {
    if (this.context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      this.context = new AudioCtor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.35;
  }

  tone(type, from, to, seconds, volume = 0.5, delay = 0) {
    if (this.context === null || this.muted) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    sweep(osc, from, to, start, seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  noise(seconds, volume = 0.3, delay = 0, cutoff = 1200) {
    if (this.context === null || this.muted) return;
    const start = this.context.currentTime + delay;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = this.context.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(this.master);
    source.start(start);
  }

  /** Short rising chirp as the turkey leaves the ground. */
  playJump() {
    this.tone('square', 320, 720, 0.14, 0.25);
  }

  /** Bright two-note sparkle for a snatched cob of corn. */
  playCorn() {
    this.tone('triangle', 880, 880, 0.07, 0.4);
    this.tone('triangle', 1320, 1320, 0.1, 0.4, 0.06);
  }

  /** Thud plus squawk when an obstacle lands a hit. */
  playHit() {
    this.noise(0.18, 0.5, 0, 700);
    this.tone('sawtooth', 420, 140, 0.22, 0.4);
  }

  /** The turkey's own voice: a fast descending gobble. */
  playGobble() {
    for (let i = 0; i < 5; i += 1) this.tone('sawtooth', 300 - i * 28, 190, 0.07, 0.22, i * 0.07);
  }

  /** Two rising alarm notes when the farmer gets dangerously close. */
  playAlarm() {
    this.tone('square', 660, 660, 0.1, 0.3);
    this.tone('square', 660, 660, 0.12, 0.3, 0.14);
  }

  /** Little brass-ish fanfare for reaching the Freedom Gate. */
  playFanfare() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((note, i) => this.tone('triangle', note, note, 0.22, 0.45, i * 0.13));
    this.tone('triangle', 1318, 1318, 0.4, 0.45, notes.length * 0.13);
  }

  /** Sad trombone slide for the caught screen. */
  playCaught() {
    this.tone('sawtooth', 392, 370, 0.25, 0.3);
    this.tone('sawtooth', 370, 349, 0.25, 0.3, 0.24);
    this.tone('sawtooth', 349, 311, 0.55, 0.3, 0.48);
  }
}
