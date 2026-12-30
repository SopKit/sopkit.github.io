import { FILE_ALGORITHMS, openFileHasher } from "./file-checksum";

export interface Digest {
	name: string;
	hex: string;
}

/** Seven checksums of a larger file take so long that they would need a progress bar. The File Checksum tool has one. */
export const FILE_LIMIT = 64 * 1024 * 1024;

/** Every hash of the data, or every HMAC when there is a key. */
export async function allDigests(data: Blob, key = "", signal?: AbortSignal): Promise<Digest[]> {
	const hasher = openFileHasher(signal);
	try {
		const digests = await hasher.digest(data, FILE_ALGORITHMS, { key: key ? new TextEncoder().encode(key) : undefined });
		return FILE_ALGORITHMS.map((name) => ({ name, hex: digests[name] ?? "" }));
	} finally {
		hasher.close();
	}
}

/** Name of the result that equals the pasted hash; case, spaces and a "sha256:" or "sha256=" prefix do not matter. */
export function matchingDigest(expected: string, digests: readonly Digest[]): string | undefined {
	const wanted = expected.trim().toLowerCase().replace(/^[a-z0-9-]+[:=]/, "").replace(/\s+/g, "");
	return wanted ? digests.find((digest) => digest.hex === wanted)?.name : undefined;
}
