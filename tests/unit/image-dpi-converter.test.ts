import { describe, expect, test } from "bun:test";
import { detectDensityFormat, dpiToPixelsPerMetre, readDensity, setDensity } from "../../src/lib/image/density";

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
const u16 = (n: number) => [n >> 8, n & 255];
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const segment = (marker: number, data: number[]) => [0xff, marker, ...u16(data.length + 2), ...data];

// Everything after the header segments must survive untouched.
const SCAN = [...segment(0xdb, Array(65).fill(7)), 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 0x12, 0x34, 0xff, 0x00, 0x56, 0xff, 0xd9];
const jfif = (unit: number, x: number, y: number) => segment(0xe0, [...ascii("JFIF\0"), 1, 1, unit, ...u16(x), ...u16(y), 0, 0]);

/** Big-endian EXIF with XResolution, YResolution and ResolutionUnit, laid out by hand from the TIFF 6.0 tables. */
function exif(num: number, den: number, unit: number) {
	const ifd = 8;
	const values = ifd + 2 + 3 * 12 + 4;
	return segment(0xe1, [
		...ascii("Exif\0\0"),
		...ascii("MM"), ...u16(42), ...u32(ifd),
		...u16(3),
		...u16(0x011a), ...u16(5), ...u32(1), ...u32(values),
		...u16(0x011b), ...u16(5), ...u32(1), ...u32(values + 8),
		...u16(0x0128), ...u16(3), ...u32(1), ...u16(unit), 0, 0,
		...u32(0),
		...u32(num), ...u32(den), ...u32(num), ...u32(den),
	]);
}
/** Photoshop block 0x03ED: 16.16 fixed ppi, unit, display unit, twice. */
const photoshop = (ppi: number) =>
	segment(0xed, [
		...ascii("Photoshop 3.0\0"), ...ascii("8BIM"), ...u16(0x03ed), 0, 0, ...u32(16),
		...u32(ppi * 65536), ...u16(1), ...u16(2), ...u32(ppi * 65536), ...u16(1), ...u16(2),
	]);
const jpeg = (...segments: number[][]) => Uint8Array.from([0xff, 0xd8, ...segments.flat(), ...SCAN]);
const tail = (bytes: Uint8Array) => [...bytes.slice(-SCAN.length)];

describe("JPEG density", () => {
	test("rewrites an existing JFIF header without changing the length or the picture data", () => {
		const before = jpeg(jfif(0, 1, 1));
		expect(readDensity(before)?.x).toBeNull();
		const after = setDensity(before, 300);
		expect(after.length).toBe(before.length);
		// JFIF: units 1 = dots per inch, then 300 = 0x012C twice.
		expect([...after.slice(13, 18)]).toEqual([1, 0x01, 0x2c, 0x01, 0x2c]);
		expect(tail(after)).toEqual(SCAN);
		expect(readDensity(after)).toEqual({ format: "jpeg", x: 300, y: 300, source: "JFIF" });
	});

	test("reads JFIF dots per centimetre as DPI", () => {
		expect(readDensity(jpeg(jfif(2, 118, 118)))?.x).toBeCloseTo(299.72, 2);
	});

	test("updates JFIF, EXIF and Photoshop values together", () => {
		const after = setDensity(jpeg(jfif(1, 72, 72), exif(720000, 10000, 2), photoshop(72)), 600);
		expect(readDensity(after)?.x).toBe(600);
		// Remove JFIF, then EXIF, so each remaining value has to stand alone.
		const withoutJfif = Uint8Array.from([0xff, 0xd8, ...after.slice(2 + jfif(1, 1, 1).length)]);
		expect(readDensity(withoutJfif)).toEqual({ format: "jpeg", x: 600, y: 600, source: "EXIF" });
		const withoutExif = Uint8Array.from([0xff, 0xd8, ...withoutJfif.slice(2 + exif(1, 1, 2).length)]);
		expect(readDensity(withoutExif)).toEqual({ format: "jpeg", x: 600, y: 600, source: "Photoshop" });
	});

	test("EXIF in dots per centimetre is read as DPI and written back in inches", () => {
		const metric = jpeg(exif(118, 1, 3));
		expect(readDensity(metric)?.x).toBeCloseTo(299.72, 2);
		expect(readDensity(setDensity(metric, 150))).toEqual({ format: "jpeg", x: 150, y: 150, source: "EXIF" });
	});

	test("adds a JFIF header when the file has no density field", () => {
		const bare = jpeg();
		const after = setDensity(bare, 72);
		expect(after.length).toBe(bare.length + 18);
		expect([...after.slice(2, 13)]).toEqual([0xff, 0xe0, 0, 16, ...ascii("JFIF\0"), 1, 1]);
		expect(readDensity(after)?.x).toBe(72);
	});

	test("refuses to mislabel an RGB JPEG", () => {
		expect(() => setDensity(jpeg(segment(0xee, [...ascii("Adobe"), 0, 100, 0, 0, 0, 0, 0])), 300)).toThrow("raw RGB");
	});

	test("reports a truncated file", () => {
		expect(() => setDensity(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x40, 0x00, 1, 2]), 300)).toThrow("damaged");
	});
});

// A complete 1 x 1 PNG as listed in the PNG test literature; CRCs are part of the published bytes.
const PNG = Uint8Array.from(
	atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
	(c) => c.charCodeAt(0),
);

describe("PNG density", () => {
	test("300 DPI is 11811 pixels per metre", () => {
		expect(dpiToPixelsPerMetre(300)).toBe(11811);
		expect(dpiToPixelsPerMetre(72)).toBe(2835);
	});

	test("adds pHYs straight after IHDR with the right checksum", () => {
		const after = setDensity(PNG, 72);
		expect(after.length).toBe(PNG.length + 21);
		// Well-known 72 DPI chunk written by many editors: 2835, 2835, unit 1, CRC 0x009A9C18.
		expect([...after.slice(33, 54)]).toEqual([...u32(9), ...ascii("pHYs"), ...u32(2835), ...u32(2835), 1, 0x00, 0x9a, 0x9c, 0x18]);
		expect([...after.slice(54)]).toEqual([...PNG.slice(33)]);
	});

	test("replaces an existing pHYs instead of adding a second one", () => {
		const twice = setDensity(setDensity(PNG, 72), 300);
		expect(twice.length).toBe(PNG.length + 21);
		expect(readDensity(twice)?.x).toBeCloseTo(300, 2);
	});
});

test("rejects formats and values it cannot store", () => {
	expect(detectDensityFormat(Uint8Array.from(ascii("RIFF....WEBP")))).toBeNull();
	expect(() => setDensity(Uint8Array.from(ascii("RIFF....WEBP")), 300)).toThrow("JPEG and PNG");
	expect(() => setDensity(PNG, 0)).toThrow("DPI from 1");
	expect(() => setDensity(PNG, Number.NaN)).toThrow("DPI from 1");
});
