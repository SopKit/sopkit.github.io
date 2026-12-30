import { OCR_BYTES, cleanReading } from '../ocr/languages';

const workerPath = '/vendor/tesseract/worker.min.js';
const languagePath = code => `/vendor/tesseract/${code}.traineddata.gz`;
/** Size after unpacking, for the progress bar: a compressed answer does not say how long it will be. */
const CORE_BYTES = 3_900_000;

/** A tiny module with one SIMD instruction. Browsers without SIMD (before 2021, Safari before 16.4) reject it. */
const SIMD_TEST = [0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11];

/** The SIMD build reads about three times as fast and gives the same text. */
export const corePath = () => WebAssembly.validate(new Uint8Array(SIMD_TEST))
  ? '/vendor/tesseract/tesseract-core-simd-lstm.wasm.js'
  : '/vendor/tesseract/tesseract-core-lstm.wasm.js';

const absolute = path => new URL(path, location.origin).href;

/**
 * Loads the engine and the data of its languages into the browser's cache, where the worker finds them, because the worker itself
 * does not report how far a download is.
 */
async function download(core, languages, signal, onProgress) {
  const label = 'Downloading the reading engine';
  const startedAt = performance.now();
  const total = languages.reduce((sum, code) => sum + (OCR_BYTES[code] ?? 0), CORE_BYTES);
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
      if (performance.now() - startedAt > 300) onProgress?.(Math.min(99, received / total * 100), label);
    }
  };
  await Promise.all([load(core), ...languages.map(code => load(languagePath(code)))]);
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

/** Where a point of a page that was turned clockwise by `quarters` was before, on a page of the given size. */
export function turnBack(quarters, width, height) {
  if (quarters === 1) return (x, y) => [y, height - x];
  if (quarters === 2) return (x, y) => [width - x, height - y];
  if (quarters === 3) return (x, y) => [width - y, x];
  return (x, y) => [x, y];
}

function turned(canvas, quarters) {
  const {width, height} = canvas;
  const copy = document.createElement('canvas');
  copy.width = quarters === 2 ? width : height;
  copy.height = quarters === 2 ? height : width;
  const context = copy.getContext('2d');
  context.translate(copy.width / 2, copy.height / 2);
  context.rotate(quarters * Math.PI / 2);
  context.drawImage(canvas, -width / 2, -height / 2);
  return copy;
}

/** Below this the letters are guesses. Upright print scores 85 to 95 and a page that lies on its side 0 to 45. */
const SURE = 60;

/**
 * Reads a page also when it was scanned sideways or upside down. Only a page that makes no sense as it is gets
 * turned, so upright pages take no longer. `back` leads from the places in `data` to the page as it was given.
 */
export async function readAnyWay(reader, canvas, output) {
  const read = async picture => cleanReading((await reader.recognize(picture, {}, {text: true, blocks: true, ...output})).data);
  let best = {data: await read(canvas), back: turnBack(0)};
  // No marks at all: an empty page, whichever way it is turned.
  if (best.data.confidence >= SURE || !best.data.text.trim()) return best;
  for (const quarters of [1, 3, 2]) {
    const copy = turned(canvas, quarters);
    try {
      const data = await read(copy);
      if (data.confidence > best.data.confidence + 10) best = {data, back: turnBack(quarters, canvas.width, canvas.height)};
    } finally {
      copy.width = 0;
    }
    if (best.data.confidence >= SURE) break;
  }
  return best;
}

/**
 * Runs `run` with `count` reading workers for the languages (codes such as 'eng') and closes them afterwards. `run`
 * gets the first one, and the list of all. `onProgress` hears about the download.
 */
export async function withOcr(signal, run, onProgress, count = 1, languages = ['eng']) {
  signal?.throwIfAborted();
  const core = corePath();
  const [{ createWorker, OEM }] = await Promise.all([import('tesseract.js'), download(core, languages, signal, onProgress)]);
  signal?.throwIfAborted();
  let rejectJob;
  const interrupted = new Promise((_, reject) => { rejectJob = reject; });
  const onAbort = () => rejectJob(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  const workers = [];
  let isOver = false;
  const start = errorHandler => createWorker([...languages], OEM.LSTM_ONLY, {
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
