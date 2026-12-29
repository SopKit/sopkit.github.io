/** JSON Web Tokens after RFC 7515 and RFC 7519: reading the parts, and checking a signature with the key you give. */

const decoder = new TextDecoder("utf-8", { fatal: true });

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
	const plain = text.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
	if (!/^[A-Za-z0-9+/]*$/.test(plain) || plain.length % 4 === 1) throw new Error("This part is not Base64url.");
	const binary = atob(plain);
	return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export interface TokenPart {
	text: string;
	value: Record<string, unknown>;
}

export interface Token {
	header: TokenPart;
	payload: TokenPart;
	signature: string;
	/** What the signature covers. */
	signed: string;
}

function readPart(name: string, text: string): TokenPart {
	let json: string;
	try {
		json = decoder.decode(fromBase64Url(text));
	} catch {
		throw new Error(`The ${name} is not valid Base64url text. Check that the whole token was copied.`);
	}
	let value: unknown;
	try {
		value = JSON.parse(json);
	} catch {
		throw new Error(`The ${name} can be decoded, but it is not JSON.`);
	}
	if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error(`The ${name} is not a JSON object.`);
	return { text: JSON.stringify(value, null, 2), value: value as Record<string, unknown> };
}

export function readToken(input: string): Token {
	const text = input.trim().replace(/^["']|["']$/g, "").replace(/^(?:authorization\s*:\s*)?bearer\s+/i, "").replace(/\s+/g, "");
	if (!text) throw new Error("Paste a token.");
	const parts = text.split(".");
	if (parts.length === 5) throw new Error("This is an encrypted token (JWE) with five parts. Its content can only be read with the private key of the receiver.");
	if (parts.length !== 3) throw new Error(`A token has three parts with dots between them. This text has ${parts.length}.`);
	return { header: readPart("header", parts[0]), payload: readPart("payload", parts[1]), signature: parts[2], signed: `${parts[0]}.${parts[1]}` };
}

const CLAIMS: Record<string, string> = { iss: "Issuer", sub: "Subject", aud: "Audience", exp: "Expires", nbf: "Not valid before", iat: "Issued", jti: "Token ID", auth_time: "Signed in", azp: "Authorized party", scope: "Scope", nonce: "Nonce" };

export interface Claim {
	name: string;
	label: string;
	value: string;
}

export function knownClaims(payload: Record<string, unknown>): Claim[] {
	return Object.entries(CLAIMS).filter(([name]) => payload[name] !== undefined).map(([name, label]) => {
		const raw = payload[name];
		const isTime = ["exp", "nbf", "iat", "auth_time"].includes(name) && typeof raw === "number" && Math.abs(raw) < 8.64e12;
		return { name, label, value: isTime ? `${new Date((raw as number) * 1000).toISOString().replace(".000Z", "Z")} (${raw})` : typeof raw === "string" ? raw : JSON.stringify(raw) };
	});
}

const span = (seconds: number) => {
	const size = Math.abs(seconds);
	const [unit, length] = ([["day", 86_400], ["hour", 3600], ["minute", 60], ["second", 1]] as [string, number][]).find(([, limit]) => size >= limit * (limit > 1 ? 2 : 1)) ?? ["second", 1];
	const count = Math.floor(size / length);
	return `${count.toLocaleString("en-US")} ${unit}${count === 1 ? "" : "s"}`;
};

export function timeState(payload: Record<string, unknown>, now = Date.now() / 1000): { ok: boolean; text: string } {
	const { exp, nbf } = payload;
	if (typeof exp === "number" && exp > 1e11) return { ok: false, text: "The exp value looks like milliseconds. The standard asks for seconds, so programs read this date as thousands of years away." };
	if (typeof exp === "number" && now >= exp) return { ok: false, text: `Expired ${span(now - exp)} ago.` };
	if (typeof nbf === "number" && now < nbf) return { ok: false, text: `Not valid yet. It starts in ${span(nbf - now)}.` };
	if (typeof exp === "number") return { ok: true, text: `Not expired. ${span(exp - now)} left.` };
	return { ok: true, text: "There is no exp claim, so this token never expires by itself." };
}

/** Things about the token that are a risk, whatever the signature says. */
export function warnings({ header, payload }: Token): string[] {
	const notes: string[] = [];
	const { alg } = header.value;
	if (typeof alg !== "string") notes.push("The header has no alg field, so a receiver cannot know how it was signed.");
	else if (alg.toLowerCase() === "none") notes.push('The algorithm is "none": the token is not signed and anybody can write one like it. A server must refuse it.');
	const secret = Object.keys(payload.value).find((key) => /pass(?:word|wd)|secret|card_?number|\bcvv\b|\bpin\b/i.test(key));
	if (secret) notes.push(`The payload has a field called ${secret}. Everybody who holds the token can read it.`);
	return notes;
}

type Params = { import: RsaHashedImportParams | EcKeyImportParams | HmacImportParams | { name: "Ed25519" }; verify: AlgorithmIdentifier | RsaPssParams | EcdsaParams };

function paramsFor(alg: string): Params {
	const bits = alg.slice(2);
	const hash = `SHA-${bits}`;
	if (/^HS(?:256|384|512)$/.test(alg)) return { import: { name: "HMAC", hash }, verify: "HMAC" };
	if (/^RS(?:256|384|512)$/.test(alg)) return { import: { name: "RSASSA-PKCS1-v1_5", hash }, verify: "RSASSA-PKCS1-v1_5" };
	if (/^PS(?:256|384|512)$/.test(alg)) return { import: { name: "RSA-PSS", hash }, verify: { name: "RSA-PSS", saltLength: Number(bits) / 8 } };
	if (/^ES(?:256|384|512)$/.test(alg)) return { import: { name: "ECDSA", namedCurve: { ES256: "P-256", ES384: "P-384", ES512: "P-521" }[alg] }, verify: { name: "ECDSA", hash } };
	if (alg === "EdDSA" || alg === "Ed25519") return { import: { name: "Ed25519" }, verify: "Ed25519" };
	throw new Error(`Signatures made with ${alg} cannot be checked here. HS, RS, PS and ES with 256, 384 or 512 bits and Ed25519 work.`);
}

const pemBytes = (text: string) => Uint8Array.from(atob(text.replace(/-----[^-]+-----|\s+/g, "")), (char) => char.charCodeAt(0));

/** The key is the shared secret for HS tokens, or a public key as PEM, JWK or a JWK set for the others. */
export async function checkSignature(token: Token, key: string, secretIsBase64 = false): Promise<boolean> {
	const alg = String(token.header.value.alg ?? "");
	if (alg.toLowerCase() === "none") throw new Error("This token has no signature to check.");
	const params = paramsFor(alg);
	const text = key.trim();
	let imported: CryptoKey;
	if (alg.startsWith("HS")) {
		if (/-----BEGIN/.test(text)) throw new Error(`${alg} needs the shared secret, not a key file.`);
		const secret = secretIsBase64 ? fromBase64Url(text) : new TextEncoder().encode(key);
		if (!secret.length) throw new Error("Enter the secret.");
		imported = await crypto.subtle.importKey("raw", secret, params.import, false, ["verify"]);
	} else {
		try {
			if (text.startsWith("{")) {
				const parsed = JSON.parse(text) as JsonWebKey & { keys?: (JsonWebKey & { kid?: string })[] };
				const kid = token.header.value.kid;
				const jwk = parsed.keys ? (parsed.keys.find((item) => item.kid === kid) ?? (parsed.keys.length === 1 ? parsed.keys[0] : undefined)) : parsed;
				if (!jwk) throw new Error(`The key set has no key with the ID ${String(kid)}.`);
				const { kty, n, e, crv, x, y } = jwk;
				imported = await crypto.subtle.importKey("jwk", { kty, n, e, crv, x, y }, params.import, false, ["verify"]);
			} else {
				if (/BEGIN (?:RSA |EC )?PRIVATE KEY/.test(text)) throw new Error("This is a private key. Checking needs only the public key, and a private key should not be pasted into pages.");
				if (/BEGIN CERTIFICATE/.test(text)) throw new Error("This is a certificate. Take the public key out of it first: openssl x509 -pubkey -noout -in cert.pem");
				if (/BEGIN RSA PUBLIC KEY/.test(text)) throw new Error("This key is in the older PKCS#1 form. Convert it first: openssl rsa -RSAPublicKey_in -in key.pem -pubout");
				if (!/BEGIN PUBLIC KEY/.test(text)) throw new Error(`${alg} needs a public key that starts with -----BEGIN PUBLIC KEY-----, or a JWK in curly brackets.`);
				imported = await crypto.subtle.importKey("spki", pemBytes(text), params.import, false, ["verify"]);
			}
		} catch (error) {
			if (error instanceof DOMException || error instanceof TypeError || error instanceof SyntaxError) throw new Error(`This key cannot be used with ${alg}. Check that its kind and its size fit the algorithm.`);
			throw error;
		}
	}
	return crypto.subtle.verify(params.verify, imported, fromBase64Url(token.signature), new TextEncoder().encode(token.signed));
}
