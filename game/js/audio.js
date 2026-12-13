// Original synthesized sounds (WebAudio, no audio files): cast whoosh,
// bobber plop, nibble ticks, the bite ding, reel clicks, splash, catch
// fanfare, line snap and the coin chime.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  noise(dur, gain = 0.1, delay = 0, low = 400) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = low;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t0);
  }

  castWhoosh() { this.noise(0.35, 0.08, 0, 900); }
  plop() { this.tone(320, 0.16, 'sine', 0.14, 90); this.noise(0.12, 0.05, 0, 600); }
  nibble() { this.tone(660, 0.07, 'triangle', 0.06); }
  biteDing() { this.tone(1180, 0.28, 'triangle', 0.16); this.tone(1560, 0.34, 'triangle', 0.12, null, 0.09); }
  hookSet() { this.noise(0.18, 0.12, 0, 1400); this.tone(220, 0.2, 'sawtooth', 0.05, 330); }
  reelClick() { this.noise(0.03, 0.035, 0, 2400); }
  splash() { this.noise(0.4, 0.14, 0, 800); }
  snap() { this.tone(1400, 0.12, 'square', 0.1, 180); this.noise(0.2, 0.1, 0, 2000); }
  coin() { this.tone(990, 0.12, 'triangle', 0.12); this.tone(1320, 0.2, 'triangle', 0.12, null, 0.08); }
  catchFanfare(rare) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => this.tone(n, 0.32, 'triangle', 0.13, null, i * 0.11));
  }
}
