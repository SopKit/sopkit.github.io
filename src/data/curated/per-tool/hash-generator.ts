import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get the SHA-256, SHA-384, SHA-512 or SHA-1 hash of a text. The same text always gives the same row of letters and digits, and one changed character gives a completely different one. "SopKit" gives 1fb50d7e92cf20536cf887d4081c333472d6e289e37188a464d6e06a3f31d4c9.

## What a hash is for

It is a fingerprint. You can compare two texts without showing them, notice a change, or make a fixed-length key from something long. There is no way to calculate the text from the hash. Someone can only guess texts and compare, which works well for short and common ones. A hash of a phone number is therefore not a secret: all numbers can be tried in minutes.

## Which one to choose

SHA-256 is the normal choice today. SHA-512 gives a longer result and is as safe for this purpose. SHA-1 is broken for signatures, since two files with the same SHA-1 hash were published in 2017. It is here because old systems and Git still use it.

## HMAC

With a secret in HMAC secret, the result can be made only by someone who knows that secret. Webhooks of GitHub, Stripe and Shopify work this way. If your check fails, look at the raw body first: one extra line break or a different order of keys changes everything.

## Two common mistakes

Text and file differ by a line break. echo "SopKit" | sha256sum hashes SopKit and a newline and gives another value than this page. Use printf instead.

And do not store passwords as SHA-256. It is much too fast, so an attacker can try billions of words each second. Use Argon2, scrypt or bcrypt, which are slow by design.`,
	features: [
		"SHA-256, SHA-384, SHA-512 and SHA-1",
		"HMAC with your own secret",
		"Text is read as UTF-8, so Hindi and emoji work",
		"Uses the crypto functions of the browser",
		"Result in hexadecimal, small letters",
	],
	howToUse: {
		name: "How to make a hash",
		steps: [
			{ name: "Enter the text", text: "Put it into Input. Watch for a line break at the end." },
			{ name: "Choose the algorithm", text: "SHA-256 is right in most cases." },
			{ name: "Add a secret", text: "Fill in HMAC secret only if you need an HMAC." },
			{ name: "Run and compare", text: "Press Run and compare the first and last characters with the expected value." },
		],
	},
	faqs: [
		{ question: "Can a hash be decrypted?", answer: "No. It holds no copy of the text. Short texts can be found by trying." },
		{ question: "Why is there no MD5?", answer: "The browser does not offer it, because it is broken. Use SHA-256 for new work." },
		{ question: "How long is a SHA-256 hash?", answer: "256 bits, which is 64 hexadecimal characters." },
		{ question: "Can I hash a file?", answer: "This page takes text. For a file, use the file checksum tool or sha256sum on the command line." },
	],
	seoDescription: "Calculate SHA-256, SHA-512, SHA-384 or SHA-1 hashes and HMAC for a text. With the reasons why a result can differ from the command line.",
};
