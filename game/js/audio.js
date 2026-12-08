// Synthesised match sounds with WebAudio: no audio files needed.
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = audio(); if (!a) return;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  osc.connect(g).connect(a.destination);
  osc.start(); osc.stop(a.currentTime + dur);
}
function noise(dur, gain, freq) {
  const a = audio(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start();
}
export const sounds = {
  kick(power = 0.5) { tone(95, 0.12, 'sine', 0.16, -45); noise(0.06, 0.05 + power * 0.06, 700); },
  pass() { tone(140, 0.08, 'sine', 0.09, -50); },
  tackle() { noise(0.14, 0.14, 420); },
  post() { tone(1180, 0.5, 'triangle', 0.1, -160); },
  whistle(n = 1) { for (let i = 0; i < n; i++) setTimeout(() => tone(2350, 0.22, 'square', 0.045), i * 300); },
  cheer() { noise(1.8, 0.22, 1100); tone(523, 0.5, 'triangle', 0.07); setTimeout(() => tone(659, 0.6, 'triangle', 0.07), 160); setTimeout(() => tone(784, 0.9, 'triangle', 0.08), 330); },
  groan() { noise(1.1, 0.12, 520); tone(220, 0.7, 'triangle', 0.06, -70); },
};
