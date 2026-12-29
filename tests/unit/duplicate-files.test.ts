import { describe, expect, test } from "bun:test";
import { duplicatesCsv, duplicatesText, findDuplicates } from "@/lib/files/same-content";

const file = (path: string, content: BlobPart) => {
	const made = new File([content], path.split("/").pop() ?? path);
	Object.defineProperty(made, "webkitRelativePath", { value: path.includes("/") ? path : "" });
	return made;
};

describe("finding duplicates", () => {
	test("goes by content, not by name or size", async () => {
		const files = [file("a/photo.jpg", "one"), file("b/photo.jpg", "two"), file("b/copy of photo.jpg", "one"), file("notes.txt", "three")];
		const report = await findDuplicates(files);
		expect(report.groups.map((group) => group.files.map((item) => item.webkitRelativePath || item.name))).toEqual([["a/photo.jpg", "b/copy of photo.jpg"]]);
		expect(report.wasted).toBe(3);
		expect(duplicatesText(report, files.length)).toContain("1 group of identical files among 4 files. Keeping one of each would free 3 bytes (1 file).");
	});

	test("a difference far into large files is found", async () => {
		const large = new Uint8Array(9_000_000);
		const other = large.slice();
		other[8_999_999] = 1;
		expect((await findDuplicates([file("a", large), file("b", other)])).groups).toHaveLength(0);
		expect((await findDuplicates([file("a", large), file("b", large.slice())])).wasted).toBe(9_000_000);
	});

	test("empty files are listed apart", async () => {
		const report = await findDuplicates([file("a.txt", ""), file("b.txt", ""), file("c.txt", "x")]);
		expect(report.groups).toHaveLength(0);
		expect(report.empty).toHaveLength(2);
		expect(duplicatesText(report, 3)).toContain("Empty files (0 bytes)");
	});

	test("groups that free the most space come first, and the CSV is safe to open", async () => {
		const report = await findDuplicates([file("s1", "ab"), file("s2", "ab"), file("=big,1", "x".repeat(50)), file("big2", "x".repeat(50))]);
		expect(report.groups.map(({ bytes }) => bytes)).toEqual([50, 2]);
		expect(duplicatesCsv(report)).toContain('1,"\'=big,1",50,');
	});
});
