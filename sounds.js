// Sound synthesis with Web Audio API for each plant type
let audioCtx = null;

export function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Bell tone (cherry blossom)
function playBell() {
  const ctx = getAudioContext();
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const gain2 = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, t);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(1320, t);

  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
  gain2.gain.setValueAtTime(0.15, t);
  gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

  osc.connect(gain);
  osc2.connect(gain2);
  gain.connect(ctx.destination);
  gain2.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 1.2);
  osc2.start(t);
  osc2.stop(t + 0.8);
}

// Soft pad (hibiscus)
function playPad() {
  const ctx = getAudioContext();
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(330, t);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(335, t); // slight detune for warmth

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(600, t);
  filter.frequency.linearRampToValueAtTime(300, t + 1.5);

  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.2, t + 0.1);
  gain.gain.linearRampToValueAtTime(0.15, t + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);

  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 1.5);
  osc2.start(t);
  osc2.stop(t + 1.5);
}

// Pluck (sunflower)
function playPluck() {
  const ctx = getAudioContext();
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(523, t);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3000, t);
  filter.frequency.exponentialRampToValueAtTime(200, t + 0.3);

  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.4);
}

// Chime (tulip)
function playChime() {
  const ctx = getAudioContext();
  const t = ctx.currentTime;

  const frequencies = [1047, 1319, 1568];
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.12, t + i * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8 + i * 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t + i * 0.05);
    osc.stop(t + 0.8 + i * 0.1);
  });
}

// Bass note (mushroom)
function playBass() {
  const ctx = getAudioContext();
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(82, t);
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(82, t);

  gain.gain.setValueAtTime(0.35, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

  osc.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.8);
  osc2.start(t);
  osc2.stop(t + 0.8);
}

export const plantTypes = [
  { name: 'Campana', play: playBell, emoji: '\u{1F338}', color: '#ff69b4' },
  { name: 'Pad', play: playPad, emoji: '\u{1F33A}', color: '#da70d6' },
  { name: 'Pluck', play: playPluck, emoji: '\u{1F33B}', color: '#f4c430' },
  { name: 'Chime', play: playChime, emoji: '\u{1F337}', color: '#ba55d3' },
  { name: 'Bajo', play: playBass, emoji: '\u{1F344}', color: '#9370db' },
];
