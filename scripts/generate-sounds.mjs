// Synthesizes the quiz sound effects into assets/sounds/*.wav (16-bit mono PCM).
// Run: node scripts/generate-sounds.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');

const TAU = Math.PI * 2;
const sine = (p) => Math.sin(TAU * p);
const triangle = (p) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);

/** A single note: frequency (or {from,to} glide), start, duration, envelope and timbre. */
function render(totalSeconds, notes) {
  const n = Math.ceil(totalSeconds * RATE);
  const buf = new Float32Array(n);
  for (const note of notes) {
    const { start = 0, dur, gain = 0.5, attack = 0.004, decay = 6, wave = 'bell' } = note;
    const s0 = Math.floor(start * RATE);
    const len = Math.floor(dur * RATE);
    let phase = 0;
    for (let i = 0; i < len && s0 + i < n; i++) {
      const t = i / RATE;
      const f = typeof note.freq === 'number' ? note.freq : note.freq.from + (note.freq.to - note.freq.from) * (i / len);
      phase += f / RATE;
      const env = Math.min(1, t / attack) * Math.exp(-decay * t) * Math.min(1, (len - i) / (0.01 * RATE));
      let v;
      if (wave === 'bell') v = sine(phase) + 0.35 * sine(phase * 2) + 0.12 * sine(phase * 3.01);
      else if (wave === 'soft') v = 0.7 * triangle(phase) + 0.3 * sine(phase);
      else if (wave === 'click') v = sine(phase) * 0.8 + (Math.random() * 2 - 1) * Math.exp(-t * 900) * 0.6;
      else v = sine(phase);
      buf[s0 + i] += v * env * gain;
    }
  }
  return buf;
}

function writeWav(name, samples) {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const scale = peak > 0.89 ? 0.89 / peak : 1; // headroom, no clipping
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(s * scale * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(join(OUT, `${name}.wav`), Buffer.concat([header, data]));
  console.log(`${name}.wav  ${(samples.length / RATE).toFixed(2)}s`);
}

mkdirSync(OUT, { recursive: true });

// Two bright rising bell notes.
writeWav('correct', render(0.55, [
  { freq: 1046.5, start: 0, dur: 0.18, gain: 0.45, decay: 14 },
  { freq: 1568, start: 0.09, dur: 0.46, gain: 0.5, decay: 7 },
]));

// Two soft low notes going down.
writeWav('wrong', render(0.5, [
  { freq: 311, start: 0, dur: 0.2, gain: 0.55, decay: 8, wave: 'soft' },
  { freq: 233, start: 0.14, dur: 0.36, gain: 0.6, decay: 6, wave: 'soft' },
]));

// Clock tick, and a higher, slightly longer one for the last seconds.
writeWav('tick', render(0.06, [{ freq: 2400, dur: 0.05, gain: 0.35, attack: 0.001, decay: 90, wave: 'click' }]));
writeWav('tock', render(0.09, [{ freq: 1500, dur: 0.08, gain: 0.5, attack: 0.001, decay: 55, wave: 'click' }]));

// Falling glide when the timer runs out.
writeWav('timeup', render(0.6, [
  { freq: { from: 620, to: 210 }, dur: 0.55, gain: 0.5, attack: 0.01, decay: 3.5, wave: 'soft' },
  { freq: { from: 930, to: 315 }, dur: 0.55, gain: 0.15, attack: 0.01, decay: 4, wave: 'sine' },
]));

// Rising arpeggio that ends on a held chord.
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;
writeWav('finish', render(1.4, [
  { freq: C5, start: 0, dur: 0.3, gain: 0.35, decay: 9 },
  { freq: E5, start: 0.1, dur: 0.3, gain: 0.35, decay: 9 },
  { freq: G5, start: 0.2, dur: 0.3, gain: 0.35, decay: 9 },
  { freq: C6, start: 0.3, dur: 1.1, gain: 0.4, decay: 3 },
  { freq: G5, start: 0.3, dur: 1.1, gain: 0.22, decay: 3 },
  { freq: E5, start: 0.3, dur: 1.1, gain: 0.2, decay: 3 },
]));
