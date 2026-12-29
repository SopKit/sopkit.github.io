import { describe, expect, test } from "bun:test";
import { highestDpi, pageFileName, slideSize } from "../../src/lib/pdf/page-pictures";
import { buildTiff, group4, lzw, packPage } from "../../src/lib/pdf/tiff-writer";
import { placeScan } from "../../src/lib/pdf/tiff-to-pdf";

/** Reads the tags of every page directory. */
function directories(file: Uint8Array) {
	const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
	const pages: Map<number, number>[] = [];
	for (let at = view.getUint32(4, true); at; ) {
		const count = view.getUint16(at, true);
		const tags = new Map<number, number>();
		for (let i = 0; i < count; i++) {
			const start = at + 2 + i * 12;
			const type = view.getUint16(start + 2, true);
			tags.set(view.getUint16(start, true), type === 3 && view.getUint32(start + 4, true) <= 2 ? view.getUint16(start + 8, true) : view.getUint32(start + 8, true));
		}
		pages.push(tags);
		at = view.getUint32(at + 2 + count * 12, true);
	}
	return { view, pages };
}

const white = (width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4).fill(255) });

describe("pdf-to-tiff", () => {
	test("puts several pages into one file and states size, resolution and compression", () => {
		const file = buildTiff([packPage(white(8, 2), "colour"), packPage(white(16, 4), "fax"), packPage(white(3, 3), "grey")], 300, "x");
		expect([...file.subarray(0, 4)]).toEqual([0x49, 0x49, 42, 0]);
		const { view, pages } = directories(file);
		expect(pages.map((tags) => [tags.get(256), tags.get(257)])).toEqual([[8, 2], [16, 4], [3, 3]]);
		// 5 is LZW, 4 is CCITT Group 4.
		expect(pages.map((tags) => tags.get(259))).toEqual([5, 4, 5]);
		// 2 is RGB, 0 is white-is-zero, 1 is black-is-zero.
		expect(pages.map((tags) => tags.get(262))).toEqual([2, 0, 1]);
		const resolution = pages[0].get(282) as number;
		expect(view.getUint32(resolution, true) / view.getUint32(resolution + 4, true)).toBe(300);
	});

	test("writes the Group 4 codes from the standard", () => {
		// A white row is one vertical code V0 ("1"); after 2 rows comes the end mark: twice 000000000001.
		expect([...group4(new Uint8Array(16), 8, 2)]).toEqual([0b11000000, 0b00000100, 0b00000000, 0b01000000]);
	});

	test("starts and ends LZW data with the clear and end codes", () => {
		// 256 (9 bits), 65 (9 bits), 257 (9 bits).
		expect([...lzw(new Uint8Array([65]))]).toEqual([0b10000000, 0b00010000, 0b01100000, 0b00100000]);
	});

	test("names files so that they sort in page order", () => {
		expect(pageFileName("a", 2, 120, "tif")).toBe("a-page-002.tif");
		expect(pageFileName("a", 2, 9, "png")).toBe("a-page-2.png");
	});

	test("limits the resolution to what a canvas can hold", () => {
		// 612 x 792 pt: the square root of 64,000,000 / 484,704 is 11.49, times 72.
		expect(highestDpi(612, 792)).toBe(827);
		// 3370 pt long: 16,384 pixels / 3370 x 72.
		expect(highestDpi(100, 3370)).toBe(350);
	});

	test("sizes slides like the page, within the limits of PowerPoint", () => {
		expect(slideSize("Same as the page", 720, 540)).toEqual([10, 7.5]);
		expect(slideSize("Standard 4:3", 612, 792)).toEqual([10, 7.5]);
		expect(slideSize("Same as the page", 8064, 4032)).toEqual([56, 28]);
	});
});

describe("tiff-to-pdf", () => {
	test("uses the resolution of the scan for the page size", () => {
		// 1700 x 2200 pixels at 200 DPI are 8.5 x 11 inches.
		expect(placeScan([1700, 2200], [200, 200], null).page).toEqual([612, 792]);
		// Fax: 204 x 98 DPI.
		expect(placeScan([1728, 1078], [204, 98], null).page).toEqual([(1728 * 72) / 204, 792]);
		expect(placeScan([1200, 800], null, null).page).toEqual([1200, 800]);
	});

	test("turns the paper for wide pictures and centres them", () => {
		const { page, x, y, width, height } = placeScan([2000, 1000], [100, 100], [600, 800]);
		expect(page).toEqual([800, 600]);
		expect([x, y, width, height]).toEqual([0, 100, 800, 400]);
	});
});
