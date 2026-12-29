import { describe, expect, test } from "bun:test";
import { checkSignature, fromBase64Url, knownClaims, readToken, timeState, warnings } from "@/lib/text/dev/jwt";
import { jsonToTypes } from "@/lib/text/json-types";

const options = { root: "Order", style: "interface" as const, exported: true, readonly: false, unknownNull: false };

describe("types from JSON", () => {
	test("optional fields, unions and names", () => {
		expect(jsonToTypes('{"items":[{"a":1,"my-key":true},{"a":"x"}],"tags":["n",1],"none":null,"empty":[],"o":{}}', options)).toBe(
			'export interface Order {\n  items: Item[];\n  tags: (string | number)[];\n  none: null;\n  empty: unknown[];\n  o: Record<string, unknown>;\n}\n\nexport interface Item {\n  a: number | string;\n  "my-key"?: boolean;\n}',
		);
	});
	test("two shapes with one name stay apart, one shape is written once", () => {
		const out = jsonToTypes('{"home":{"address":{"city":"x"}},"work":{"address":{"zip":1}},"bill":{"city":"y"}}', options);
		expect(out).toContain("interface Address {\n  city: string;");
		expect(out).toContain("interface Address2 {\n  zip: number;");
		expect(out).toContain("bill: Address;");
	});
	test("lists and plain values at the top", () => {
		expect(jsonToTypes('[{"id":1},{"id":2,"x":null}]', { ...options, root: "users", unknownNull: true })).toBe("export type Users = User[];\n\nexport interface User {\n  id: number;\n  x?: unknown;\n}");
		expect(jsonToTypes("3", { ...options, exported: false })).toBe("type Order = number;");
		expect(jsonToTypes("[[1],[null]]", { ...options, readonly: true })).toBe("export type Order = readonly (readonly (number | null)[])[];");
		expect(jsonToTypes('{"user_name":{"2fa":1}}', { ...options, style: "type" })).toBe('export type Order = {\n  user_name: UserName;\n};\n\nexport type UserName = {\n  "2fa": number;\n};');
		expect(() => jsonToTypes("{a:1}", options)).toThrow();
	});
});

const SAMPLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
const url = (data: ArrayBuffer | string) => Buffer.from(data as string).toString("base64url");

describe("JSON Web Tokens", () => {
	test("reading", () => {
		const token = readToken(`Authorization: Bearer ${SAMPLE}`);
		expect(token.payload.value.name).toBe("John Doe");
		expect(knownClaims(token.payload.value).map((claim) => claim.value)).toEqual(["1234567890", "2018-01-18T01:30:22Z (1516239022)"]);
		expect(readToken(`${url('{"alg":"none"}')}.${url('{"name":"प्रिया","password":"x"}')}.`).payload.value.name).toBe("प्रिया");
		expect(warnings(readToken(`${url('{"alg":"none"}')}.${url('{"password":"x"}')}.`))).toHaveLength(2);
		expect(() => readToken("a.b")).toThrow("has 2");
		expect(() => readToken("a.b.c.d.e")).toThrow("encrypted");
		expect(() => readToken("%%.b.c")).toThrow("header");
		expect(() => readToken(`${url("hello")}.${url("{}")}.x`)).toThrow("not JSON");
	});
	test("dates", () => {
		expect(timeState({ exp: 1000 }, 4600)).toEqual({ ok: false, text: "Expired 60 minutes ago." });
		expect(timeState({ exp: 1000 }, 1000).ok).toBe(false);
		expect(timeState({ exp: 1000 }, 940).text).toBe("Not expired. 60 seconds left.");
		expect(timeState({ nbf: 2000 }, 1000).ok).toBe(false);
		expect(timeState({ exp: 1767225600000 }, 1000).text).toContain("milliseconds");
		expect(timeState({}, 0).text).toContain("no exp");
	});
	test("signatures", async () => {
		const token = readToken(SAMPLE);
		expect(await checkSignature(token, "your-256-bit-secret")).toBe(true);
		expect(await checkSignature(token, "eW91ci0yNTYtYml0LXNlY3JldA==", true)).toBe(true);
		expect(await checkSignature(token, "wrong")).toBe(false);
		for (const [alg, params, sign] of [
			["RS256", { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, "RSASSA-PKCS1-v1_5"],
			["PS384", { name: "RSA-PSS", hash: "SHA-384", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, { name: "RSA-PSS", saltLength: 48 }],
			["ES256", { name: "ECDSA", namedCurve: "P-256" }, { name: "ECDSA", hash: "SHA-256" }],
			["EdDSA", { name: "Ed25519" }, "Ed25519"],
		] as [string, any, any][]) {
			const pair = (await crypto.subtle.generateKey(params, true, ["sign", "verify"])) as CryptoKeyPair;
			const signed = `${url(JSON.stringify({ alg, kid: "k1" }))}.${url('{"a":1}')}`;
			const made = readToken(`${signed}.${url(await crypto.subtle.sign(sign, pair.privateKey, new TextEncoder().encode(signed)))}`);
			const pem = `-----BEGIN PUBLIC KEY-----\n${Buffer.from(await crypto.subtle.exportKey("spki", pair.publicKey)).toString("base64").replace(/(.{64})/g, "$1\n")}\n-----END PUBLIC KEY-----`;
			const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1", use: "sig" };
			expect([alg, await checkSignature(made, pem)]).toEqual([alg, true]);
			expect([alg, await checkSignature(made, JSON.stringify({ keys: [{ kid: "other", kty: "EC" }, jwk] }))]).toEqual([alg, true]);
			expect(await checkSignature({ ...made, signed: `${signed}x` }, pem)).toBe(false);
		}
		const rs = readToken(`${url('{"alg":"RS256"}')}.${url("{}")}.AAAA`);
		await expect(checkSignature(rs, "secret")).rejects.toThrow("public key");
		await expect(checkSignature(rs, "-----BEGIN PRIVATE KEY-----\nAA\n-----END PRIVATE KEY-----")).rejects.toThrow("private key");
		await expect(checkSignature(rs, '{"kty":"EC"}')).rejects.toThrow("cannot be used");
	});
	test("Base64url", () => expect([...fromBase64Url("-_8")]).toEqual([251, 255]));
});
