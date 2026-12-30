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

/**
 * How many pages to read at the same time. Each reader needs one processor core and up to 200 MB, so phones and
 * small computers get two at most, and half of the cores stay free for the rest of the computer.
 */
export function readerCount(jobs, {hardwareConcurrency = 2, deviceMemory} = navigator, isTouch = globalThis.matchMedia?.('(pointer: coarse)').matches) {
  const most = (deviceMemory ?? (isTouch ? 4 : 8)) < 8 ? 2 : 4;
  return Math.max(1, Math.min(jobs, most, Math.floor(hardwareConcurrency / 2)));
}

/** Shares the items out to the readers. Each one takes the next item as soon as it is free. */
export async function shareOut(readers, items, read, signal) {
  let next = 0;
  await Promise.all(readers.map(async reader => {
    while (next < items.length) {
      signal?.throwIfAborted();
      const at = next++;
      await read(reader, items[at], at);
    }
  }));
}

/**
 * Runs `run` with `count` English reading workers and closes them afterwards. `run` gets the first one, and the
 * list of all. `onProgress` hears about the download.
 */
export async function withOcr(signal, run, onProgress, count = 1) {
  signal?.throwIfAborted();
  const core = corePath();
  const [{ createWorker, OEM }] = await Promise.all([import('tesseract.js'), download(core, signal, onProgress)]);
  signal?.throwIfAborted();
  let rejectJob;
  const interrupted = new Promise((_, reject) => { rejectJob = reject; });
  const onAbort = () => rejectJob(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  const workers = [];
  let isOver = false;
  const start = errorHandler => createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: absolute(workerPath),
    workerBlobURL: false,
    corePath: absolute(core),
    langPath: new URL('/vendor/tesseract', location.origin).href,
    gzip: true,
    // The browser's cache holds the file already; a second, unpacked copy would take 5 MB of storage.
    cacheMethod: 'none',
    errorHandler,
  }).then(worker => {
    if (isOver) void worker.terminate();
    else workers.push(worker);
  });
  try {
    const first = start(value => rejectJob(new Error(String(value))));
    // One reader is enough to finish the job, so a further one that does not start is no reason to stop.
    const others = Array.from({length: count - 1}, () => start(() => {}).catch(() => {}));
    await Promise.race([Promise.all([first, ...others]), interrupted]);
    return await Promise.race([run(workers[0], workers), interrupted]);
  } finally {
    isOver = true;
    signal?.removeEventListener('abort', onAbort);
    await Promise.all(workers.map(worker => worker.terminate()));
  }
}
