// Files tested with OpenSSL (rsa -check, sign and verify). Strength in bits: NIST SP 800-57 Part 1 Rev. 5, table 2.
// End dates: NIST IR 8547 (draft, 2024). Factoring records: https://en.wikipedia.org/wiki/RSA_numbers, products recomputed (RSA-896, RSA-270).
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Create an RSA key pair with 2048, 3072 or 4096 bits and download the private and public key as PEM files. You choose between the modern PKCS#8 form and the older PKCS#1 form, which some programs still insist on.

## The first line tells you the format

Error messages such as "unsupported key format", "wrong tag" or "no start line" mostly mean that the right key came in the wrong wrapping. Compare the first line of your file with what the program wants:

- BEGIN PRIVATE KEY: PKCS#8. Java, the browser's own cryptography, .NET and most current libraries
- BEGIN RSA PRIVATE KEY: PKCS#1. Older PHP and Ruby code, some cloud consoles and devices
- BEGIN PUBLIC KEY: the public half that goes with PKCS#8, also called SPKI
- BEGIN RSA PUBLIC KEY: the public half in PKCS#1
- BEGIN OPENSSH PRIVATE KEY: not from this page, that is for SSH

The numbers inside are the same. OpenSSL turns one into the other: openssl pkcs8 -topk8 -nocrypt changes PKCS#1 to PKCS#8, and openssl rsa -traditional goes back, with version 3.

## Which size

2048 bits correspond to 112 bits of strength and are the least that anyone should make today; NIST accepts them until the end of 2030. 3072 bits reach 128, the level of AES-128. 4096 bits are somewhat stronger again. A NIST draft plans to end all RSA signatures after 2035, whatever the size, because a large quantum computer could break them.

Bigger is not free. Signing took almost seven times as long with 4096 bits as with 2048 when we measured it in OpenSSL, which a busy server notices, and every signature grows from 256 to 512 bytes. Take 2048 if a manual names it, 3072 for keys that will live for many years, 4096 if a policy demands it.

Making the key also takes longer, since the browser has to find two large prime numbers by trial. With 4096 bits that can be a second or ten; both are normal. The public exponent is 65537, as in nearly all RSA keys.

## Checking what you got

openssl rsa -in private-key.pem -check -noout answers "RSA key ok". To see that the two files belong together, print the modulus of each and compare. A private key in PKCS#8 with 2048 bits has about 1,700 bytes, the public key 451.

## What an RSA key can do

It signs, for example RS256 tokens, SAML messages and Android or document signatures. And it encrypts very small amounts: with 2048 bits and OAEP with SHA-256, 190 bytes at most. Files are therefore encrypted with AES, and RSA protects only the AES key. An attempt to encrypt a whole text directly ends with "data too large for key size".

For a new system without old partners, look at elliptic curves first. Ed25519 and P-256 give the strength of RSA 3072 with much smaller and faster keys; you find them in the key pair generator.

The private file is not protected by a password. Add one before you store it anywhere: openssl pkcs8 -topk8 -in private-key.pem -out protected.pem asks for it.`,
	features: [
		"2048, 3072 and 4096 bits",
		"PKCS#8 with SPKI, or PKCS#1 for older programs",
		"Private and public key as separate PEM files",
		"Public exponent 65537",
		"Made with the browser's own cryptography, not with a script",
		"Opens in OpenSSL without conversion",
	],
	howToUse: {
		name: "How to generate RSA keys",
		steps: [
			{ name: "Pick the Key size", text: "2048 is the common minimum, 3072 the better choice for long use." },
			{ name: "Pick the Format", text: "PKCS#8 (BEGIN PRIVATE KEY) unless your program shows BEGIN RSA PRIVATE KEY in its example." },
			{ name: "Press Make RSA key pair", text: "Wait a moment with 4096 bits while the prime numbers are found." },
			{ name: "Save private-key.pem", text: "Keep it to yourself and set a password on it. public-key.pem may go to anyone." },
		],
	},
	faqs: [
		{ question: "Is RSA 2048 still safe?", answer: "Yes, for now. The largest RSA challenge number broken so far, in September 2026, has 896 bits, and each added bit makes the work harder. NIST allows 2048 bits until the end of 2030, so take 3072 for a key that must last longer." },
		{ question: "Can I use this key for SSH?", answer: "The numbers would do, the file format does not fit every client. The SSH key generator writes the right files directly." },
		{ question: "How do I get a certificate for this key?", answer: "Make a signing request with openssl req -new -key private-key.pem and send it to a certificate authority. The private key itself never leaves your computer." },
		{ question: "What if I lost the public key?", answer: "It is contained in the private one: openssl rsa -in private-key.pem -pubout writes it again." },
		{ question: "Can someone calculate my private key from the public one?", answer: "They would have to split a number of 617 digits, for 2048 bits, into its two prime factors. The record for numbers of this kind stood at 270 digits at the end of 2026." },
		{ question: "Are the keys stored on SopKit?", answer: "No. They exist in your browser tab until you close it. Nobody can send you a copy later." },
	],
	seoDescription: "Generate RSA keys with 2048, 3072 or 4096 bits as PEM files, in PKCS#8 or PKCS#1. With checks for OpenSSL and help on format errors.",
};
