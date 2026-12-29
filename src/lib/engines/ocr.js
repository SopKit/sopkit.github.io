const workerPath = '/vendor/tesseract/worker.min.js';
const languagePath = '/vendor/tesseract/eng.traineddata.gz';
/** Sizes after unpacking, for the progress bar: a compressed answer does not say how long it will be. */
const CORE_BYTES = 3_900_000;
const LANGUAGE_BYTES = 2_953_000;

/** A tiny module with one SIMD instruction. Browsers without SIMD (before 2021, Safari before 16.4) reject it. */
const SIMD_TEST = [0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11];

/** The SIMD build reads about three times as fast and gives the same text. */
export const corePath = () => WebAssembly.validate(new Uint8Array(SIMD_TEST))
  ? '/vendor/tesseract/tesseract-core-simd-lstm.wasm.js'
  : '/vendor/tesseract/tesseract-core-lstm.wasm.js';

const absolute = path => new URL(path, location.origin).href;

/**
 * Loads the two large files into the browser's cache, where the worker finds them, because the worker itself
 * does not report how far a download is.
 */
async function download(core, signal, onProgress) {
  const label = 'Downloading the reading engine';
  const startedAt = performance.now();
  let received = 0;
  const load = async path => {
    let response;
    try {
      response = await fetch(absolute(path), { signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error('The reading engine could not be downloaded. Check your connection and try again.');
    }
    if (!response.ok) throw new Error('The reading engine could not be downloaded (HTTP ' + response.status + '). Try again in a minute.');
    const reader = response.body.getReader();
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      received += part.value.length;
      // Files that are already in the cache arrive at once and need no progress bar.
      if (performance.now() - startedAt > 300) onProgress?.(Math.min(99, received / (CORE_BYTES + LANGUAGE_BYTES) * 100), label);
    }
  };
  await Promise.all([load(core), load(languagePath)]);
}

/** Runs `run` with an English reading worker and closes it afterwards. `onProgress` hears about the download. */
export async function withOcr(signal, run, onProgress) {
  signal?.throwIfAborted();
  const core = corePath();
  const [{ createWorker, OEM }] = await Promise.all([import('tesseract.js'), download(core, signal, onProgress)]);
  signal?.throwIfAborted();
  let rejectJob;
  const interrupted = new Promise((_, reject) => { rejectJob = reject; });
  const onAbort = () => rejectJob(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  let worker;
  try {
    const loading = createWorker('eng', OEM.LSTM_ONLY, {
      workerPath: absolute(workerPath),
      workerBlobURL: false,
      corePath: absolute(core),
      langPath: new URL('/vendor/tesseract', location.origin).href,
      gzip: true,
      // The browser's cache holds the file already; a second, unpacked copy would take 5 MB of storage.
      cacheMethod: 'none',
      errorHandler: value => rejectJob(new Error(String(value))),
    }).then(result => {
      if (signal?.aborted) void result.terminate();
      return result;
    });
    worker = await Promise.race([loading, interrupted]);
    return await Promise.race([run(worker), interrupted]);
  } finally {
    signal?.removeEventListener('abort', onAbort);
    await worker?.terminate();
  }
}
