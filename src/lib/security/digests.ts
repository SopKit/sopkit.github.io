import { FILE_ALGORITHMS, hashFile, type FileAlgorithm } from "./file-checksum";

export interface Digest {
	name: string;
	hex: string;
}

/** All results are kept side by side here, so the whole file is read into memory once for each. */
export const FILE_LIMIT = 64 * 1024 * 1024;

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

async function hmac(algorithm: FileAlgorithm, key: Uint8Array, data: Uint8Array): Promise<string> {
	const [{ hmac: sign }, { sha256, sha384, sha512 }, { md5, sha1 }, { sha3_256, sha3_512 }] = await Promise.all([
		import("@noble/hashes/hmac.js"),
		import("@noble/hashes/sha2.js"),
		import("@noble/hashes/legacy.js"),
		import("@noble/hashes/sha3.js"),
	]);
	const hashes = { "SHA-256": sha256, "SHA-384": sha384, "SHA-512": sha512, "SHA-1": sha1, MD5: md5, "SHA3-256": sha3_256, "SHA3-512": sha3_512 };
	return hex(sign(hashes[algorithm], key, data));
}

/** Every hash of the data, or every HMAC when there is a key. */
export async function allDigests(data: Blob, key = ""): Promise<Digest[]> {
	if (!key) return Promise.all(FILE_ALGORITHMS.map(async (name) => ({ name, hex: await hashFile(data, name) })));
	const [keyBytes, bytes] = [new TextEncoder().encode(key), new Uint8Array(await data.arrayBuffer())];
	return Promise.all(FILE_ALGORITHMS.map(async (name) => ({ name, hex: await hmac(name, keyBytes, bytes) })));
}

/** Name of the result that equals the pasted hash; case, spaces and a "sha256:" or "sha256=" prefix do not matter. */
export function matchingDigest(expected: string, digests: readonly Digest[]): string | undefined {
	const wanted = expected.trim().toLowerCase().replace(/^[a-z0-9-]+[:=]/, "").replace(/\s+/g, "");
	return wanted ? digests.find((digest) => digest.hex === wanted)?.name : undefined;
}
