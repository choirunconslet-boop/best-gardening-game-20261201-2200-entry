// Petal Patch — tiny synthesised sounds (WebAudio, no audio files).
// Every effect is an oscillator blip so the game ships zero media.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (context === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, duration, type, volume, when) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const start = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'plant':
      tone(320, 0.12, 'triangle', 0.16);
      tone(480, 0.1, 'triangle', 0.1, 0.06);
      break;
    case 'water':
      tone(700, 0.18, 'sine', 0.12);
      tone(520, 0.22, 'sine', 0.1, 0.08);
      break;
    case 'harvest':
      tone(523, 0.1, 'triangle', 0.16);
      tone(659, 0.1, 'triangle', 0.16, 0.07);
      tone(784, 0.16, 'triangle', 0.16, 0.14);
      break;
    case 'coin':
      tone(988, 0.09, 'sine', 0.14);
      tone(1319, 0.14, 'sine', 0.12, 0.06);
      break;
    case 'error':
      tone(140, 0.16, 'square', 0.07);
      break;
    case 'day':
      tone(392, 0.12, 'triangle', 0.14);
      tone(523, 0.18, 'triangle', 0.14, 0.1);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, i * 0.12));
      break;
    case 'click':
      tone(600, 0.05, 'triangle', 0.08);
      break;
    default:
      break;
  }
}
