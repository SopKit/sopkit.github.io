import { describe, expect, test } from "bun:test";
import { allDigests, matchingDigest } from "@/lib/security/digests";

const byName = async (text: string, key = "") => Object.fromEntries((await allDigests(new Blob([text]), key)).map(({ name, hex }) => [name, hex]));

describe("text hashes", () => {
	test("NIST's two-block message", async () => {
		const digests = await byName("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq");
		expect(digests["SHA-256"]).toBe("248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
		expect(digests["SHA-1"]).toBe("84983e441c3bd26ebaae4aa1f95129e5e54670f1");
		expect(digests["SHA3-256"]).toBe("41c0dba2a9d6240849100376a8235e2c82e1b9998a999e21db32dd97496d3376");
		expect(Object.keys(digests)).toHaveLength(7);
	});

	test("text is hashed as UTF-8", async () => {
		expect((await byName("नमस्ते"))["SHA-256"]).toBe(new Bun.CryptoHasher("sha256").update("नमस्ते").digest("hex"));
	});

	test("HMAC matches RFC 4231 and RFC 2202, test case 2", async () => {
		const macs = await byName("what do ya want for nothing?", "Jefe");
		expect(macs["SHA-256"]).toBe("5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
		expect(macs["SHA-1"]).toBe("effcdf6ae5eb2fa2d27416d5f184df9c259a7c79");
		expect(macs.MD5).toBe("750c783e6ab0b503eaa86e310a5db738");
	});
});

describe("comparison", () => {
	const digests = [{ name: "SHA-256", hex: "abcd12" }];
	test("ignores case, spaces and a webhook prefix", () => {
		for (const pasted of ["abcd12", " ABCD12\n", "sha256=abcd12", "sha256:ab cd 12"]) expect(matchingDigest(pasted, digests)).toBe("SHA-256");
		expect(matchingDigest("abcd13", digests)).toBeUndefined();
		expect(matchingDigest("  ", digests)).toBeUndefined();
	});
});
