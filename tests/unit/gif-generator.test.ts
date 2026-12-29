import { describe, expect, it } from "bun:test";
import { encodeGif, encodeGifFrame, quantizeFrame } from "../../src/lib/gif/encode-gif";

/** Left half red, right half see-through, with one half-transparent pixel on each side of the limit. */
const rgba = Uint8ClampedArray.of(255, 0, 0, 255, 255, 0, 0, 128, 0, 0, 255, 127, 9, 9, 9, 0);

describe("GIF with a transparent background", () => {
	it("sets one palette entry aside for see-through pixels", () => {
		for (const dither of [false, true]) {
			const { palette, indices, transparentIndex } = quantizeFrame(rgba, 4, 1, { maxColors: 256, transparent: true, dither });
			expect([...palette.subarray(0, 3)]).toEqual([255, 0, 0]);
			expect(transparentIndex).toBe(1);
			expect([...indices]).toEqual([0, 0, 1, 1]);
		}
	});
	it("never needs more colors than asked for", () => {
		const noisy = Uint8ClampedArray.from({ length: 64 * 64 * 4 }, (_, index) => (index % 4 === 3 ? (index % 7 ? 255 : 0) : (index * 37) % 256));
		const { palette } = quantizeFrame(noisy, 64, 64, { maxColors: 32, transparent: true });
		expect(palette.length / 3).toBeLessThanOrEqual(32);
	});
	it("copes with a frame that is entirely see-through", () => {
		expect([...quantizeFrame(new Uint8ClampedArray(8), 2, 1, { maxColors: 16, transparent: true }).indices]).toEqual([1, 1]);
	});
	it("writes the transparency flag, its index and disposal 2", () => {
		const bytes = encodeGifFrame({ rgba, width: 4, height: 1 }, { delayMs: 120, transparent: true });
		expect([...bytes.subarray(0, 8)]).toEqual([0x21, 0xf9, 4, 0b0000_1001, 12, 0, 1, 0]);
	});
	it("leaves opaque GIFs as they were", () => {
		const bytes = encodeGif([{ rgba, width: 4, height: 1 }], { delayMs: 100, loop: true });
		const at = Buffer.from(bytes).indexOf(Uint8Array.of(0x21, 0xf9));
		expect([...bytes.subarray(at, at + 8)]).toEqual([0x21, 0xf9, 4, 4, 10, 0, 0, 0]);
	});
});
