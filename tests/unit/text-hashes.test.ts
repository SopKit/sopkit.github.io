import { describe, expect, test } from "bun:test";
import { hashBytes } from "../../src/lib/text-hashes";

// Reference digests of "abc" from RFC 1321, FIPS 180-4 and FIPS 202.
describe("hashBytes", () => {
	test("matches the published digests for abc", async () => {
		expect(await hashBytes(new TextEncoder().encode("abc"))).toEqual({
			MD5: "900150983cd24fb0d6963f7d28e17f72",
			"SHA-1": "a9993e364706816aba3e25717850c26c9cd0d89d",
			"SHA-256": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
			"SHA-512":
				"ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
			"SHA3-512":
				"b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0",
		});
	});

	test("hashes bytes that are not valid UTF-8 without re-encoding them", async () => {
		const digests = await hashBytes(new Uint8Array([0xff, 0xfe, 0x00, 0x80]));
		const expected = new Bun.CryptoHasher("sha256").update(new Uint8Array([0xff, 0xfe, 0x00, 0x80])).digest("hex");
		expect(digests["SHA-256"]).toBe(expected);
		expect(digests.MD5).toBe(new Bun.CryptoHasher("md5").update(new Uint8Array([0xff, 0xfe, 0x00, 0x80])).digest("hex"));
	});
});
