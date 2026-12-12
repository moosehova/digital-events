// A soft music-box arrangement of Pachelbel's Canon in D (public domain), played with the
// Web Audio API, so no audio file is needed. Swap for a real track per couple if you like.

const CHORDS = [
  [62, 66, 69, 74], [61, 64, 69, 73], [62, 66, 71, 74], [61, 66, 69, 73],
  [62, 67, 71, 74], [62, 66, 69, 74], [62, 67, 71, 74], [61, 64, 69, 76],
];
const BASS = [50, 45, 47, 42, 43, 38, 43, 45];
const MELODY = [78, 76, 74, 73, 71, 69, 71, 73]; // one note per chord, the famous descending line
const BEAT = 60 / 66;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class MusicBox {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private next = 0;
  private step = 0;
  playing = false;

  start() {
    if (this.playing) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = this.ctx ?? new AC();
    void this.ctx.resume();
    this.out = this.ctx.createGain();
    this.out.gain.value = 0;
    this.out.gain.linearRampToValueAtTime(0.32, this.ctx.currentTime + 1.2);
    this.out.connect(this.ctx.destination);
    this.next = this.ctx.currentTime + 0.1;
    this.playing = true;
    this.timer = setInterval(() => this.schedule(), 80);
  }

  stop() {
    if (!this.playing || !this.ctx || !this.out) return;
    this.playing = false;
    if (this.timer) clearInterval(this.timer);
    const g = this.out;
    g.gain.cancelScheduledValues(this.ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.6);
    setTimeout(() => g.disconnect(), 700);
  }

  private note(m: number, t: number, len: number, vol: number, bass = false) {
    const ctx = this.ctx!, g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(this.out!);
    const parts = bass ? [[1, "sine", 1]] : [[1, "sine", 1], [2, "triangle", 0.18], [3, "sine", 0.06]];
    for (const [mul, type, amp] of parts as [number, OscillatorType, number][]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type;
      o.frequency.value = hz(m) * mul;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + len + 0.05);
    }
  }

  private schedule() {
    const ctx = this.ctx!;
    while (this.next < ctx.currentTime + 0.4) {
      const bar = Math.floor(this.step / 4) % 8, i = this.step % 4, t = this.next;
      const chord = CHORDS[bar];
      this.note(chord[[0, 2, 1, 3][i]], t, 1.6, 0.16);
      if (i === 0) {
        this.note(BASS[bar], t, BEAT * 2.2, 0.22, true);
        if (Math.floor(this.step / 32) % 2 === 1) this.note(MELODY[bar], t, BEAT * 2.4, 0.13);
      }
      this.next += BEAT / 2;
      this.step++;
    }
  }
}
