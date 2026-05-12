import { execFileSync } from 'node:child_process';
import { writeFileSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ffmpegPath = require('ffmpeg-static');

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const tempDir = join(__dirname, '.tmp-alarm');
const wavPath = join(tempDir, 'alarm.wav');
const mp3Path = join(tempDir, 'alarm.mp3');

const sampleRate = 44100;
const durationSeconds = 3;
const totalSamples = sampleRate * durationSeconds;
const samples = new Float32Array(totalSamples);

for (let index = 0; index < totalSamples; index += 1) {
  const time = index / sampleRate;
  const cycle = time % 0.7;
  const active = cycle < 0.45;
  const frequency = Math.floor(time / 0.7) % 2 === 0 ? 880 : 660;
  const envelope = active ? 0.85 : 0;
  samples[index] = Math.sin(2 * Math.PI * frequency * time) * envelope;
}

function writeWav(path, floatSamples) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const dataSize = floatSamples.length * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (const sample of floatSamples) {
    const clamped = Math.max(-1, Math.min(1, sample));
    buffer.writeInt16LE(Math.round(clamped * 32767), offset);
    offset += 2;
  }

  writeFileSync(path, buffer);
}

mkdirSync(tempDir, { recursive: true });
writeWav(wavPath, samples);

execFileSync(
  ffmpegPath,
  ['-y', '-i', wavPath, '-codec:a', 'libmp3lame', '-b:a', '128k', mp3Path],
  { stdio: 'inherit' },
);

const targets = [
  join(rootDir, 'assets', 'sounds', 'alarm.mp3'),
  join(rootDir, 'android', 'app', 'src', 'main', 'res', 'raw', 'alarm.mp3'),
];

for (const target of targets) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(mp3Path, target);
}

rmSync(tempDir, { recursive: true, force: true });
console.log('Generated alarm.mp3 for Flutter assets and Android raw resources.');
