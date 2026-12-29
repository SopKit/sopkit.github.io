import { pipeline } from '@huggingface/transformers';

// Messages in: { load: { modelId, dtype } }, then any number of { listen: { samples, language } } with 16,000 samples a second.
// Messages out: { progress } while files download, then one { done } or { error } for each message in.
let transcribe;

// On unclear sound Whisper can get stuck and write the same words until its answer is full.
// Finds a phrase of up to 15 words said five times in a row and keeps one copy of it.
function withoutLoops(text) {
  const words = text.split(/\s+/);
  for (let at = 0; at < words.length; at++) {
    for (let size = 1; size <= 15; size++) {
      let end = at + size;
      while (end < words.length && words[end] === words[end - size]) end++;
      if (end - at >= size * 5) words.splice(at + size, end - at - size);
    }
  }
  return words.join(' ');
}

self.onmessage = async ({ data }) => {
  try {
    if (data.load) {
      const { modelId, dtype } = data.load;
      transcribe = await pipeline('automatic-speech-recognition', modelId, { dtype, device: 'wasm', progress_callback: progress => self.postMessage({ progress }) });
      self.postMessage({ done: true });
    } else {
      const { samples, language } = data.listen;
      // English-only models refuse a language. The others assume English when none is given.
      const options = language ? { language, task: 'transcribe' } : {};
      let { text } = await transcribe(samples, options);
      if (withoutLoops(text) !== text.trim()) ({ text } = await transcribe(samples, { ...options, no_repeat_ngram_size: 4 }));
      self.postMessage({ done: withoutLoops(text.trim()) });
    }
  } catch (error) {
    self.postMessage({ error: String(error?.message ?? error) });
  }
};
