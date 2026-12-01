// Harvest Hollow — synthesized sounds, all made with the Web Audio API
// in code. No sound file is loaded: a soft pluck for planting, a water
// splash for watering, a chime for harvesting that rises with the streak,
// a low caw for the crow, and a short fanfare for the Harvest Festival.

export function makeAudio() {
  return { context: null, muted: false };
}

function ensureContext(audio) {
  if (audio.context) return audio.context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audio.context = new Ctor();
  } catch (err) {
    audio.context = null;
  }
  return audio.context;
}

function tone(audio, frequency, startAt, length, kind, loudness) {
  const ctx = ensureContext(audio);
  if (!ctx || audio.muted) return;
  if (ctx.state === 'suspended') ctx.resume();
  const voice = ctx.createOscillator();
  const gain = ctx.createGain();
  voice.type = kind;
  voice.frequency.value = frequency;
  const now = ctx.currentTime + startAt;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(loudness, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  voice.connect(gain);
  gain.connect(ctx.destination);
  voice.start(now);
  voice.stop(now + length + 0.05);
}

export function playPlant(audio) {
  tone(audio, 392, 0, 0.16, 'triangle', 0.16);
  tone(audio, 523, 0.06, 0.18, 'triangle', 0.12);
}

export function playWater(audio) {
  tone(audio, 900, 0, 0.12, 'sine', 0.10);
  tone(audio, 620, 0.08, 0.14, 'sine', 0.10);
  tone(audio, 440, 0.16, 0.16, 'sine', 0.08);
}

export function playHarvest(audio, streak) {
  const base = 523 * (1 + 0.12 * (streak - 1));
  tone(audio, base, 0, 0.18, 'sine', 0.16);
  tone(audio, base * 1.25, 0.07, 0.22, 'sine', 0.14);
  tone(audio, base * 1.5, 0.14, 0.28, 'sine', 0.12);
}

export function playCrow(audio) {
  tone(audio, 220, 0, 0.22, 'sawtooth', 0.08);
  tone(audio, 180, 0.2, 0.26, 'sawtooth', 0.08);
}

export function playFanfare(audio) {
  const notes = [523, 659, 784, 1047];
  notes.forEach((note, i) => tone(audio, note, i * 0.12, 0.3, 'triangle', 0.15));
}

export function playClick(audio) {
  tone(audio, 700, 0, 0.07, 'sine', 0.08);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
