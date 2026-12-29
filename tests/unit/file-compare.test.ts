import { describe, expect, test } from "bun:test";
import { compareFiles, comparisonText } from "@/lib/files/same-content";

const file = (name: string, content: BlobPart) => new File([content], name);
const say = async (a: File, b: File) => comparisonText(a, b, await compareFiles(a, b));

describe("comparing two files", () => {
	test("identical content under different names", async () => {
		expect(await say(file("a.txt", "Hello\n"), file("b.dat", "Hello\n"))).toStartWith("The files are identical, byte for byte.");
	});

	test("finds the first difference and counts all of them", async () => {
		const result = await compareFiles(file("a", "one\ntwo\nthree"), file("b", "one\ntwa\nthrEe"));
		expect(result).toMatchObject({ same: false, first: 6, different: 2, line: 2, values: [111, 97] });
		expect(await say(file("a", "Hello\n"), file("b", "Hellp\n"))).toContain("First difference at offset 4 (hex 4), line 1: 6F (o) against 70 (p)");
	});

	test("a file that only continues", async () => {
		const text = await say(file("a", "abc"), file("b", "abcdef"));
		expect(text).toContain("Size difference: 3 bytes");
		expect(text).toContain("The first 3 bytes are equal. The longer file only has more at its end.");
	});

	test("no line number for files that are not text", async () => {
		const result = await compareFiles(file("a.jpg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16])), file("b.png", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10])));
		expect(result).toMatchObject({ first: 0, line: 0 });
	});

	test("empty files and differences past the first piece", async () => {
		expect(await say(file("a", ""), file("b", ""))).toContain("Both files are empty");
		expect(await say(file("a", ""), file("b", "x"))).toContain("One of the files is empty.");
		const large = new Uint8Array(9_000_000);
		const other = large.slice();
		other[8_500_000] = 7;
		expect(await compareFiles(file("a", large), file("b", other))).toMatchObject({ first: 8_500_000, different: 1, line: 0 });
		expect(await say(file("a", large), file("b", other))).toContain("Bytes that differ: 1 of 9,000,000 compared (less than 0.01%)");
	});
});
