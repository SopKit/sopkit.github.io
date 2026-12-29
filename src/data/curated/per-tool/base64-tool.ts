import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 4648 (alphabets, padding, test vectors), RFC 2045
// (76-character lines), RFC 7468 (64-character lines) and RFC 7515 (JWT parts).
export const content: ManualToolContent = {
	whatItIs: `Base64 writes any data, text or file, with 64 safe characters so that it survives email, JSON, HTML and web addresses. This page goes both ways: type text or drop a file to get its Base64, or open the Decode Base64 tab and paste a string to get back the text or the original file.

## Decoding something you found

Paste it as it is. The decoder accepts the standard alphabet, the URL-safe one with - and _, wrapped lines, a missing = at the end, a whole data: URL, and a PEM block with its BEGIN and END lines. Under the result it says what it had to repair.

Try the middle part of a JSON Web Token, eyJzdWIiOiIxMjM0In0. It is 19 characters long, so strict decoders complain about padding. Here it opens as {"sub":"1234"} with the note "Added the missing = padding (1)."

If the bytes are not text, the page recognises PNG, JPEG, GIF, WebP, PDF, ZIP, GZIP, WOFF2 and MP3 by their first bytes. Images are shown, and the Download button gets the right file ending. For anything else you see the first bytes in hexadecimal.

## Why one string gives different Base64 on different sites

Base64 encodes bytes, and text has to become bytes first. This tool always uses UTF-8, so Café becomes Q2Fmw6k=. A site that uses the older Latin-1 encoding gives Q2Fm6Q== instead, and JavaScript's own btoa function refuses characters such as € or 👋 altogether. If a decoded word shows a strange pair of letters where an accent should be, the two sides disagreed about this step, not about Base64.

## Which options to use

- URL-safe: for query strings, file names and tokens. It swaps + and / for - and _ and leaves out the = signs.
- Data URL: to put a small image or font inside HTML or CSS. The file's type is written in front.
- Line breaks every 76 characters suit email attachments, and every 64 suit PEM certificates. APIs and JSON usually want one long line.

## Size, and what it is not

Every three bytes become four characters, so a 3 MB photo turns into 4 MB of text. That cost is why large images are better left as files.

Base64 is not encryption. It has no key, and anyone can reverse it in a second, so a password written in Base64 is a password in plain sight.

## Errors you may see

One wrong character stops the decoding, and the message gives its position. A message about a missing or extra character means the text was cut off while copying: no Base64 value can have one character left over after the groups of four. An = in the middle usually means that two values were pasted together.`,
	features: [
		"Encodes text as UTF-8, so accents, Hindi and emoji survive the round trip",
		"Encodes and decodes files up to 50 MB, read on your device",
		"Accepts URL-safe Base64, missing padding, line breaks, data URLs and PEM blocks when decoding",
		"Recognises nine file types from their first bytes and downloads them with the right ending",
		"Writes standard, URL-safe or data URL output, with optional line breaks at 64 or 76 characters",
		"Names the exact character that makes a string invalid",
	],
	howToUse: {
		name: "How to encode or decode Base64",
		steps: [
			{ name: "Choose the direction", text: "Stay on Encode to Base64, or select Decode Base64 to read an existing string." },
			{ name: "Add your data", text: "Type or paste into the box, or drop a file on the area under it." },
			{ name: "Set the form", text: "When encoding, switch on URL-safe or Data URL if you need them, or choose a length under Line breaks." },
			{ name: "Take the result", text: "Press Copy for text or Download for a file. Edit this text and encode it again sends a decoded result back to the encoder." },
		],
	},
	faqs: [
		{ question: "What do the = signs at the end mean?", answer: "They fill the last group up to four characters. One = means the data ended with two bytes in the last group of three, and two mean it ended with one. The decoder here works without them." },
		{ question: "What is the difference between Base64 and Base64url?", answer: "Only two characters and the padding. Base64url uses - and _ where Base64 uses + and /, because those two have other meanings in web addresses, and it normally drops the = signs." },
		{ question: "Can I turn Base64 back into an image?", answer: "Yes. Paste it into Decode Base64, with or without the data:image prefix, and the picture appears with a Download button." },
		{ question: "Is my text or file uploaded?", answer: "No. The conversion runs in the page, and the text is not saved in the browser either, so it is gone when you close the tab." },
		{ question: "Why does my decoded text look like nonsense?", answer: "The original was probably a compressed or encrypted file, or text in another encoding than UTF-8. Look at the first bytes in the hexadecimal view: 1f 8b, for example, means GZIP." },
		{ question: "Can I decode a whole JWT?", answer: "Decode its first two parts one at a time, without the dots. The third part is a signature, which is raw bytes and not text." },
	],
	seoDescription: "Encode text or files to Base64 and decode it back, including URL-safe strings, missing padding, data URLs and images. Files up to 50 MB.",
};
