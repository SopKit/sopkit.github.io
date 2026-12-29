import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 4648 sections 6, 7 and 10 (alphabets, padding, test
// vectors), RFC 4226 section 4 (secret length) and RFC 6238 appendix B.
export const content: ManualToolContent = {
	whatItIs: `Base32 writes bytes with 32 characters: the letters A to Z and the digits 2 to 7. You meet it most often as the setup key of a two-factor app. This page encodes text or hex bytes to Base32, and decodes a Base32 value to text and to hexadecimal.

## Reading a two-factor secret

Set Convert to Decode Base32 and enter jbsw y3dp ehpk 3pxp, an example key found in many tutorials. Spaces and small letters are fine. The answer is ten bytes, 48 65 6c 6c 6f 21 de ad be ef, with a note that they are not readable text. That is how it should be: a real secret is random, so only its hexadecimal form is useful, for instance for a library that wants the key as bytes.

The other direction is Hex bytes to Base32. Take the 20-byte test key from RFC 6238, 3132333435363738393031323334353637383930, and you get GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ. Turn off Add = padding when encoding for authenticator apps, since most of them expect the key without = signs.

Treat a live secret like a password. Whoever has it can produce your codes, so do not paste one into any website you do not trust. This page makes no request with it, which you can confirm in the network tab of your browser.

## Why 0, 1, 8 and 9 are missing

They look like O, I, B and g. Leaving them out, and ignoring the difference between capital and small letters, makes Base32 easier to read aloud or type than Base64. If you enter one of them, the tool suggests the letter it was probably meant to be.

The price is length. Five bytes take eight characters, so the result is 60% longer than the data, against 33% for Base64.

## Two alphabets in one standard

RFC 4648 also defines base32hex, with 0 to 9 and A to V. It keeps the sort order of the original data, and DNSSEC uses it. SopKit becomes KNXXAS3JOQ====== in the standard alphabet and ADNN0IR9EG====== in the extended one. A value decoded with the wrong alphabet gives nonsense or an error, so switch Alphabet if the text contains 0, 1, 8 or 9.

Crockford's Base32, used by ULIDs, is a third alphabet with other letters. It is not supported here.`,
	features: [
		"Encodes text or raw hex bytes, and decodes to both text and hex",
		"Standard and extended hex alphabets of RFC 4648",
		"Ignores spaces, hyphens, letter case and missing padding when decoding",
		"Optional = padding on output",
		"Catches impossible lengths and points out characters that are often misread",
	],
	howToUse: {
		name: "How to encode or decode Base32",
		steps: [
			{ name: "Enter the value", text: "Type into Text, hex bytes or Base32." },
			{ name: "Say what it is", text: "Under Convert choose Text to Base32, Hex bytes to Base32 or Decode Base32." },
			{ name: "Convert", text: "Press Convert. Decoding shows a hex line every time, and a text line when the bytes are readable." },
		],
	},
	faqs: [
		{ question: "How long should a TOTP secret be?", answer: "RFC 4226 requires at least 128 bits and recommends 160. In Base32, 160 bits are exactly 32 characters." },
		{ question: "Is Base32 encryption?", answer: "No. It is a way of writing bytes, and anyone can undo it without a key." },
		{ question: "Why does my value end in ======?", answer: "The standard fills the last group to eight characters. One leftover byte needs six = signs, and five bytes need none." },
		{ question: "Can this page make the six-digit codes?", answer: "No, it only converts the key. An authenticator app combines the key with the current time to make a code." },
		{ question: "Is a .onion address Base32?", answer: "Yes. The 56 characters of a current onion address are Base32 in small letters and hold a public key, a checksum and a version number." },
	],
	seoDescription: "Encode text or hex to Base32 and decode it to text and hex bytes. Handles TOTP keys with spaces, missing padding and the base32hex alphabet.",
};
