// Tiny WebAudio chimes, synthesised — no audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  unlock() { ensure(); },
  find(streak) { // a rising two-note chime, higher as the streak grows
    const base = 660 + Math.min(streak, 8) * 45;
    tone(base, 0, 0.22);
    tone(base * 1.5, 0.09, 0.3);
  },
  miss() { tone(196, 0, 0.2, 'triangle', 0.1); tone(147, 0.08, 0.26, 'triangle', 0.1); },
  hint() { tone(880, 0, 0.18); tone(1175, 0.12, 0.24); },
  click() { tone(520, 0, 0.08, 'triangle', 0.06); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42)); },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.1)); },
};
