import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { brotliDecompressSync, deflateSync } from "node:zlib";
import { coverage, fontFaceRule, missingFrom, readFont } from "@/lib/fonts/inspect";

const u16 = (...values: number[]) => values.flatMap((value) => [(value >> 8) & 255, value & 255]);
const u32 = (...values: number[]) => values.flatMap((value) => u16(Math.floor(value / 65536), value & 0xffff));
const ascii = (text: string) => [...text].map((character) => character.charCodeAt(0));

/** A tiny font: A–C mapped by a delta, the rupee sign through a glyph list, one Windows name record. */
function tables(): [string, number[]][] {
	const name = "Tiny Té";
	const utf16 = [...name].flatMap((character) => u16(character.charCodeAt(0)));
	const segments = 3;
	const cmapBody = [...u16(4, 16 + segments * 8 + 2, 0, segments * 2, 0, 0, 0), ...u16(0x43, 0x20b9, 0xffff), ...u16(0), ...u16(0x41, 0x20b9, 0xffff), ...u16(65536 - 0x40, 0, 1), ...u16(0, 4, 0), ...u16(4)];
	const os2 = [...u16(2, 500, 600, 5, 0x104), ...new Array(52).fill(0), ...u16(1), ...new Array(22).fill(0), ...u16(480, 700), ...new Array(6).fill(0)];
	return [
		["OS/2", os2],
		["cmap", [...u16(0, 1, 3, 1), ...u32(12), ...cmapBody]],
		["maxp", [...u32(0x10000), ...u16(5)]],
		["name", [...u16(0, 1, 18, 3, 1, 0x409, 1, utf16.length, 0), ...utf16]],
	];
}

function sfnt(): Uint8Array {
	const list = tables();
	let offset = 12 + list.length * 16;
	const directory: number[] = [];
	for (const [tag, body] of list) {
		directory.push(...ascii(tag), ...u32(0, offset, body.length));
		offset += body.length;
	}
	return new Uint8Array([...u32(0x10000), ...u16(list.length, 0, 0, 0), ...directory, ...list.flatMap(([, body]) => body)]);
}

function woff(): Uint8Array {
	const list = tables().map(([tag, body]) => {
		const packed = [...deflateSync(new Uint8Array(body))];
		return { tag, size: body.length, stored: packed.length < body.length ? packed : body };
	});
	let offset = 44 + list.length * 20;
	const directory: number[] = [];
	for (const { tag, size, stored } of list) {
		directory.push(...ascii(tag), ...u32(offset, stored.length, size, 0));
		offset += stored.length;
	}
	return new Uint8Array([...ascii("wOFF"), ...u32(0x10000, offset), ...u16(list.length, 0), ...new Array(28).fill(0), ...directory, ...list.flatMap(({ stored }) => stored)]);
}

describe("font inspector", () => {
	test.each([["TTF", sfnt()], ["WOFF", woff()]])("reads the tables of a %s file", async (_, file) => {
		const info = await readFont(file);
		expect(info.family).toBe("Tiny Té");
		expect(info.weight).toBe(600);
		expect(info.italic).toBe(true);
		expect(info.glyphs).toBe(5);
		expect(info.characters).toEqual([0x41, 0x42, 0x43, 0x20b9]);
		expect(info.xHeight).toBe(480);
		expect(info.capHeight).toBe(700);
		expect(info.embedding).toBe("Preview and print: documents may carry it for viewing and printing; no subsetting");
		expect(missingFrom("AB CD ₹€", info.characters)).toEqual(["D", "€"]);
	});

	test("reads a real variable WOFF2 file", async () => {
		const info = await readFont(new Uint8Array(readFileSync("src/app/fonts/figtree-latin.woff2")), async (data) => new Uint8Array(brotliDecompressSync(data)));
		expect(info.format).toBe("WOFF2");
		expect(info.family).toStartWith("Figtree");
		expect(info.outlines).toBe("TrueType");
		// Published range of Figtree: 300 to 900.
		expect(info.axes.map(({ tag, min, max }) => [tag, min, max])).toEqual([["wght", 300, 900]]);
		expect(fontFaceRule(info, "figtree-latin.woff2")).toContain("font-weight: 300 900;");
		expect(coverage(info.characters)[0]).toMatchObject({ name: "Basic Latin", of: 95 });
	});

	test("refuses other files with a clear message", async () => {
		expect(readFont(new TextEncoder().encode("<html>not a font</html>"))).rejects.toThrow("not a TTF, OTF, WOFF or WOFF2 font");
		expect(readFont(new Uint8Array(3))).rejects.toThrow("too short");
	});

	test("writes a safe @font-face rule", () => {
		const rule = fontFaceRule({ family: 'My "Font"', weight: 700, italic: true, axes: [], format: "WOFF" }, "my font.woff");
		expect(rule).toContain('font-family: "My \\"Font\\"";');
		expect(rule).toContain('src: url("my%20font.woff") format("woff");');
		expect(rule).toContain("font-style: italic;");
	});
});
