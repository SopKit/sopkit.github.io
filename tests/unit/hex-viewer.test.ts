import { describe, expect, test } from "bun:test";
import { dump, findInBlob, indexOfBytes, inspect, parseNeedle, parseOffset } from "../../src/lib/files/hex";

const reading = (bytes: number[], little: boolean) => Object.fromEntries(inspect(Uint8Array.from(bytes), little).map((r) => [r.label, r.value]));

describe("hex-viewer", () => {
	test("prints the layout of hexdump -C", () => {
		// Output of: printf 'Hello, bytes!\n\001\377\200abc' | hexdump -C
		const bytes = Uint8Array.from([...new TextEncoder().encode("Hello, bytes!\n"), 1, 255, 128, ...new TextEncoder().encode("abc")]);
		expect(dump(bytes, 0)).toBe("00000000  48 65 6c 6c 6f 2c 20 62  79 74 65 73 21 0a 01 ff  |Hello, bytes!...|\n00000010  80 61 62 63                                       |.abc|");
	});

	test("reads offsets in both notations", () => {
		expect(["4096", "0x1000", "1000h", "1,024", " 0XfF "].map(parseOffset)).toEqual([4096, 4096, 4096, 1024, 255]);
		expect(["", "ff", "-1", "1.5", "0x"].map(parseOffset)).toEqual([null, null, null, null, null]);
	});

	test("reads search input and explains mistakes", () => {
		expect([...parseNeedle("89 50 4E 47", "hex")]).toEqual([0x89, 0x50, 0x4e, 0x47]);
		expect([...parseNeedle("0x0d,0x0a", "hex")]).toEqual([13, 10]);
		expect([...parseNeedle("é", "text")]).toEqual([0xc3, 0xa9]);
		expect([...parseNeedle("Hé", "utf16")]).toEqual([0x48, 0, 0xe9, 0]);
		expect(() => parseNeedle("8", "hex")).toThrow("two hex digits");
		expect(() => parseNeedle("zz", "hex")).toThrow("0 to 9");
	});

	test("finds bytes, also across the border between two pieces", async () => {
		const bytes = new Uint8Array(1000);
		bytes.set([1, 2, 3], 98);
		bytes.set(new TextEncoder().encode("Needle"), 500);
		const control = { cancelled: () => false };
		expect(await findInBlob(new Blob([bytes]), Uint8Array.from([1, 2, 3]), 0, false, control, 100)).toBe(98);
		expect(await findInBlob(new Blob([bytes]), Uint8Array.from([1, 2, 3]), 99, false, control, 100)).toBe(-1);
		expect(await findInBlob(new Blob([bytes]), new TextEncoder().encode("nEEDLE"), 0, true, control, 64)).toBe(500);
		expect(await findInBlob(new Blob([bytes]), new TextEncoder().encode("nEEDLE"), 0, false, control, 64)).toBe(-1);
		expect(indexOfBytes(Uint8Array.from([1, 1, 2]), Uint8Array.from([1, 2]))).toBe(1);
	});

	test("explains bytes as numbers in both byte orders", () => {
		// 3.14159274 is 40 49 0F DB and pi is 40 09 21 FB 54 44 2D 18 in IEEE 754, high byte first.
		expect(reading([0x40, 0x49, 0x0f, 0xdb], false)).toMatchObject({ "32-bit float": "3.14159274", "32-bit": "1078530011 unsigned, 1078530011 signed", "16-bit": "16457 unsigned, 16457 signed", "64-bit": "past the end" });
		expect(reading([0x18, 0x2d, 0x44, 0x54, 0xfb, 0x21, 0x09, 0x40], true)["64-bit float"]).toBe("3.141592653589793");
		expect(reading([0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff], true)).toMatchObject({ Binary: "11111111", "8-bit": "255 unsigned, -1 signed", "64-bit": "18446744073709551615 unsigned, -1 signed", "UTF-8 character": "none starts here" });
		// The last second a signed 32-bit clock can hold.
		expect(reading([0xff, 0xff, 0xff, 0x7f], true)["Unix time"]).toBe("2038-01-19 03:14:07 UTC");
	});

	test("reads characters of one to four bytes", () => {
		const character = (text: string) => reading([...new TextEncoder().encode(text)], true)["UTF-8 character"];
		expect(["A", "é", "₹", "😀", "\n"].map(character)).toEqual(["A (U+0041)", "é (U+00E9)", "₹ (U+20B9)", "😀 (U+1F600)", "U+000A"]);
		expect(reading([0xe2, 0x82], true)["UTF-8 character"]).toBe("none starts here");
	});
});
