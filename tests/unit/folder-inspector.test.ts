import { describe, expect, test } from "bun:test";
import { extensionOf, LOOSE, NO_EXTENSION, readDropped, showSize, summarise } from "../../src/lib/files/folder";

const file = (path: string, bytes: number) => ({ path, bytes, modified: 0 });

describe("folder-inspector", () => {
	test("reads extensions without tripping over dot files", () => {
		expect(["a/Photo.JPG", "b.tar.gz", ".gitignore", "README", "a.b/c", "odd."].map(extensionOf)).toEqual(["jpg", "gz", NO_EXTENSION, NO_EXTENSION, NO_EXTENSION, NO_EXTENSION]);
	});

	test("adds up types, subfolders and sizes", () => {
		const s = summarise([file("site/index.html", 100), file("site/img/a.png", 500), file("site/img/big/b.PNG", 1500), file("site/img/big/c.png", 0), file("site/js/app.js", 300)], ["site", "site/empty"]);
		expect([s.name, s.files, s.folders, s.bytes, s.empty]).toEqual(["site", 5, 4, 2400, 1]);
		expect(s.types).toEqual([{ name: "png", files: 3, bytes: 2000 }, { name: "js", files: 1, bytes: 300 }, { name: "html", files: 1, bytes: 100 }]);
		expect(s.children).toEqual([{ name: "img", files: 3, bytes: 2000 }, { name: "js", files: 1, bytes: 300 }, { name: LOOSE, files: 1, bytes: 100 }]);
		expect(s.largest.map((f) => f.bytes)).toEqual([1500, 500, 300, 100, 0]);
	});

	test("handles several dropped items and an empty folder", () => {
		const several = summarise([file("a/x.txt", 1), file("b/y.txt", 2), file("z.txt", 4)]);
		expect([several.name, several.folders]).toEqual(["3 items", 2]);
		expect(several.children.map((c) => c.name)).toEqual([LOOSE, "b", "a"]);
		expect(summarise([], ["empty"])).toMatchObject({ name: "empty", files: 0, folders: 0, bytes: 0 });
	});

	test("shows decimal sizes and rounds into the next unit", () => {
		expect([0, 999, 1000, 1536, 999_949, 999_999, 1_500_000, 2_000_000_000].map(showSize)).toEqual(["0 B", "999 B", "1.0 KB", "1.5 KB", "999.9 KB", "1.0 MB", "1.5 MB", "2.0 GB"]);
	});

	test("walks dropped folders that come in portions, and counts what it cannot read", async () => {
		const leaf = (fullPath: string, size: number) => ({ isFile: true, fullPath, file: (ok: (f: unknown) => void, fail: (e: Error) => void) => (size < 0 ? fail(new Error("no")) : ok({ size, lastModified: 5 })) });
		const folder = (fullPath: string, portions: unknown[][]) => ({ isFile: false, fullPath, createReader: () => { const left = [...portions]; return { readEntries: (ok: (list: unknown[]) => void) => ok(left.shift() ?? []) }; } });
		const root = folder("/d", [[leaf("/d/1.txt", 1), leaf("/d/2.txt", -1)], [folder("/d/sub", [[leaf("/d/sub/3.txt", 3)]])]]);
		const result = await readDropped([root] as unknown as FileSystemEntry[], () => {}, () => false);
		expect(result).toEqual({ files: [{ path: "d/1.txt", bytes: 1, modified: 5 }, { path: "d/sub/3.txt", bytes: 3, modified: 5 }], folders: ["d", "d/sub"], unread: 1 });
	});
});
