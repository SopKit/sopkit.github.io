// Pairs checked with OpenSSL (sign and verify) and Node's WebCrypto (JWK). Standards: RFC 7517, 7638 (kid), 8037 (Ed25519 as JWK).
// Strength of key sizes: NIST SP 800-57 Part 1 Rev. 5, table 2.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Generate a public and private key for signing, as Ed25519, ECDSA P-256 or P-384, or RSA, and download both as PEM or JWK files. The pair is made by the cryptography built into your browser and is not sent anywhere.

The usual reasons to need one are JWT signatures, license files, signed updates and requests between two of your services. For logging in to servers take the SSH key generator, because SSH has its own file format.

## Which type?

- Ed25519: the best choice for something new. Tiny keys, fast, hard to use wrongly
- ECDSA P-256: when the other side does not know Ed25519, and for ES256 tokens. Same strength, 128 bits
- ECDSA P-384: when a rule demands 192 bits, for ES384
- RSA 2048, 3072, 4096: for old systems and for RS256 tokens. RSA needs 3072 bits to be as strong as P-256

Size shows the difference. The PEM file of a private Ed25519 key has 119 bytes, that of RSA 3072 has 2,488.

## PEM or JWK

PEM is the text between BEGIN and END lines. OpenSSL, web servers, Java, Go, Python and most JWT libraries read it. You get public-key.pem with BEGIN PUBLIC KEY and private-key.pem with BEGIN PRIVATE KEY, the PKCS#8 form for every type.

JWK writes the same key as JSON and is used in OpenID Connect and by the jose libraries. Here the files already contain use, alg and kid. The kid is the thumbprint defined in RFC 7638, calculated from the public key, so both halves carry the same one. To publish a key set, put the content of public-key.jwk.json into a list:

- {"keys": [ … ]}

Check before you upload it that there is no field named d. That one is the private part.

## Testing the pair

With OpenSSL you can see in a minute whether the two files belong together. The first command signs, the second one must answer "Verified OK":

- openssl dgst -sha256 -sign private-key.pem -out m.sig m.txt
- openssl dgst -sha256 -verify public-key.pem -signature m.sig m.txt

That is for ECDSA and RSA. Ed25519 has no separate hash step and needs openssl pkeyutl with -rawin, from OpenSSL 3 on.

ECDSA signatures come in two spellings, which costs many people an afternoon. OpenSSL writes DER, while JWT and browsers use the two numbers r and s side by side, 64 bytes for P-256. If a signature with the right key is refused, look there.

## Limits

These keys sign. They do not come with a certificate; for HTTPS you need one from an authority such as Let's Encrypt, whose client makes its own key. secp256k1, the curve of Bitcoin and Ethereum, is not offered by browsers. Nor is a password for the private file: whoever has it can sign in your name, so move it to the server or into a secret store and delete the download.`,
	features: [
		"Ed25519, ECDSA P-256 and P-384, RSA 2048, 3072 and 4096",
		"PEM files (SPKI and PKCS#8) or JWK files",
		"JWK with alg, use and an RFC 7638 thumbprint as kid",
		"Public and private key in separate files, or both as a ZIP",
		"Read by OpenSSL and Node without conversion",
		"Clear message if an older browser lacks Ed25519",
	],
	howToUse: {
		name: "How to generate a key pair",
		steps: [
			{ name: "Choose the Key type", text: "Ed25519 for new projects, ECDSA P-256 for ES256, RSA for RS256." },
			{ name: "Choose the Format", text: "PEM for files on a server, JWK for OpenID Connect and jose." },
			{ name: "Press Make key pair", text: "RSA 4096 can take a few seconds, the others appear at once." },
			{ name: "Download both files", text: "Give the public one to whoever checks your signatures. The private one stays with the program that signs." },
		],
	},
	faqs: [
		{ question: "Can I get the public key back from the private key?", answer: "Yes, it can always be calculated: openssl pkey -in private-key.pem -pubout. The other way round is impossible." },
		{ question: "Which key do I need for ES256?", answer: "ECDSA P-256. ES384 needs P-384, EdDSA needs Ed25519, and RS256 any RSA key from 2048 bits." },
		{ question: "Can I encrypt with these keys?", answer: "They are made for signatures. An RSA key in PEM form is accepted for encryption by other programs, but Ed25519 is not usable for that at all." },
		{ question: "Is it safe to make a production key in a browser?", answer: "The random numbers are as good as those of OpenSSL. The weak points are the download folder and the clipboard, so for important systems make the key where it will be used." },
		{ question: "Why does my library not accept the Ed25519 key?", answer: "Support came late in many of them, for example with Java 15 and OpenSSL 1.1.1. Update, or use ECDSA P-256." },
	],
	seoDescription: "Generate an Ed25519, ECDSA or RSA key pair in your browser and download it as PEM or JWK with kid. Tested with OpenSSL and Node.",
};
