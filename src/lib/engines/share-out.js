/**
 * How many workers to run at the same time, for text recognition and GIF frames. Each one needs a processor core
 * and up to 200 MB, so phones and small computers get two at most, and half of the cores stay free for the rest of
 * the computer.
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
