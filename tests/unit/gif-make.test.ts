import { afterEach, describe, expect, it } from "bun:test";

import { type GifFrameInput, encodeGif, encodeGifFrame } from "../../src/lib/gif/encode-gif";
import { type GifJob, makeGif } from "../../src/lib/gif/make-gif";

const RealWorker = globalThis.Worker;
afterEach(() => {
	globalThis.Worker = RealWorker;
});

const COUNT = 6;
const paint = (index: number): GifFrameInput => ({
	rgba: Uint8ClampedArray.from({ length: 24 * 16 * 4 }, (_, i) => (i % 4 === 3 ? 255 : (i * (index + 3)) % 256)),
	width: 24,
	height: 16,
});
const options = { delayMs: 100, maxColors: 32, dither: true };
const expected = encodeGif(Array.from({ length: COUNT }, (_, index) => paint(index)), { ...options, loop: true });

function run(changes: Partial<GifJob> = {}) {
	const drawn: number[] = [];
	const progress: number[] = [];
	const result = makeGif({
		count: COUNT, width: 24, height: 16, loop: true, options,
		draw: async (index) => {
			drawn.push(index);
			return paint(index);
		},
		signal: new AbortController().signal,
		onProgress: (done) => progress.push(done),
		...changes,
	});
	return { result, drawn, progress };
}

/** Stands in for the worker file. `answer` gets each frame and the number of frames this worker had before. */
function fakeWorkers(answer: (worker: FakeWorker, frame: GifFrameInput, before: number) => void) {
	FakeWorker.open = 0;
	FakeWorker.answer = answer;
	globalThis.Worker = FakeWorker as unknown as typeof Worker;
}
class FakeWorker {
	static open = 0;
	static answer: (worker: FakeWorker, frame: GifFrameInput, before: number) => void;
	onmessage?: (event: { data: unknown }) => void;
	onerror?: () => void;
	private taken = 0;
	constructor() {
		FakeWorker.open++;
	}
	postMessage({ frame }: { frame: GifFrameInput }) {
		const before = this.taken++;
		setTimeout(() => FakeWorker.answer(this, frame, before));
	}
	terminate() {
		FakeWorker.open--;
	}
}

describe("making a GIF in workers", () => {
	it("gives the same file as one encoder, in the right order, when frames finish out of order", async () => {
		fakeWorkers((worker, frame) => setTimeout(() => worker.onmessage?.({ data: { bytes: encodeGifFrame(frame, options) } }), Math.random() * 20));
		const { result, drawn, progress } = run();
		expect(Buffer.compare(await result, expected)).toBe(0);
		expect(drawn).toEqual([0, 1, 2, 3, 4, 5]);
		expect(progress).toEqual([1, 2, 3, 4, 5, 6]);
		expect(FakeWorker.open).toBe(0);
	});

	it("runs the real worker, which does without the WebAssembly module here", async () => {
		expect(Buffer.compare(await run().result, expected)).toBe(0);
	});

	it("works without workers", async () => {
		globalThis.Worker = class {
			constructor() {
				throw new Error("Blocked");
			}
		} as unknown as typeof Worker;
		const { result, progress } = run();
		expect(Buffer.compare(await result, expected)).toBe(0);
		expect(progress).toEqual([1, 2, 3, 4, 5, 6]);
	});

	it("paints a frame again when its worker breaks down or reports an error", async () => {
		for (const broken of [(worker: FakeWorker) => worker.onerror?.(), (worker: FakeWorker) => worker.onmessage?.({ data: { error: "Out of memory" } })]) {
			fakeWorkers((worker, frame, before) => (before ? broken(worker) : worker.onmessage?.({ data: { bytes: encodeGifFrame(frame, options) } })));
			const { result, drawn, progress } = run();
			expect(Buffer.compare(await result, expected)).toBe(0);
			expect(drawn.length).toBeGreaterThan(COUNT);
			expect(progress.at(-1)).toBe(COUNT);
			expect(FakeWorker.open).toBe(0);
		}
	});

	it("stops at once when cancelled, and closes the workers", async () => {
		const job = new AbortController();
		fakeWorkers(() => job.abort());
		await expect(run({ signal: job.signal }).result).rejects.toThrow(/abort/i);
		expect(FakeWorker.open).toBe(0);
	});

	it("passes on why a picture could not be painted", async () => {
		fakeWorkers((worker, frame) => worker.onmessage?.({ data: { bytes: encodeGifFrame(frame, options) } }));
		const draw = async () => Promise.reject(new Error("This picture is broken."));
		await expect(run({ draw }).result).rejects.toThrow("This picture is broken.");
		expect(FakeWorker.open).toBe(0);
	});
});
