import { describe, expect, it } from "bun:test";
import { deflateSync } from "node:zlib";
import { inspect, pngChunk } from "../../src/lib/engines/png-inspection.js";
import { auditPng, describeChunk, explainSignature } from "../../src/lib/engines/png-report.js";

const text = (value: string) => Uint8Array.from(value, (char) => char.charCodeAt(0));
const signature = Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const join = (...parts: Uint8Array[]) => Uint8Array.from(parts.flatMap((part) => [...part]));

const [WIDTH, HEIGHT] = [4, 2];
const header = (depth = 8, type = 2) => pngChunk("IHDR", Uint8Array.of(0, 0, 0, WIDTH, 0, 0, 0, HEIGHT, depth, type, 0, 0, 0)) as Uint8Array;
/** One filter byte, then 4 RGB pixels, twice. */
const rows = Uint8Array.from({ length: HEIGHT * (1 + WIDTH * 3) }, (_, index) => (index % 13 === 0 ? 0 : index));
const packed = (raw: Uint8Array) => new Uint8Array(deflateSync(raw));
const data = pngChunk("IDAT", packed(rows)) as Uint8Array;
const end = pngChunk("IEND") as Uint8Array;
const gamma = pngChunk("gAMA", Uint8Array.of(0, 0, 0xb1, 0x8f)) as Uint8Array;
const audit = (...parts: Uint8Array[]) => {
	const bytes = join(signature, ...parts);
	return auditPng(bytes, inspect(bytes.buffer)) as string[];
};

describe("PNG validator", () => {
	it("uses the CRC the specification publishes for an empty IEND", () => {
		expect([...end]).toEqual([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
	});
	it("accepts a correct file", () => {
		expect(audit(header(), gamma, data, end)).toEqual([]);
	});
	it("finds one flipped bit", () => {
		const broken = data.slice();
		broken[12] ^= 1;
		expect(audit(header(), broken, end)).toEqual(["CRC mismatch for IDAT at byte 33."]);
	});
	it("finds pixels that do not match the header although every CRC is right", () => {
		expect(audit(header(), pngChunk("IDAT", packed(rows.subarray(0, 20))) as Uint8Array, end)).toEqual(["PNG image data is truncated."]);
		const badFilter = rows.slice();
		badFilter[0] = 7;
		expect(audit(header(), pngChunk("IDAT", packed(badFilter)) as Uint8Array, end)).toEqual(["Invalid PNG scanline filter."]);
		const stream = packed(rows);
		stream[stream.length - 1] ^= 1;
		expect(audit(header(), pngChunk("IDAT", stream) as Uint8Array, end)).toEqual(["PNG image data checksum does not match."]);
		expect(audit(header(), pngChunk("IDAT", text("not zlib data")) as Uint8Array, end)).toHaveLength(1);
	});
	it("checks order and repeats", () => {
		expect(audit(header(), data, gamma, end)).toEqual([`gAMA at byte ${33 + data.length} must come before the image data (IDAT).`]);
		expect(audit(header(), gamma, gamma, data, end)).toEqual(["gAMA may appear only once; a second one is at byte 49."]);
		expect(audit(header(), pngChunk("IDAT", packed(rows).subarray(0, 5)) as Uint8Array, gamma, data, end)).toContain("IDAT chunks must be consecutive.");
	});
	it("does not allow tRNS next to an alpha channel", () => {
		expect(audit(header(8, 6), pngChunk("tRNS", new Uint8Array(6)) as Uint8Array, data, end)[0]).toContain("already has an alpha channel");
	});
	it("explains files that are not PNG", () => {
		expect(explainSignature(new Uint8Array())).toBe("The file is empty.");
		expect(explainSignature(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toContain("JPEG");
		expect(explainSignature(Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0a, 0x1a, 0x0a))).toContain("copied as text");
	});
});

describe("PNG chunk inspector", () => {
	it("reads text, resolution and time", () => {
		const bytes = join(
			signature,
			header(),
			pngChunk("tEXt", text("Title\0Hello")) as Uint8Array,
			// 11811 pixels per metre is 300 DPI.
			pngChunk("pHYs", Uint8Array.of(0, 0, 0x2e, 0x23, 0, 0, 0x2e, 0x23, 1)) as Uint8Array,
			pngChunk("tIME", Uint8Array.of(7, 232, 5, 17, 8, 31, 22)) as Uint8Array,
			gamma,
			data,
			end,
		);
		const info = inspect(bytes.buffer);
		const read = info.chunks.map((chunk: { type: string }) => describeChunk(chunk, bytes, info, (value: Uint8Array) => value));
		expect(read.slice(0, 5)).toEqual([
			"header: 4 × 2 px, 8-bit RGB, not interlaced",
			"Title: Hello",
			"print resolution 300.0 × 300.0 DPI",
			"last changed 2024-05-17 08:31:22 UTC",
			"gamma 1/2.20",
		]);
	});
});
