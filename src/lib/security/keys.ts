/**
 * Key pairs from Web Crypto, written in the formats other programs read:
 * PEM (SPKI, PKCS#8, PKCS#1), JWK with an RFC 7638 key id, and OpenSSH.
 * Checked against openssl and ssh-keygen; see tests/unit/key-pairs.test.ts.
 */

export interface KeyFile {
	name: string;
	text: string;
}

type Bytes = Uint8Array<ArrayBuffer>;

const encoder = new TextEncoder();

export function toBase64(bytes: Uint8Array): string {
	let binary = "";
	for (let offset = 0; offset < bytes.length; offset += 16384) {
		binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
	}
	return btoa(binary);
}

const toBase64Url = (bytes: Uint8Array) =>
	toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function fromBase64Url(text: string): Bytes {
	return Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
}

function concat(...parts: Uint8Array[]): Bytes {
	const result = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
	let offset = 0;
	for (const part of parts) {
		result.set(part, offset);
		offset += part.length;
	}
	return result;
}

export function pem(label: string, bytes: Uint8Array, lineLength = 64): string {
	const lines = toBase64(bytes).match(new RegExp(`.{1,${lineLength}}`, "g")) ?? [];
	return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

/* Making keys */

export type KeyKind = "Ed25519" | "ECDSA P-256" | "ECDSA P-384" | "RSA 2048" | "RSA 3072" | "RSA 4096";

export async function makeKeyPair(kind: KeyKind): Promise<CryptoKeyPair> {
	const algorithm = kind.startsWith("RSA")
		? {
				name: "RSASSA-PKCS1-v1_5",
				modulusLength: Number(kind.slice(4)),
				publicExponent: new Uint8Array([1, 0, 1]),
				hash: "SHA-256",
			}
		: kind === "Ed25519"
			? { name: "Ed25519" }
			: { name: "ECDSA", namedCurve: kind.slice(6) };
	try {
		return (await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"])) as CryptoKeyPair;
	} catch (error) {
		if (kind === "Ed25519") {
			throw new Error("This browser cannot make Ed25519 keys. Update it, or choose another key type.");
		}
		throw error;
	}
}

const exported = async (format: "spki" | "pkcs8" | "raw", key: CryptoKey) =>
	new Uint8Array(await crypto.subtle.exportKey(format as "raw", key));

/* PEM */

/** Reads one DER element: where its content starts and where it ends. */
function element(der: Uint8Array, at: number): { start: number; end: number } {
	let length = der[at + 1];
	let start = at + 2;
	if (length & 0x80) {
		const size = length & 0x7f;
		length = 0;
		for (let i = 0; i < size; i++) length = length * 256 + der[start + i];
		start += size;
	}
	return { start, end: start + length };
}

/**
 * The key inside the wrapper. SPKI holds an algorithm and a BIT STRING, PKCS#8
 * a version, an algorithm and an OCTET STRING; for RSA the inner part is the
 * PKCS#1 structure that "BEGIN RSA ... KEY" files contain.
 */
export function unwrapRsa(der: Uint8Array, kind: "public" | "private"): Uint8Array {
	let at = element(der, 0).start;
	const skipped = kind === "public" ? 1 : 2;
	for (let i = 0; i < skipped; i++) at = element(der, at).end;
	const inner = element(der, at);
	// A BIT STRING starts with a count of unused bits, always 0 here.
	return der.slice(kind === "public" ? inner.start + 1 : inner.start, inner.end);
}

export async function pemFiles(pair: CryptoKeyPair, style: "PKCS#8" | "PKCS#1" = "PKCS#8"): Promise<KeyFile[]> {
	const [spki, pkcs8] = await Promise.all([exported("spki", pair.publicKey), exported("pkcs8", pair.privateKey)]);
	if (style === "PKCS#1") {
		return [
			{ name: "public-key.pem", text: pem("RSA PUBLIC KEY", unwrapRsa(spki, "public")) },
			{ name: "private-key.pem", text: pem("RSA PRIVATE KEY", unwrapRsa(pkcs8, "private")) },
		];
	}
	return [
		{ name: "public-key.pem", text: pem("PUBLIC KEY", spki) },
		{ name: "private-key.pem", text: pem("PRIVATE KEY", pkcs8) },
	];
}

/* JWK */

const JWK_ALGORITHMS: Record<string, string> = { "P-256": "ES256", "P-384": "ES384", Ed25519: "EdDSA" };

/** RFC 7638: SHA-256 of the required members, in alphabetical order, without spaces. */
export async function jwkThumbprint(jwk: JsonWebKey): Promise<string> {
	const required: Record<string, readonly (keyof JsonWebKey)[]> = {
		RSA: ["e", "kty", "n"],
		EC: ["crv", "kty", "x", "y"],
		OKP: ["crv", "kty", "x"],
	};
	const members = Object.fromEntries((required[jwk.kty ?? ""] ?? []).map((name) => [name, jwk[name]]));
	const digest = await crypto.subtle.digest("SHA-256", encoder.encode(JSON.stringify(members)));
	return toBase64Url(new Uint8Array(digest));
}

export async function jwkFiles(pair: CryptoKeyPair): Promise<KeyFile[]> {
	const [publicJwk, privateJwk] = await Promise.all([
		crypto.subtle.exportKey("jwk", pair.publicKey),
		crypto.subtle.exportKey("jwk", pair.privateKey),
	]);
	const kid = await jwkThumbprint(publicJwk);
	const alg = publicJwk.kty === "RSA" ? "RS256" : JWK_ALGORITHMS[publicJwk.crv ?? ""];
	const tidy = ({ key_ops: _uses, ext: _extractable, alg: _alg, ...key }: JsonWebKey) =>
		`${JSON.stringify({ kid, use: "sig", alg, ...key }, null, 2)}\n`;
	return [
		{ name: "public-key.jwk.json", text: tidy(publicJwk) },
		{ name: "private-key.jwk.json", text: tidy(privateJwk) },
	];
}

/* OpenSSH */

function uint32(value: number): Bytes {
	const bytes = new Uint8Array(4);
	new DataView(bytes.buffer).setUint32(0, value);
	return bytes;
}

/** RFC 4251 "string": a length and the bytes. */
function sshString(value: string | Uint8Array): Bytes {
	const bytes = typeof value === "string" ? encoder.encode(value) : value;
	return concat(uint32(bytes.length), bytes);
}

/** RFC 4251 "mpint": no leading zero bytes, but one in front when the top bit is set, so it stays positive. */
export function sshInteger(value: Uint8Array): Bytes {
	let first = 0;
	while (first < value.length && value[first] === 0) first++;
	const trimmed = value.subarray(first);
	return sshString(trimmed[0] & 0x80 ? concat(new Uint8Array(1), trimmed) : trimmed);
}

export type SshKind = "Ed25519" | "ECDSA P-256" | "ECDSA P-384" | "RSA 3072" | "RSA 4096";

/** The public blob and the fields of the private key, in the order OpenSSH stores them. */
async function sshParts(pair: CryptoKeyPair, kind: SshKind) {
	const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
	const field = (name: keyof JsonWebKey) => fromBase64Url(String(jwk[name]));
	if (kind === "Ed25519") {
		const type = "ssh-ed25519";
		const publicKey = field("x");
		return {
			type,
			publicBlob: concat(sshString(type), sshString(publicKey)),
			// OpenSSH keeps the 32-byte seed and the public key together as one 64-byte value.
			privateFields: concat(sshString(type), sshString(publicKey), sshString(concat(field("d"), publicKey))),
		};
	}
	const number = (name: keyof JsonWebKey) => sshInteger(field(name));
	if (kind.startsWith("ECDSA")) {
		// RFC 5656: the curve by name, then the public point, uncompressed (4, x, y).
		const curve = `nistp${kind.slice(-3)}`;
		const type = `ecdsa-sha2-${curve}`;
		const publicBlob = concat(sshString(type), sshString(curve), sshString(concat(new Uint8Array([4]), field("x"), field("y"))));
		return { type, publicBlob, privateFields: concat(publicBlob, number("d")) };
	}
	const type = "ssh-rsa";
	return {
		type,
		publicBlob: concat(sshString(type), number("e"), number("n")),
		privateFields: concat(sshString(type), number("n"), number("e"), number("d"), number("qi"), number("p"), number("q")),
	};
}

export async function sshFiles(pair: CryptoKeyPair, kind: SshKind, comment: string): Promise<KeyFile[]> {
	const label = comment.replace(/[\r\n]+/g, " ").trim();
	const { type, publicBlob, privateFields } = await sshParts(pair, kind);
	const check = uint32(crypto.getRandomValues(new Uint32Array(1))[0]);
	const secret = concat(check, check, privateFields, sshString(label));
	// Unencrypted keys are padded with 1, 2, 3 ... to a multiple of 8 bytes.
	const padding = Uint8Array.from({ length: (8 - (secret.length % 8)) % 8 }, (_, index) => index + 1);
	const file = concat(
		encoder.encode("openssh-key-v1\0"),
		sshString("none"),
		sshString("none"),
		sshString(""),
		uint32(1),
		sshString(publicBlob),
		sshString(concat(secret, padding)),
	);
	const name = kind === "Ed25519" ? "id_ed25519" : kind.startsWith("ECDSA") ? "id_ecdsa" : "id_rsa";
	const fingerprint = new Uint8Array(await crypto.subtle.digest("SHA-256", publicBlob));
	return [
		{ name: `${name}.pub`, text: `${type} ${toBase64(publicBlob)}${label ? ` ${label}` : ""}\n` },
		// OpenSSH itself breaks the lines after 70 characters.
		{ name, text: pem("OPENSSH PRIVATE KEY", file, 70) },
		{ name: "fingerprint.txt", text: `SHA256:${toBase64(fingerprint).replace(/=+$/, "")}\n` },
	];
}
