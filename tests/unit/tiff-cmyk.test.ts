import { afterAll, beforeAll, expect, test } from "bun:test";
import { openTiffPages } from "@/lib/engines/tiff-pages.js";

const globals = globalThis as unknown as Record<string, unknown>;
const saved = globals.ImageData;
beforeAll(() => {
	globals.ImageData ??= class {
		constructor(public data: Uint8ClampedArray, public width: number, public height: number) {}
	};
});
afterAll(() => {
	globals.ImageData = saved;
});

/** An uncompressed 8-bit CMYK TIFF without transparency, one strip per row. */
function cmykTiff(width: number, rows: number[][]): File {
	const height = rows.length;
	const data = rows.flat();
	const tags: [number, number, number[]][] = [
		[256, 4, [width]],
		[257, 4, [height]],
		[258, 3, [8, 8, 8, 8]],
		[259, 3, [1]],
		[262, 3, [5]],
		[273, 4, rows.map((_, row) => 8 + row * width * 4)],
		[277, 3, [4]],
		[278, 4, [1]],
		[279, 4, rows.map(() => width * 4)],
	];
	const directory = 8 + data.length;
	let extra = directory + 2 + tags.length * 12 + 4;
	const bytes = new Uint8Array(extra + 64);
	const view = new DataView(bytes.buffer);
	bytes.set([73, 73, 42, 0]);
	view.setUint32(4, directory, true);
	bytes.set(data, 8);
	view.setUint16(directory, tags.length, true);
	for (const [index, [tag, type, values]] of tags.entries()) {
		const at = directory + 2 + index * 12;
		const size = type === 3 ? 2 : 4;
		view.setUint16(at, tag, true);
		view.setUint16(at + 2, type, true);
		view.setUint32(at + 4, values.length, true);
		let place = at + 8;
		if (values.length * size > 4) {
			view.setUint32(at + 8, extra, true);
			place = extra;
			extra += values.length * size;
		}
		values.forEach((value, i) => (size === 2 ? view.setUint16(place + i * 2, value, true) : view.setUint32(place + i * 4, value, true)));
	}
	return new File([bytes], "print.tif", { type: "image/tiff" });
}

test("no pixel of a CMYK page without transparency is see-through", async () => {
	const white = [0, 0, 0, 0];
	const black = [0, 0, 0, 255];
	const { pageCount, readPages } = await openTiffPages(cmykTiff(2, [[...white, ...black], [...black, ...white], [...white, ...white]]));
	expect(pageCount).toBe(1);
	for await (const { imageData, width, height } of readPages()) {
		expect([width, height]).toEqual([2, 3]);
		const pixels = Array.from({ length: 6 }, (_, i) => [...imageData.data.slice(i * 4, i * 4 + 4)]);
		expect(pixels.map((pixel) => pixel[3])).toEqual([255, 255, 255, 255, 255, 255]);
		expect(pixels.map((pixel) => pixel[0] > 127)).toEqual([true, false, false, true, true, true]);
	}
});
