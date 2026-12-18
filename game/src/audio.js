// Tiny WebAudio synth: no audio files, every sound is an oscillator blip.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gain = 0.08) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function playSound(name) {
  if (name === "play") { tone(520, 0, 0.12, "triangle"); tone(780, 0.06, 0.14, "triangle"); }
  else if (name === "hit") { tone(160, 0, 0.2, "sawtooth", 0.06); tone(90, 0.03, 0.24, "square", 0.04); }
  else if (name === "shield") { tone(340, 0, 0.18, "sine"); tone(510, 0.05, 0.2, "sine"); }
  else if (name === "draw") { tone(660, 0, 0.08, "triangle", 0.05); }
  else if (name === "win") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, "triangle", 0.09)); }
  else if (name === "loss") { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, "sine", 0.09)); }
  else if (name === "click") { tone(440, 0, 0.06, "triangle", 0.04); }
}
