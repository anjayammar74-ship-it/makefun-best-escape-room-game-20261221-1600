// Every sound is synthesized: clicks, the hatch bell, lock clunks, the
// stove catching, a cat purr. Nothing is loaded; M mutes.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, freq = 800, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export function playCue(cue) {
  switch (cue) {
    case 'click': tone(620, 0.05, 'triangle', 0.05); break;
    case 'pick': tone(880, 0.07, 'triangle', 0.07); tone(1174, 0.09, 'triangle', 0.06, null, 0.05); break;
    case 'plop': tone(320, 0.16, 'sine', 0.12, 140); noise(0.1, 0.04, 600); break;
    case 'stir': noise(0.22, 0.05, 900); tone(240, 0.12, 'sine', 0.04, 300); break;
    case 'fire': noise(0.7, 0.14, 500); tone(90, 0.6, 'sine', 0.1, 60); break;
    case 'bell': tone(1568, 0.5, 'sine', 0.12); tone(2093, 0.4, 'sine', 0.06); tone(1568, 0.5, 'sine', 0.1, null, 0.28); break;
    case 'unlock': tone(196, 0.12, 'square', 0.07); noise(0.12, 0.1, 1200, 0.05); tone(392, 0.25, 'triangle', 0.1, null, 0.12); break;
    case 'rattle': noise(0.18, 0.09, 1800); tone(140, 0.15, 'square', 0.05); break;
    case 'beep': tone(1046, 0.08, 'square', 0.05); break;
    case 'buzz': tone(160, 0.3, 'sawtooth', 0.07); break;
    case 'ratchet': noise(0.06, 0.08, 2400); tone(520, 0.05, 'square', 0.04); break;
    case 'screw': noise(0.3, 0.05, 2000); tone(740, 0.2, 'triangle', 0.05, 990); break;
    case 'paper': noise(0.18, 0.05, 3000); break;
    case 'fridge': tone(120, 0.3, 'sine', 0.06, 90); noise(0.2, 0.04, 700); break;
    case 'drawer': noise(0.25, 0.07, 500); break;
    case 'rustle': noise(0.2, 0.06, 1600); break;
    case 'jar': tone(1320, 0.18, 'sine', 0.06); break;
    case 'chill': tone(880, 0.3, 'sine', 0.06, 1320); break;
    case 'radio': noise(0.4, 0.05, 1200); tone(440, 0.15, 'sine', 0.03); break;
    case 'purr': tone(55, 0.9, 'sine', 0.14, 50); tone(110, 0.9, 'sine', 0.05, 100); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.45, 'triangle', 0.11, null, i * 0.16)); break;
    case 'lost': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.2)); noise(1.2, 0.08, 400); break;
    default: break;
  }
}
