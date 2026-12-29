import { describe, expect, test } from "bun:test";
import { unzlibSync } from "fflate";
import { decodeIconBitmap, encodePng, readIconFile } from "../../src/lib/image/ico";

const u16 = (n: number) => [n & 255, (n >> 8) & 255];
const u32 = (n: number) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
const header = (w: number, h: number, bits: number, colors = 0) => [
	...u32(40), ...u32(w), ...u32(h * 2), ...u16(1), ...u16(bits), ...u32(0), ...u32(0), ...u32(0), ...u32(0), ...u32(colors), ...u32(0),
];
function ico(...pictures: number[][]) {
	let offset = 6 + pictures.length * 16;
	const directory = pictures.flatMap((p) => {
		const entry = [p[4], p[8] / 2, 0, 0, ...u16(1), ...u16(p[14]), ...u32(p.length), ...u32(offset)];
		offset += p.length;
		return entry;
	});
	return Uint8Array.from([...u16(0), ...u16(1), ...u16(pictures.length), ...directory, ...pictures.flat()]);
}
const pixels = (data: number[]) => {
	const { rgba, width } = decodeIconBitmap(Uint8Array.from(data));
	return Array.from({ length: rgba.length / 4 }, (_, i) => [...rgba.slice(i * 4, i * 4 + 4)]).map((p, i) => ({ x: i % width, y: Math.floor(i / width), p }));
};

describe("icon bitmaps", () => {
	test("24-bit rows are bottom-up BGR and the mask hides pixels", () => {
		// 2 x 2. Bottom row first: red, green; then the top row: blue, white. Rows pad to 4 bytes.
		const data = [...header(2, 2, 24), 0, 0, 255, 0, 255, 0, 0, 0, 255, 0, 0, 255, 255, 255, 0, 0, /* mask bottom */ 0b01000000, 0, 0, 0, /* mask top */ 0, 0, 0, 0];
		expect(pixels(data).map((q) => q.p)).toEqual([[0, 0, 255, 255], [255, 255, 255, 255], [255, 0, 0, 255], [0, 255, 0, 0]]);
	});
	test("4-bit pixels index the palette, high half first", () => {
		const palette = Array(16).fill([0, 0, 0, 0]).map((c, i) => (i === 1 ? [10, 20, 30, 0] : i === 2 ? [40, 50, 60, 0] : c)).flat();
		const data = [...header(2, 1, 4), ...palette, 0x12, 0, 0, 0, 0, 0, 0, 0];
		expect(pixels(data).map((q) => q.p)).toEqual([[30, 20, 10, 255], [60, 50, 40, 255]]);
	});
	test("32-bit icons keep half transparency; an all-zero alpha channel falls back to the mask", () => {
		expect(pixels([...header(1, 1, 32), 1, 2, 3, 128, 0, 0, 0, 0])[0].p).toEqual([3, 2, 1, 128]);
		expect(pixels([...header(2, 1, 32), 1, 2, 3, 0, 4, 5, 6, 0, 0b10000000, 0, 0, 0]).map((q) => q.p)).toEqual([[3, 2, 1, 0], [6, 5, 4, 255]]);
	});
});

describe("icon files", () => {
	const one = [...header(1, 1, 32), 1, 2, 3, 255, 0, 0, 0, 0];
	const two = [...header(2, 2, 32), ...Array(4).fill([9, 8, 7, 255]).flat(), ...Array(8).fill(0)];
	test("lists every picture, largest first", () => {
		const file = readIconFile(ico(one, two));
		expect(file.pictures.map((p) => [p.width, p.height, p.bits, p.stored])).toEqual([[2, 2, 32, "bitmap"], [1, 1, 32, "bitmap"]]);
	});
	test("a damaged picture is skipped, not fatal", () => {
		const bytes = ico(one, two);
		bytes.set(u32(99999), 6 + 16 + 12);
		const file = readIconFile(bytes);
		expect([file.pictures.length, file.skipped]).toEqual([1, 1]);
	});
	test("PNG pictures come out byte for byte, and a renamed PNG is accepted", () => {
		const png = encodePng(Uint8Array.from([1, 2, 3, 128]), 1, 1);
		const bytes = Uint8Array.from([...u16(0), ...u16(1), ...u16(1), 1, 1, 0, 0, ...u16(1), ...u16(32), ...u32(png.length), ...u32(22), ...png]);
		expect(readIconFile(bytes).pictures[0]).toEqual({ width: 1, height: 1, bits: 32, stored: "PNG", png });
		expect(readIconFile(png).kind).toBe("png");
	});
	test("other formats get a clear message", () => {
		expect(() => readIconFile(new TextEncoder().encode("<html>404</html>"))).toThrow("not an ICO");
		expect(() => readIconFile(new Uint8Array(0))).toThrow("not an ICO");
	});
});

test("the PNG writer stores the exact pixels", () => {
	const png = encodePng(Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8]), 2, 1);
	// IHDR ends at 33; IDAT data starts at 41 and ends 16 bytes before the end (its CRC + the 12-byte IEND).
	expect([...unzlibSync(png.slice(41, png.length - 16))]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
});
