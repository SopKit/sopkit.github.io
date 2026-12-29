import { KokoroTTS } from 'kokoro-js';

// Messages in: { load: { modelId, dtype, device } }, then any number of { speak: { text, voice, speed, force } }.
// Messages out: { progress } while files download, then one { done } or { error } for each message in.
// A text that is too long for one go is answered with { done: { tooLong: true } }, unless `force` is set.

// The model reads at most 510 sounds at a time. The library drops the rest without a word.
const longest = 510;
let voice;
let force = false;

self.onmessage = async ({ data }) => {
  try {
    if (data.load) {
      const { modelId, dtype, device } = data.load;
      voice = await KokoroTTS.from_pretrained(modelId, { dtype, device, progress_callback: progress => self.postMessage({ progress }) });
      const generate = voice.generate_from_ids.bind(voice);
      voice.generate_from_ids = async (ids, options) => (ids.dims.at(-1) >= longest && !force ? undefined : generate(ids, options));
      self.postMessage({ done: true });
    } else {
      const { text, force: anyLength, ...options } = data.speak;
      force = Boolean(anyLength);
      const sound = await voice.generate(text, options);
      if (!sound) {
        self.postMessage({ done: { tooLong: true } });
        return;
      }
      const samples = sound.audio.slice();
      self.postMessage({ done: { samples, rate: sound.sampling_rate } }, [samples.buffer]);
    }
  } catch (error) {
    self.postMessage({ error: String(error?.message ?? error) });
  }
};
