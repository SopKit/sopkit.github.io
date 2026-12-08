import { Mp3Encoder } from '@breezystack/lamejs';

const frameLength = 1152;
function samples(channel, start) {
  const end = Math.min(channel.length, start + frameLength);
  const result = new Int16Array(end - start);
  for (let index = start; index < end; index++) {
    const sample = Math.max(-1, Math.min(1, channel[index]));
    result[index - start] = Math.round(sample * (sample < 0 ? 32768 : 32767));
  }
  return result;
}

self.onmessage = ({ data: { channels, rate, bitrate } }) => {
  try {
    const encoder = new Mp3Encoder(channels.length, rate, bitrate);
    const chunks = [];
    for (let start = 0; start < channels[0].length; start += frameLength) {
      const left = samples(channels[0], start);
      const right = channels.length === 2 ? samples(channels[1], start) : undefined;
      const chunk = encoder.encodeBuffer(left, right);
      if (chunk.length) chunks.push(chunk);
    }
    const tail = encoder.flush();
    if (tail.length) chunks.push(tail);
    self.postMessage({ chunks }, chunks.map(chunk => chunk.buffer));
  } catch (error) {
    self.postMessage({ error: error.message ?? String(error) });
  }
};
