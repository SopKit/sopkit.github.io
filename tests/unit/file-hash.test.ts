import { describe, expect, test } from "bun:test";
import { type DigestOptions, digestFile } from "@/lib/security/digest-file";
import { checksumReport, FILE_ALGORITHMS, type FileAlgorithm, openFileHasher, readPublished, wholeFileLimit } from "@/lib/security/file-checksum";
import { readSums } from "@/lib/security/sums-module";

/** Digests of "abc" from RFC 1321, FIPS 180-4 and FIPS 202. */
const ABC: Record<(typeof FILE_ALGORITHMS)[number], string> = {
	MD5: "900150983cd24fb0d6963f7d28e17f72",
	"SHA-1": "a9993e364706816aba3e25717850c26c9cd0d89d",
	"SHA-256": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
	"SHA-384": "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7",
	"SHA-512": "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
	"SHA3-256": "3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532",
	"SHA3-512": "b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0",
};
const abc = (name = "abc.txt") => new File(["abc"], name);
const hashFile = async (file: Blob, algorithm: FileAlgorithm, options: DigestOptions = { wholeFileLimit: 1e9 }) => (await digestFile(file, [algorithm], options))[algorithm];
/** Another implementation: the one built into Bun. */
const reference = (algorithm: string, data: Uint8Array) => new Bun.CryptoHasher(algorithm.toLowerCase().replace(/^sha-/, "sha") as "sha256").update(data).digest("hex");
const noise = (length: number) => {
	const data = new Uint8Array(length);
	for (let at = 0; at < length; at += 65536) crypto.getRandomValues(data.subarray(at, at + 65536));
	return data;
};

describe("file hashes", () => {
	test("match the published digests, in one piece and piece by piece", async () => {
		for (const algorithm of FILE_ALGORITHMS) {
			expect(await hashFile(abc(), algorithm)).toBe(ABC[algorithm]);
			expect(await hashFile(abc(), algorithm, { wholeFileLimit: 0 })).toBe(ABC[algorithm]);
		}
	});

	test("NIST's one million letters a, and an empty file", async () => {
		const million = new Blob(["a".repeat(1_000_000)]);
		const digest = "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0";
		expect(await hashFile(million, "SHA-256")).toBe(digest);
		expect(await hashFile(million, "SHA-256", { wholeFileLimit: 0 })).toBe(digest);
		expect(await hashFile(new Blob([]), "SHA-256", { wholeFileLimit: 0 })).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
	});

	test("a file of several pieces matches another implementation", async () => {
		const data = crypto.getRandomValues(new Uint8Array(65536));
		const parts = Array.from({ length: 150 }, () => data); // 9.4 MB, three pieces
		const own = new Bun.CryptoHasher("sha512");
		for (const part of parts) own.update(part);
		let read = 0;
		expect(await hashFile(new Blob(parts), "SHA-512", { wholeFileLimit: 0, onBytes: (count) => (read += count) })).toBe(own.digest("hex"));
		expect(read).toBe(150 * 65536);
	});

	test("lengths around the block sizes, in JavaScript and in the module", async () => {
		const sums = await readSums(await Bun.file("wasm-src/sums/sums.wasm").arrayBuffer());
		for (const length of [0, 1, 55, 56, 63, 64, 65, 71, 72, 73, 111, 112, 127, 128, 129, 135, 136, 137, 262_143, 262_144, 262_145, 1_000_000]) {
			const data = noise(length);
			for (const algorithm of FILE_ALGORITHMS) {
				const expected = reference(algorithm, data);
				expect(await hashFile(new Blob([data]), algorithm, {})).toBe(expected);
				const hash = sums.start(algorithm);
				if (!hash) continue;
				// Pieces of an odd length, so that blocks lie across their ends.
				for (let at = 0; at < length; at += 99_991) hash.update(data.subarray(at, at + 99_991));
				expect(Buffer.from(hash.digest()).toString("hex")).toBe(expected);
			}
		}
		expect(sums.start("MD5")).toBeUndefined();
	});

	test("all checksums in one pass, in a worker", async () => {
		const data = noise(9_000_001);
		const hasher = openFileHasher();
		let read = 0;
		const digests = await hasher.digest(new Blob([data]), FILE_ALGORITHMS, { onBytes: (count) => (read += count) });
		for (const algorithm of FILE_ALGORITHMS) expect(digests[algorithm]).toBe(reference(algorithm, data));
		expect(read).toBe(data.length);
		const next = await hasher.digest(new Blob([data.subarray(5)]), ["MD5"]);
		expect(next).toEqual({ MD5: reference("MD5", data.subarray(5)) });
		hasher.close();
	});

	test("without a worker, and after cancelling", async () => {
		const data = noise(3_000_000);
		const { Worker } = globalThis;
		try {
			// @ts-expect-error: an old browser
			globalThis.Worker = undefined;
			expect(await openFileHasher().digest(new Blob([data]), ["SHA-256"])).toEqual({ "SHA-256": reference("SHA-256", data) });
		} finally {
			globalThis.Worker = Worker;
		}
		const job = new AbortController();
		const pending = openFileHasher(job.signal).digest(new Blob([data]), ["SHA3-512"]);
		job.abort(new Error("stop"));
		await expect(pending).rejects.toThrow("stop");
	});

	test("the memory for whole files follows the device", () => {
		const MB = 1024 * 1024;
		expect(wholeFileLimit({ userAgent: "Mozilla/5.0 (iPhone; ...)" })).toBe(64 * MB);
		expect(wholeFileLimit({ deviceMemory: 8, userAgent: "Windows" })).toBe(512 * MB);
		expect(wholeFileLimit({ deviceMemory: 8, userAgent: "Linux; Android 15" })).toBe(256 * MB);
		expect(wholeFileLimit({ deviceMemory: 0.5, userAgent: "Linux; Android 9" })).toBe(16 * MB);
		expect(wholeFileLimit({ deviceMemory: 32, userAgent: "Windows" })).toBe(1024 * MB);
	});
});

describe("published checksums", () => {
	const hash = ABC["SHA-256"];
	test("are read in the usual layouts", () => {
		expect(readPublished(hash)).toEqual([{ hash, name: undefined, algorithm: "SHA-256" }]);
		expect(readPublished(`${hash}  abc.txt\n${ABC.MD5} *dir/b c.iso`)).toEqual([
			{ hash, name: "abc.txt", algorithm: "SHA-256" },
			{ hash: ABC.MD5, name: "dir/b c.iso", algorithm: "MD5" },
		]);
		expect(readPublished(`SHA256 (abc.txt) = ${hash}`)[0]).toEqual({ hash, name: "abc.txt", algorithm: "SHA-256" });
		expect(readPublished(`sha256:${hash}`)[0].algorithm).toBe("SHA-256");
		expect(readPublished(`SHA256          ${hash.toUpperCase()}       C:\\Users\\ada\\abc.txt`)[0]).toMatchObject({ hash, algorithm: "SHA-256" });
		expect(readPublished(`SHA3-256: ${ABC["SHA3-256"]}`)[0].algorithm).toBe("SHA3-256");
		expect(readPublished(hash.slice(1))).toEqual([]);
	});

	test("a match, a mismatch and a missing line are told apart", async () => {
		const [good, sums] = await checksumReport({ files: [abc()], algorithm: "SHA-512", expected: hash.toUpperCase() });
		expect(good.text).toStartWith("MATCH  abc.txt: the SHA-256 checksum");
		expect(sums).toMatchObject({ name: "SHA256SUMS.txt", text: `${hash}  abc.txt` });

		const [bad] = await checksumReport({ files: [abc()], algorithm: "SHA-256", expected: hash.replace("ba", "bb") });
		expect(bad.text).toStartWith("NO MATCH  abc.txt");

		const [list] = await checksumReport({ files: [abc(), abc("other.txt")], algorithm: "SHA-256", expected: `${hash}  abc.txt\n${hash}  third.txt` });
		expect(list.text.split("\n").map((line) => line.split("  ")[0])).toEqual(["MATCH", "NOT CHECKED"]);
	});

	test("one checksum for one file with another name still counts", async () => {
		const [good] = await checksumReport({ files: [abc("abc (1).txt")], algorithm: "SHA-256", expected: `${hash}  abc.txt` });
		expect(good.text).toStartWith("MATCH");
	});

	test("half a checksum is an error, not a mismatch", () => {
		expect(checksumReport({ files: [abc()], algorithm: "SHA-256", expected: hash.slice(0, 40) + "zz" })).rejects.toThrow("not complete");
		expect(checksumReport({ files: [], algorithm: "SHA-256" })).rejects.toThrow("Choose a file");
	});
});
