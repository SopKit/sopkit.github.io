// Example values computed on the page and with Node's crypto module. HMAC: RFC 4231, test case 2.
// Password storage: OWASP Password Storage Cheat Sheet. SHA-1: https://shattered.io/
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a text or choose a file and get its SHA-256, SHA-512, SHA-384, SHA-1, MD5, SHA3-256 and SHA3-512 hash at once. The same input always gives the same row of digits and letters, and one changed character gives a completely different one.

For "SopKit" the SHA-256 begins with 1fb50d7e 92cf2053. For "sopkit" it does not have one group in common with that.

## What a hash is for

It is a fingerprint. You can compare two texts without showing them, notice a change, or make a key of fixed length from something long. There is no way to calculate the text from the hash. Someone can only guess texts and compare, which works well for short and common ones. A hash of a phone number is therefore not a secret: all numbers can be tried in minutes.

## Which line to use

SHA-256 is the normal choice today. SHA-512 gives a longer result and is as safe for this purpose. SHA-3 is built in a different way and is in use where a specification names it; note that Ethereum's Keccak-256 uses other padding and gives other values than SHA3-256.

SHA-1 and MD5 are broken for signatures, because different files with the same value can be made. They are here since old systems, Git and many databases still use them.

## HMAC

With something in HMAC key, all lines become HMACs, which only someone who knows the key can produce. The webhooks of GitHub, Stripe and Shopify are signed this way with SHA-256. If your check fails, look at the raw body first: one extra line break or a different order of the JSON fields changes everything. Then look at the spelling, as Shopify sends Base64 and not hex.

You can test your own code with a published example. Key Jefe and text "what do ya want for nothing?" must give an HMAC-SHA256 that begins with 5bdcc146 bf60754e.

## When the result differs from the command line

Nearly always it is a line break. echo "SopKit" | sha256sum hashes SopKit and a newline. Use printf in place of echo. The line under the text field counts the bytes and tells you when a line break stands at the end; "SopKit" must show 6 bytes.

The second cause is the encoding. This page reads text as UTF-8, where é has two bytes. An old Windows program that saves it as one byte gets another hash.

## Not for passwords

Do not store passwords as SHA-256, even with a salt. It is made to be fast, so an attacker can try billions of words each second. Argon2, scrypt and bcrypt are slow by design and belong in that place.

## Files

The File tab hashes files up to 64 MB and shows all seven values. For larger ones, or to test a download against a SHA256SUMS list, use the file checksum page.`,
	features: [
		"Seven hashes at once: SHA-256, SHA-512, SHA-384, SHA-1, MD5, SHA3-256, SHA3-512",
		"Changes while you type, no button to press",
		"HMAC with your own key for all seven",
		"Compare field that tells you which line equals a pasted hash",
		"Byte count and a note about a line break at the end",
		"Text as UTF-8, or files up to 64 MB",
	],
	howToUse: {
		name: "How to make and compare a hash",
		steps: [
			{ name: "Enter the text", text: "Type or paste it on the Text tab, or open the File tab and choose a file." },
			{ name: "Check the byte count", text: "It stands below the field. One byte too many is usually a line break." },
			{ name: "Add a key for an HMAC", text: "Fill in HMAC key only if the other side uses one too. Otherwise leave it empty." },
			{ name: "Compare or copy", text: "Paste the expected value into Compare with to see if a line is the same, or press Copy next to the hash you need." },
		],
	},
	faqs: [
		{ question: "Can a hash be decrypted?", answer: "No. It holds no copy of the text. Short texts can be found by trying." },
		{ question: "How long is a SHA-256 hash?", answer: "256 bits, which is 64 hexadecimal characters. SHA-512 has 128, SHA-1 has 40 and MD5 has 32." },
		{ question: "I have a hash and do not know the type. What now?", answer: "Paste it into Compare with and enter the text it should come from. If one of the seven fits, the page names it. The length alone cannot tell SHA-256 from SHA3-256." },
		{ question: "Is MD5 still acceptable?", answer: "For finding damaged copies or duplicate files, yes. For anything an attacker could tamper with, no." },
		{ question: "What is the hash of an empty text?", answer: "It exists: SHA-256 of nothing begins with e3b0c442 and ends with 7852b855. If you see it in a log, the program hashed an empty value by mistake." },
		{ question: "Is my text or key sent anywhere?", answer: "No. Everything is calculated in the tab, and neither the text nor the key is stored." },
	],
	seoDescription: "SHA-256, SHA-512, SHA-1, MD5 and SHA-3 hashes of a text or file at once, with optional HMAC key and a field to compare with an expected value.",
};
