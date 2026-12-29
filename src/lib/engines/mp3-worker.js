import { Mp3Encoder } from '@breezystack/lamejs';

// Messages in: { start: { channels, rate, bitrate } }, then any number of { samples: Float32Array[] }, then { end: true }.
// Messages out: { taken: true } after each block, { chunks } at the end, or { error }.
const frameLength = 1152;
let encoder;
let waiting = [];
let filled = 0;
let chunks = [];

function toInt16(sample) {
  const value = Math.max(-1, Math.min(1, sample));
  return Math.round(value * (value < 0 ? 32768 : 32767));
}

function encode(length) {
  const [left, right] = waiting.map(channel => channel.slice(0, length));
  const chunk = encoder.encodeBuffer(left, right);
  if (chunk.length) chunks.push(chunk);
  filled = 0;
}

self.onmessage = ({ data }) => {
  try {
    if (data.start) {
      const { channels, rate, bitrate } = data.start;
      encoder = new Mp3Encoder(channels, rate, bitrate);
      waiting = Array.from({ length: channels }, () => new Int16Array(frameLength));
      filled = 0;
      chunks = [];
    } else if (data.samples) {
      for (let index = 0; index < data.samples[0].length; index++) {
        waiting.forEach((channel, position) => { channel[filled] = toInt16(data.samples[position][index]); });
        if (++filled === frameLength) encode(frameLength);
      }
      self.postMessage({ taken: true });
    } else if (data.end) {
      if (filled) encode(filled);
      const tail = encoder.flush();
      if (tail.length) chunks.push(tail);
      self.postMessage({ chunks }, [...new Set(chunks.map(chunk => chunk.buffer))]);
    }
  } catch (error) {
    self.postMessage({ error: error.message ?? String(error) });
  }
};
