// Key length for HS256/HS512: RFC 7518, section 3.2. Base64 and Base64URL: RFC 4648.
// Decoded lengths checked in tests/unit/secret-generator.test.ts and with Node's Buffer.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Create a random secret key and copy it as hex, Base64 or Base64URL. All three lines hold the same bytes in different spellings, so you can take whichever your configuration file asks for; 32 bytes is the default and right for most uses.

It replaces openssl rand -hex 32 and openssl rand -base64 32 for the moment when you have no terminal at hand: signing keys for JWT, session and cookie secrets, webhook secrets, encryption keys in a .env file.

## Which spelling to take

For 32 bytes you get:

- Hex, 64 characters: only 0 to 9 and a to f. Survives every file format, shell and form
- Base64, 44 characters: contains +, / and an = at the end. The usual form for frameworks that decode the key first
- Base64URL, 43 characters: - and _ instead of + and /, no = at the end. For addresses, headers, file names and JSON Web Keys

If the instructions do not say, look at the example value. An = at the end means Base64, a length of 64 without capitals means hex.

## Is the text the key, or do the bytes count?

Here most mix-ups happen. Some programs decode the text into 32 bytes. Others take the characters as they stand, so that a hex key becomes 64 bytes long, each with only 16 possible values. Both are safe: the key has 256 bits either way. But sender and receiver must do the same, or no signature will match. An error like "key must be 32 bytes" after you pasted hex tells you that the program does not decode it.

## How many bytes

- 16 bytes: AES-128, the smallest size to consider for a new secret
- 32 bytes: AES-256, HS256, session secrets
- 48 bytes: HS384
- 64 bytes: HS512

The standard for JWT signatures, RFC 7518, demands a key at least as long as the hash: 32 bytes for HS256 and 64 for HS512. Libraries differ in how strictly they check it. A made-up word as a JWT secret is a real danger, because anybody with one token can test millions of words against its signature offline, without your server noticing.

## Handling the key

Put it into the environment of the server or a secret store. Never put it in a repository, and not in the code of a web page or an app, where everyone can read it. In a .env file, wrap Base64 in quotes, since a few parsers stumble over the = sign.

Use a separate key for each purpose and for each environment. When a test key leaks, the live system is not affected. To replace a key without logging everybody out, let the server accept the old one for checking and use only the new one for signing, and remove the old one after the longest lifetime of a token.

A new key on this page appears with every press of the button and is not kept anywhere. For the main key of a production system, creating it on the server itself is still better, as it then never passes through a clipboard.`,
	features: [
		"Hex, Base64 and Base64URL of the same key, side by side",
		"1 to 1,024 random bytes, 32 by default",
		"Length of each spelling shown in its heading",
		"Separate copy and download buttons for the three forms",
		"Bytes come from crypto.getRandomValues without any conversion between",
		"Padding and characters follow RFC 4648",
	],
	howToUse: {
		name: "How to make a secret key",
		steps: [
			{ name: "Set Random bytes", text: "Keep 32, or enter 64 for HS512." },
			{ name: "Press New key", text: "Three fields appear: Hex, Base64 and Base64URL." },
			{ name: "Copy one of them", text: "Take the spelling your program expects. Mixing two of them gives different keys in programs that do not decode." },
			{ name: "Put it in place", text: "Paste it into the settings of the server, restart, and clear your clipboard." },
		],
	},
	faqs: [
		{ question: "What length does a JWT secret need?", answer: "At least 32 random bytes for HS256, 48 for HS384 and 64 for HS512. The values follow from RFC 7518." },
		{ question: "Why does the Base64 key end in an equals sign?", answer: "Base64 works in groups of 3 bytes. 32 is not a multiple of 3, so = fills up the last group. It belongs to the key text; do not cut it off unless your program uses Base64URL." },
		{ question: "Is a hex key weaker than a Base64 key?", answer: "Not when both hold the same number of bytes. Hex needs more characters for them, that is all." },
		{ question: "Can I use it for an RSA or Ed25519 key?", answer: "No. Those are pairs of a private and a public part with a mathematical relation. Use the key pair generator." },
		{ question: "What happens if I change the secret of a running site?", answer: "All signatures made with the old one become invalid. Users are signed out, and links in mails that were already sent stop working." },
	],
	seoDescription: "Create a random secret key of 1 to 1,024 bytes and copy it as hex, Base64 or Base64URL. For JWT, session, webhook and .env secrets.",
};
