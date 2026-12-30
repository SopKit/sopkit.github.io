import { describe, expect, test } from "bun:test";
import { crc32 } from "@/lib/files/crc32";
import { entryProblem, extractBlob, readZip, safePath } from "@/lib/files/zip-read";
import { makeZip, uniquePaths, zipName } from "@/lib/files/zip-write";

/** Made with Python's zipfile (mixed), `zip -P secret` (locked) and by hand without the UTF-8 mark (sjis, cp437). */
const FIXTURES = {
	mixed: "UEsDBBQAAAgIANwbnl17OVO+FwAAABIAAAApAAAA4KS54KS/4KSo4KWN4KSm4KWAL+CkqOCkruCkuOCljeCkpOClhy50eHQBEgDt/+CkqOCkruCkuOCljeCkpOClh1BLAwQUAAAICADcG55d5xuEuBIAAAAPAAAADQAAAOaXpeacrOiqni50eHR73Dj5cdPkx42rHzcufNy4HgBQSwMEFAAAAAgA3BueXQAAAAACAAAAAAAAAAcAAABmb2xkZXIvAwBQSwMEFAAAAAgA3BueXQAAAAACAAAAAAAAABAAAABmb2xkZXIvZW1wdHkudHh0AwBQSwMEFAAAAAgA3BueXYnOZTsmAAAAECcAABMAAABmb2xkZXIvc3ViL2RlZXAudHh07cShDQAACAMwz52b53/FHSStaNqdSJIkSZIkSZIkSZIkSZL0uwNQSwMEFAAAAAgA3BueXVIx+40GAAAABAAAAAsAAAAuLi9ldmlsLnR4dEsty8wBAFBLAwQUAAAACADcG55d+zkrggUAAAADAAAAEgAAAEM6XFdpbmRvd3NcYmFkLnR4dEtKTAEAUEsDBBQAAAAIANwbnl2mUZMoBQAAAAMAAAAMAAAAL2V0Yy9hYnMudHh0S0wqBgBQSwECFAMUAAAICADcG55dezlTvhcAAAASAAAAKQAAAAAAAAAAAAAAgAEAAAAA4KS54KS/4KSo4KWN4KSm4KWAL+CkqOCkruCkuOCljeCkpOClhy50eHRQSwECFAMUAAAICADcG55d5xuEuBIAAAAPAAAADQAAAAAAAAAAAAAAgAFeAAAA5pel5pys6KqeLnR4dFBLAQIUAxQAAAAIANwbnl0AAAAAAgAAAAAAAAAHAAAAAAAAAAAAEAD9QZsAAABmb2xkZXIvUEsBAhQDFAAAAAgA3BueXQAAAAACAAAAAAAAABAAAAAAAAAAAAAAAIABwgAAAGZvbGRlci9lbXB0eS50eHRQSwECFAMUAAAACADcG55dic5lOyYAAAAQJwAAEwAAAAAAAAAAAAAAgAHyAAAAZm9sZGVyL3N1Yi9kZWVwLnR4dFBLAQIUAxQAAAAIANwbnl1SMfuNBgAAAAQAAAALAAAAAAAAAAAAAACAAUkBAAAuLi9ldmlsLnR4dFBLAQIUAxQAAAAIANwbnl37OSuCBQAAAAMAAAASAAAAAAAAAAAAAACAAXgBAABDOlxXaW5kb3dzXGJhZC50eHRQSwECFAMUAAAACADcG55dplGTKAUAAAADAAAADAAAAAAAAAAAAAAAgAGtAQAAL2V0Yy9hYnMudHh0UEsFBgAAAAAIAAgA+QEAANwBAAAAAA==",
	locked: "UEsDBAoACQAAANwbnl3xhmx6DwAAAAMAAAAKABwAYS9ub3RlLnR4dFVUCQADmC00a5gtNGt1eAsAAQTQBAAABNAEAAB9KypGYprvsJFk9awwJzJQSwcI8YZseg8AAAADAAAAUEsDBAoACQAAANwbnl3xhmx6DwAAAAMAAAAKABwAYy9ub3RlLnR4dFVUCQADmC00a5gtNGt1eAsAAQTQBAAABNAEAACddJhEtO5TuzfvPKnulN5QSwcI8YZseg8AAAADAAAAUEsBAh4DCgAJAAAA3BueXfGGbHoPAAAAAwAAAAoAGAAAAAAAAQAAALSBAAAAAGEvbm90ZS50eHRVVAUAA5gtNGt1eAsAAQTQBAAABNAEAABQSwECHgMKAAkAAADcG55d8YZseg8AAAADAAAACgAYAAAAAAABAAAAtIFjAAAAYy9ub3RlLnR4dFVUBQADmC00a3V4CwABBNAEAAAE0AQAAFBLBQYAAAAAAgACAKAAAADGAAAAAAA=",
	sjis: "UEsDBBQAAAAAAAAAIVqGphA2BQAAAAUAAAAQAAAAk/qWe4zqgsyOkZe/LnR4dGhlbGxvUEsDBBQAAAAAAAAAIVqDFtyMAQAAAAEAAAALAAAAjsqQXi+I6i50eHR4UEsBAhQAFAAAAAAAAAAhWoamEDYFAAAABQAAABAAAAAAAAAAAAAAAAAAAAAAAJP6lnuM6oLMjpGXvy50eHRQSwECFAAUAAAAAAAAACFagxbcjAEAAAABAAAACwAAAAAAAAAAAAAAAAAzAAAAjsqQXi+I6i50eHRQSwUGAAAAAAIAAgB3AAAAXQAAAAAA",
	cp437: "UEsDBBQAAAAAAAAAIVqGphA2BQAAAAUAAAALAAAAmmJ1bmcggi50eHRoZWxsb1BLAQIUABQAAAAAAAAAIVqGphA2BQAAAAUAAAALAAAAAAAAAAAAAAAAAAAAAACaYnVuZyCCLnR4dFBLBQYAAAAAAQABADkAAAAuAAAAAAA=",
};
const blobOf = (name: keyof typeof FIXTURES) => new Blob([Uint8Array.from(atob(FIXTURES[name]), (char) => char.charCodeAt(0))]);

describe("opening a ZIP", () => {
	test("reads names in any script, folders and empty files", async () => {
		const { entries, oldNames } = await readZip(blobOf("mixed"));
		expect(oldNames).toBe(false);
		expect(entries.map(({ path }) => path)).toEqual(["हिन्दी/नमस्ते.txt", "日本語.txt", "folder", "folder/empty.txt", "folder/sub/deep.txt", "evil.txt", "Windows/bad.txt", "etc/abs.txt"]);
		expect(entries.map(({ folder }) => folder)).toEqual([false, false, true, false, false, false, false, false]);
		expect(entries.filter(({ cleaned }) => cleaned).map(({ path }) => path)).toEqual(["evil.txt", "Windows/bad.txt", "etc/abs.txt"]);
	});

	test("unpacks the content", async () => {
		const blob = blobOf("mixed");
		const { entries } = await readZip(blob);
		expect(await (await extractBlob(blob, entries[0])).text()).toBe("नमस्ते");
		expect(await (await extractBlob(blob, entries[4])).text()).toBe("deep\n".repeat(2000));
		expect((await extractBlob(blob, entries[3])).size).toBe(0);
	});

	test("refuses content that does not match its checksum", async () => {
		const bytes = Uint8Array.from(atob(FIXTURES.mixed), (char) => char.charCodeAt(0));
		const blob = new Blob([bytes]);
		const { entries } = await readZip(blob);
		// The first entry is stored or deflated text; change one byte of the packed data.
		bytes[entries[1].offset + 30 + 13 + 4] ^= 0x10;
		await expect(extractBlob(new Blob([bytes]), entries[1])).rejects.toThrow(/damaged/);
	});

	test("opens the classic encryption with the right password only", async () => {
		const blob = blobOf("locked");
		const { entries } = await readZip(blob);
		expect(entries.map(({ path, encrypted }) => [path, encrypted])).toEqual([["a/note.txt", true], ["c/note.txt", true]]);
		expect(await (await extractBlob(blob, entries[0], "secret")).text()).toBe("one");
		await expect(extractBlob(blob, entries[0], "Secret")).rejects.toThrow(/password/i);
		await expect(extractBlob(blob, entries[0])).rejects.toThrow(/password/i);
	});

	test("reads old names in the chosen character set", async () => {
		expect((await readZip(blobOf("sjis"))).oldNames).toBe(true);
		expect((await readZip(blobOf("sjis"), "shift_jis")).entries.map(({ path }) => path)).toEqual(["日本語の資料.txt", "写真/一.txt"]);
		expect((await readZip(blobOf("cp437"))).entries[0].path).toBe("Übung é.txt");
	});

	test("says what is wrong with other files", async () => {
		await expect(readZip(new Blob(["Hello"]))).rejects.toThrow(/not a ZIP/);
		await expect(readZip(new Blob([]))).rejects.toThrow(/empty/);
		await expect(readZip(blobOf("mixed").slice(0, 400))).rejects.toThrow(/cut off/);
		await expect(readZip(new Blob(["Rar!\u001a\u0007"]))).rejects.toThrow(/RAR/);
	});

	test("names packing methods it cannot open", () => {
		const entry = { path: "a", cleaned: false, folder: false, bytes: 1, packed: 1, modified: null, encrypted: true, method: 99, crc: 0, offset: 0, checkByte: 0 };
		expect(entryProblem(entry)).toMatch(/AES/);
		expect(entryProblem({ ...entry, method: 9 })).toMatch(/Deflate64/);
		expect(entryProblem({ ...entry, method: 8 })).toBe("");
	});
});

describe("paths", () => {
	test("never lead out of the folder", () => {
		expect(safePath("../../etc/passwd")).toEqual({ path: "etc/passwd", cleaned: true });
		expect(safePath("C:\\Windows\\x.dll").path).toBe("Windows/x.dll");
		expect(safePath("a/./b//c.txt").path).toBe("a/b/c.txt");
		expect(safePath("..").path).toBe("unnamed");
		expect(safePath("notes..txt")).toEqual({ path: "notes..txt", cleaned: false });
		expect(safePath("folder/")).toEqual({ path: "folder", cleaned: false });
	});

	test("stay apart when names repeat", () => {
		expect(uniquePaths(["a.txt", "a.txt", "A.TXT", "x/a.txt", ".env", ".env", "../up.txt"])).toEqual(["a.txt", "a (2).txt", "A (3).TXT", "x/a.txt", ".env", ".env (2)", "up.txt"]);
	});

	test("archive names", () => {
		expect(zipName("photos")).toBe("photos.zip");
		expect(zipName("a/b:c.ZIP")).toBe("a_b_c.zip");
		expect(zipName("  ")).toBe("files.zip");
	});
});

const noise = (length: number) => {
	const data = new Uint8Array(length);
	for (let at = 0; at < length; at += 65536) crypto.getRandomValues(data.subarray(at, at + 65536));
	return data;
};

test("crc32 of the standard check string, and of parts at any address", () => {
	expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
	const data = noise(1000);
	for (let start = 0; start < 9; start++) for (const length of [0, 1, 7, 8, 9, 31, 500]) expect(crc32(data.subarray(start, start + length))).toBe(Bun.hash.crc32(data.slice(start, start + length)));
	expect(crc32(data.subarray(333), crc32(data.subarray(0, 333)))).toBe(Bun.hash.crc32(data));
});

describe("creating a ZIP", () => {
	test("what goes in comes out", async () => {
		const zip = await makeZip([
			{ path: "नोट्स/एक.txt", file: new Blob(["नमस्ते ".repeat(500)]), modified: new Date(2026, 0, 2, 3, 4, 6).getTime() },
			{ path: "empty.txt", file: new Blob([]) },
			{ path: "empty.txt", file: new Blob(["second"]) },
		]);
		const { entries } = await readZip(zip);
		expect(entries.map(({ path }) => path)).toEqual(["नोट्स/एक.txt", "empty.txt", "empty (2).txt"]);
		expect(entries[0].modified).toEqual(new Date(2026, 0, 2, 3, 4, 6));
		expect(entries[0].packed).toBeLessThan(entries[0].bytes / 10);
		expect(await (await extractBlob(zip, entries[0])).text()).toBe("नमस्ते ".repeat(500));
		expect(await (await extractBlob(zip, entries[2])).text()).toBe("second");
		// Made on Unix with the permissions rw-r--r--: without it "unzip" garbles the Hindi name, and with no permissions nobody may open the file.
		const bytes = Buffer.from(await zip.arrayBuffer());
		const at = bytes.indexOf("PK\u0001\u0002");
		expect(bytes[at + 5]).toBe(3);
		expect(bytes.readUInt32LE(at + 38) >>> 16).toBe(0o100644);
	});

	const text = new Blob([Array.from({ length: 60_000 }, (_, i) => `${i},${i * 7919 % 1000}\n`).join("")]);
	const withoutWorkers = async <T>(run: () => Promise<T>) => {
		const { Worker } = globalThis;
		try {
			globalThis.Worker = undefined as never;
			return await run();
		} finally {
			globalThis.Worker = Worker;
		}
	};

	test("several files in workers, on the page and at every level", async () => {
		const items = [{ path: "a/list.csv", file: text }, { path: "a/noise.dat", file: new Blob([noise(2_000_000)]) }, { path: "b/photo.jpg", file: text }, { path: "c/list.csv", file: text.slice(0, 5_000_000) }];
		const sizes: number[] = [];
		for (const [level, hasWorkers] of [["Normal", true], ["Normal", false], ["Maximum", true], ["Store", true]] as const) {
			let percent = 0;
			const make = () => makeZip(items, { level, onProgress: (value) => (percent = value) });
			const zip = await (hasWorkers ? make() : withoutWorkers(make));
			expect(Math.round(percent)).toBe(100);
			const { entries } = await readZip(zip);
			expect(entries.map(({ path }) => path)).toEqual(items.map(({ path }) => path));
			for (const [i, entry] of entries.entries()) expect(Bun.hash.crc32(await (await extractBlob(zip, entry)).arrayBuffer())).toBe(Bun.hash.crc32(await items[i].file.arrayBuffer()));
			// Noise does not get smaller, and a photo is packed already.
			expect(entries.map(({ method }) => method)).toEqual(level === "Store" ? [0, 0, 0, 0] : level === "Maximum" ? [8, 0, 8, 8] : [8, 0, 0, 8]);
			sizes.push(zip.size);
		}
		expect(sizes[1]).toBe(sizes[0]);
		expect(sizes[2]).toBeLessThan(sizes[0]);
		expect(sizes[3]).toBeGreaterThan(sizes[0]);
	});

	test("cancelling stops it, and more than 4 GB is refused", async () => {
		const job = new AbortController();
		const pending = makeZip([{ path: "a", file: text }], { signal: job.signal });
		job.abort();
		await expect(pending).rejects.toThrow("Cancelled");
		await expect(makeZip([{ path: "a", file: { size: 4_294_967_290 } as Blob }])).rejects.toThrow(/larger than 4 GB/);
	});

	test("refuses an empty list", async () => {
		await expect(makeZip([])).rejects.toThrow(/at least one/);
	});
});
