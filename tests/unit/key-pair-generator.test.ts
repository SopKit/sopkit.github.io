import { afterAll, describe, expect, test } from "bun:test";
import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jwkFiles, jwkThumbprint, makeKeyPair, pemFiles, sshFiles, sshInteger, type KeyKind } from "@/lib/security/keys";

const folder = mkdtempSync(join(tmpdir(), "sopkit-keys-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));
const MESSAGE = Buffer.from("signed with a generated key");

/** The two files belong together when the public one accepts a signature of the private one. */
function belongTogether(publicText: string, privateText: string) {
	const privateKey = createPrivateKey(privateText);
	const digest = privateKey.asymmetricKeyType === "ed25519" ? null : "sha256";
	expect(verify(digest, MESSAGE, createPublicKey(publicText), sign(digest, MESSAGE, privateKey))).toBe(true);
	return privateKey;
}

describe("PEM", () => {
	test("Node accepts every key type and the halves belong together", async () => {
		for (const kind of ["Ed25519", "ECDSA P-256", "ECDSA P-384", "RSA 2048"] as KeyKind[]) {
			const [publicFile, privateFile] = await pemFiles(await makeKeyPair(kind));
			expect(publicFile.text).toStartWith("-----BEGIN PUBLIC KEY-----\n");
			expect(privateFile.text).toStartWith("-----BEGIN PRIVATE KEY-----\n");
			belongTogether(publicFile.text, privateFile.text);
		}
	});

	test("PKCS#1 holds the same RSA key", async () => {
		const pair = await makeKeyPair("RSA 2048");
		const [, modern] = await pemFiles(pair);
		const [publicFile, privateFile] = await pemFiles(pair, "PKCS#1");
		expect(publicFile.text).toStartWith("-----BEGIN RSA PUBLIC KEY-----\n");
		expect(privateFile.text).toStartWith("-----BEGIN RSA PRIVATE KEY-----\n");
		const key = belongTogether(publicFile.text, privateFile.text);
		expect(key.asymmetricKeyDetails?.modulusLength).toBe(2048);
		expect(key.export({ type: "pkcs8", format: "pem" })).toBe(createPrivateKey(modern.text).export({ type: "pkcs8", format: "pem" }));
	});
});

describe("JWK", () => {
	test("thumbprints match RFC 7638 and RFC 8037", async () => {
		expect(
			await jwkThumbprint({
				kty: "RSA",
				n: "0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx4cbbfAAtVT86zwu1RK7aPFFxuhDR1L6tSoc_BJECPebWKRXjBZCiFV4n3oknjhMstn64tZ_2W-5JsGY4Hc5n9yBXArwl93lqt7_RN5w6Cf0h4QyQ5v-65YGjQR0_FDW2QvzqY368QQMicAtaSqzs8KJZgnYb9c7d0zgdAZHzu6qMQvRL5hajrn1n91CbOpbISD08qNLyrdkt-bFTWhAI4vMQFh6WeZu0fM4lFd2NcRwr3XPksINHaQ-G_xBniIqbw0Ls1jF44-csFCur-kEgU8awapJzKnqDKgw",
				e: "AQAB",
				alg: "RS256",
			}),
		).toBe("NzbLsXh8uDCcd-6MNwXF4W_7noWXFZAfHkxZsRGC9Xs");
		expect(await jwkThumbprint({ kty: "OKP", crv: "Ed25519", x: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo" })).toBe("kPrK_qmxVWaYVA9wwBF6Iuo3vVzz7TxHCTwXBygrS4k");
	});

	test("the public file has no private part and both have the same id", async () => {
		const [publicFile, privateFile] = (await jwkFiles(await makeKeyPair("ECDSA P-256"))).map(({ text }) => JSON.parse(text));
		expect(Object.keys(publicFile).sort()).toEqual(["alg", "crv", "kid", "kty", "use", "x", "y"]);
		expect(publicFile).toMatchObject({ alg: "ES256", kty: "EC", use: "sig" });
		expect(privateFile).toMatchObject({ ...publicFile, d: expect.any(String) });
		const [rsa] = await jwkFiles(await makeKeyPair("RSA 2048"));
		expect(JSON.parse(rsa.text)).toMatchObject({ alg: "RS256", e: "AQAB" });
	});
});

describe("OpenSSH", () => {
	test("whole numbers follow RFC 4251", () => {
		// Examples of section 5: 0x80 is 00 00 00 02 00 80, and 9a378f9b2e332a7 keeps its length.
		expect([...sshInteger(new Uint8Array([0x80]))]).toEqual([0, 0, 0, 2, 0, 0x80]);
		expect([...sshInteger(new Uint8Array([0, 0x09, 0xa3]))]).toEqual([0, 0, 0, 2, 0x09, 0xa3]);
		expect([...sshInteger(new Uint8Array([0]))]).toEqual([0, 0, 0, 0]);
	});

	const sshKeygen = Bun.which("ssh-keygen");
	test.skipIf(!sshKeygen)("ssh-keygen reads the keys, for every padding length", async () => {
		const run = (...args: string[]) => {
			const { stdout, stderr, exitCode } = Bun.spawnSync([sshKeygen!, ...args]);
			expect(stderr.toString()).toBe("");
			expect(exitCode).toBe(0);
			return stdout.toString().trim();
		};
		const cases = [
			...Array.from({ length: 9 }, (_, i) => ["Ed25519", "x".repeat(i)] as const),
			["ECDSA P-256", "ada@laptop"] as const,
			["ECDSA P-384", "ada@laptop"] as const,
			["RSA 3072", "ada@laptop"] as const,
		];
		for (const [kind, comment] of cases) {
			const [publicFile, privateFile, fingerprint] = await sshFiles(await makeKeyPair(kind), kind, comment);
			const path = join(folder, privateFile.name);
			writeFileSync(path, privateFile.text, { mode: 0o600 });
			writeFileSync(`${path}.pub`, publicFile.text);
			// Derives the public key from the private file and compares it with the .pub file.
			expect(run("-y", "-f", path).split(" ").slice(0, 2)).toEqual(publicFile.text.trim().split(" ").slice(0, 2));
			expect(run("-l", "-f", `${path}.pub`).split(" ")[1]).toBe(fingerprint.text.trim());
			rmSync(path);
			rmSync(`${path}.pub`);
		}
	});

	test("line breaks in the comment cannot add a second key line", async () => {
		const [publicFile] = await sshFiles(await makeKeyPair("Ed25519"), "Ed25519", "ada\nssh-ed25519 AAAA evil");
		expect(publicFile.text.trim().split("\n")).toHaveLength(1);
	});
});
