import { Mp3Encoder } from './lame/lame.js';

// Messages in: { start: { channels, rate, bitrate } } once, then pieces: { samples, lead, follows, last }.
//   samples: Float32Array per channel. All pieces hold whole blocks of 1152 samples, except the last of the recording.
//   lead: blocks at the start of the piece that only warm the encoder up. Their bytes are dropped.
//   follows: true when this piece continues the one before it in this worker, so the encoder is already warm.
// Messages out: { blocks } while a piece is being encoded, { bytes } when it is done, or { error }.
const blockLength = 1152;
let setup;
let encoder;

function toInt16(from, to, start) {
  for (let index = 0; index < to.length; index++) {
    const sample = from[start + index];
    // Written so that NaN becomes 0, like silence.
    const value = sample >= 1 ? 1 : sample <= -1 ? -1 : sample || 0;
    to[index] = Math.round(value * (value < 0 ? 32768 : 32767));
  }
}

self.onmessage = ({ data }) => {
  try {
    if (data.start) {
      setup = data.start;
      return;
    }
    const { samples, lead, follows, last } = data;
    if (!follows) encoder = new Mp3Encoder(setup.channels, setup.rate, setup.bitrate);
    const length = samples[0].length, parts = [];
    let size = 0, told = performance.now();
    const keep = part => { parts.push(part); size += part.length; };
    for (let start = 0, block = 0; start < length; start += blockLength, block++) {
      const ready = samples.map(() => new Int16Array(Math.min(blockLength, length - start)));
      ready.forEach((channel, index) => toInt16(samples[index], channel, start));
      const part = encoder.encodeBuffer(ready[0], ready[1]);
      if (block >= lead) keep(part);
      if (performance.now() - told > 100) {
        told = performance.now();
        self.postMessage({ blocks: Math.max(0, block + 1 - lead) });
      }
    }
    if (last) keep(encoder.flush());
    const bytes = new Uint8Array(size);
    let at = 0;
    for (const part of parts) {
      bytes.set(part, at);
      at += part.length;
    }
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message ?? String(error) });
  }
};
