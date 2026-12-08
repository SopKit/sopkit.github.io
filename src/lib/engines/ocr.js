const corePath = '/vendor/tesseract/tesseract-core-lstm.wasm.js';
const workerPath = '/vendor/tesseract/worker.min.js';

const absolute = path => new URL(path, location.origin).href;

export async function withOcr(signal, run) {
  signal?.throwIfAborted();
  const { createWorker, OEM } = await import('tesseract.js');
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
      corePath: absolute(corePath),
      langPath: new URL('/vendor/tesseract', location.origin).href,
      gzip: true,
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
