// Checked against src/lib/security/random-values.ts and `openssl rand -hex`. UUID layout: RFC 9562.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Generate random hexadecimal strings by number of bytes or by number of digits. With the default of 32 bytes you get 64 hex digits, or 256 bits, the same kind of value as the command openssl rand -hex 32.

## Bytes or digits

One byte is two hex digits, and mixing these up is the usual reason for a key that is "too short". Documentation that asks for a 32-byte key wants 64 digits. Documentation that asks for 32 characters of hex wants 16 bytes. Set Length counts to whichever of the two your source uses, and read the Size line below the result to check: it gives digits, bits and bytes.

Lengths that are often needed:

- 6 digits: a colour such as 3fa9c4
- 16 digits, 8 bytes: a span ID in tracing
- 32 digits, 16 bytes: an AES-128 key, an initialisation vector for AES-CBC, a trace ID
- 64 digits, 32 bytes: an AES-256 key, a webhook secret, a raw Wi-Fi key for WPA2
- 128 digits, 64 bytes: a key for HMAC-SHA512

An odd number of digits is possible as well. Seven digits are 28 bits; as they do not fill whole bytes, a program that decodes hex into bytes will refuse them.

## Capitals and 0x

Hex has no case: 7f and 7F are the same byte. Some programs compare texts, though, so match what is there already. Put 0x in front is for source code in C, JavaScript, Solidity or Python. Leave it off for OpenSSL, .env files and configuration forms, which expect digits only.

## Hex is longer, not stronger

A digit carries 4 bits, a letter from a mixed alphabet almost 6. A 32-digit hex string therefore has 128 bits, while 32 letters and digits have 190. For a machine key this does not matter as long as you count in bytes. If a form limits the number of characters, use another alphabet to fit more strength into it.

## Not everything written in hex may be random

A UUID looks like 32 hex digits, but six of its 128 bits are fixed in version 4 to mark the version and the variant, and strict parsers check them. A MAC address for a virtual machine needs a second digit of 2, 6, A or E, so that it counts as locally assigned and is no group address. And a hash is always the result of some input: random digits of the same length pass as a test value, never as a checksum.

## Lists

How many gives up to 500 values, one in each line. From 16 bytes on you can treat them as unique. With 4 bytes you should not: among 10,000 of them, the chance that two are the same is about 1.2 percent.`,
	features: [
		"Length in bytes, up to 1,024, or in digits, up to 2,048",
		"Odd numbers of digits are allowed",
		"Small letters by default, capital letters A to F as an option",
		"Optional 0x in front of every value",
		"Up to 500 values, one per line",
		"Size line with digits, bits and bytes for checking",
	],
	howToUse: {
		name: "How to generate random hex",
		steps: [
			{ name: "Enter the Length", text: "32 is filled in, the size of an AES-256 key." },
			{ name: "Set Length counts", text: "Bytes gives two digits for each one, Hex digits gives exactly the number you entered." },
			{ name: "Set the spelling", text: "Switch on Capital letters A to F or Put 0x in front if your program needs them." },
			{ name: "Press New random hex", text: "Then copy the line, or download the list." },
		],
	},
	faqs: [
		{ question: "How many characters is a 256-bit key in hex?", answer: "64. Each hex digit stands for 4 bits." },
		{ question: "Is this the same as openssl rand -hex?", answer: "The result is of the same kind: bytes from a secure random source, written as small hex digits. The difference is that the command also works on a server without a browser." },
		{ question: "Can I use it to make a random colour?", answer: "Yes. Choose Hex digits and 6, and put a # in front. The colours are spread evenly over all 16.7 million." },
		{ question: "Why does my program say odd-length string?", answer: "It turns pairs of digits into bytes and one digit is left over. Use an even number, or count in Bytes." },
		{ question: "Can I convert the key to Base64 later?", answer: "Yes, the bytes stay the same. If you know from the start that you need both spellings, the secret key generator shows hex and Base64 of one key together." },
	],
	seoDescription: "Generate random hex by bytes or by digits, up to 500 values, with capitals or 0x if needed. 32 bytes give a 64-digit, 256-bit key.",
};
