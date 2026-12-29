import md5 from "md5";
import { sha3_512 } from "@noble/hashes/sha3.js";
import { bytesToHex } from "@noble/hashes/utils.js";

async function subtleHex(algorithm: string, data: Uint8Array<ArrayBuffer>): Promise<string> {
	return bytesToHex(new Uint8Array(await crypto.subtle.digest(algorithm, data)));
}

/** Digests raw bytes, so a file's hash matches `sha256sum` and similar tools. */
export async function hashBytes(data: Uint8Array<ArrayBuffer>): Promise<Record<string, string>> {
	const [sha1, sha256, sha512] = await Promise.all([
		subtleHex("SHA-1", data),
		subtleHex("SHA-256", data),
		subtleHex("SHA-512", data),
	]);
	return {
		MD5: md5(data),
		"SHA-1": sha1,
		"SHA-256": sha256,
		"SHA-512": sha512,
		"SHA3-512": bytesToHex(sha3_512(data)),
	};
}
