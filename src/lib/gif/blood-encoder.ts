/**
 * @file src/lib/gif/blood-encoder.ts
 * @description The bridge to the GIF frame encoder in wasm-src/gif, a WebAssembly
 * module written in Blood. It writes the same bytes as encodeGifFrame in about
 * a third of the time.
 */

import { type GifFrameInput, type GifFrameOptions, checkFrame, delayToCentiseconds, frameSettings } from "./encode-gif";

interface ModuleExports {
	memory: WebAssembly.Memory;
	__wasm_call_ctors?: () => void;
	blood_alloc: (size: number, alignment: number) => number;
	blood_free: (address: number, size: number) => void;
	/** The most bytes a frame of this many pixels can need. */
	gif_bound: (pixels: number) => number;
	/** Writes one frame to `out` and returns its length, or 0 when the sizes do not fit together. */
	gif_frame: (
		rgba: number, rgbaSize: number, width: number, height: number, maxColors: number, dither: number, background: number,
		transparent: number, delay: number, out: number, outSize: number,
	) => number;
}

export type FrameEncoder = (frame: GifFrameInput, options: GifFrameOptions) => Uint8Array;

/**
 * Starts the module. The function it returns can throw at any time, for example
 * when memory runs out. The module is then broken and must be thrown away.
 */
export async function startBloodEncoder(file: BufferSource): Promise<FrameEncoder> {
	const { instance } = await WebAssembly.instantiate(file, {});
	const encoder = instance.exports as unknown as ModuleExports;
	encoder.__wasm_call_ctors?.();
	const allocate = (size: number) => {
		const address = encoder.blood_alloc(size, 16) >>> 0;
		if (!address) throw new Error("The GIF module is out of memory.");
		return address;
	};
	return (frame, options) => {
		checkFrame(frame);
		const { width, height } = frame;
		const { maxColors, dither, background, transparent } = frameSettings(options);
		const size = width * height * 4;
		const room = encoder.gif_bound(width * height) >>> 0;
		const input = allocate(size);
		const output = allocate(room);
		// The memory moves when it grows, so it is looked up again for each use.
		new Uint8Array(encoder.memory.buffer, input, size).set(frame.rgba.subarray(0, size));
		const length = encoder.gif_frame(
			input, size, width, height, maxColors, Number(dither), background, Number(transparent), delayToCentiseconds(options.delayMs), output, room,
		) >>> 0;
		if (!length) throw new Error("The GIF module does not take this picture size.");
		const bytes = new Uint8Array(encoder.memory.buffer, output, length).slice();
		encoder.blood_free(input, size);
		encoder.blood_free(output, room);
		return bytes;
	};
}
