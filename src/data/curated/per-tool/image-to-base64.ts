import type { ManualToolContent } from "../../tool-manual-content";

// Written from ImageToBase64Tool.tsx. Sizes were measured in the browser; gzip figures with gzip level 9.
export const content: ManualToolContent = {
	whatItIs: `Drop in a picture and copy it as text, in whichever of four forms your code needs: a full data URI, the Base64 on its own, an HTML img tag or a CSS background rule. The file is encoded byte for byte, so nothing is resized or recompressed and the text decodes back to exactly the same file.

The page opens with a small tick icon already encoded. It is a 161-byte SVG that becomes 216 characters of Base64, which is a sensible thing to put inside a stylesheet.

## What it costs in size

Base64 writes every 3 bytes as 4 characters, so the text is a third longer than the file. A 27,937-byte JPG gave 37,252 characters here, or 33% more. That is the figure on disk. Most web servers also compress HTML and CSS with gzip, which wins nearly all of it back: a 264 KB portrait grew to 352 KB as Base64 and came down to 266 KB after gzip.

The larger cost is elsewhere. An inline picture is part of the page or stylesheet around it, so the browser cannot keep it separately, cannot delay it until it is scrolled into view, and downloads it again each time that file changes.

## When it is worth doing

- Icons and patterns of a few kilobytes in CSS.
- An HTML file that has to work alone, with no folder of images beside it.
- An API or JSON field that takes a picture as a string. These usually want Base64 only, without the data: part.
- A test fixture or a snippet in documentation.

Avoid it for photographs. Avoid it for email too, since Gmail and several other mail programs do not show data URI images; attach the picture or link to it.

## Details that trip people up

The type in front of the comma has to match the file. If a WebP file was renamed to .png, most encoders write image/png because they trust the name. This one looks at the first bytes and writes what the file really is.

An SVG does not need Base64 at all. Its text can sit in a data URI after percent-encoding, and that version is often shorter and can still be read. Base64 is the safer choice when quotes and hash signs get in the way.

Base64 hides nothing. Anyone can turn the text back into the picture, so it is not a form of protection.

Only the first 1,200 characters of each form appear on screen, because a few million would freeze the tab. Copy and Save .txt always take the whole text.`,
	features: [
		"Data URI, plain Base64, HTML img tag and CSS background from one file",
		"Reads the type from the file's bytes, so a wrong extension does no harm",
		"Shows the file size and the Base64 size side by side",
		"PNG, JPG, GIF, WebP, AVIF, SVG, ICO and BMP",
		"Copies the full text even when only the start is displayed",
		"Saves each form as a .txt file",
	],
	howToUse: { name: "Encode a picture as Base64", steps: [
		{ name: "Add a picture", text: "Drop it on the box, browse for it, or paste it from the clipboard." },
		{ name: "Check the size", text: "Compare File with As Base64 under Picture before you put it inline." },
		{ name: "Choose a form", text: "Use Base64 only for an API, Data URI for a src attribute, or the ready-made HTML or CSS line." },
		{ name: "Copy or save", text: "Press Copy, or Save .txt for a very long text." },
	] },
	faqs: [
		{ question: "Why is the Base64 text bigger than my image?", answer: "Four characters carry three bytes, so it is always about 33% longer. The page shows both numbers." },
		{ question: "Do I need the data:image/png;base64, part?", answer: "In HTML and CSS, yes. Most APIs and JSON fields want only what comes after the comma, which is the Base64 only box." },
		{ question: "Is there a size limit?", answer: "The page sets none. Browsers get slow with text of tens of megabytes, and an inline image that large is a poor idea anyway." },
		{ question: "Does encoding reduce the quality?", answer: "No. The bytes are only written differently. Decoding gives back an identical file." },
		{ question: "How do I turn the text back into a picture?", answer: "Paste it into the Base64 to image converter, which shows it and saves it in its real format." },
	],
	seoDescription: "Encode a PNG, JPG, SVG or WebP as Base64 and copy it as a data URI, plain text, an img tag or CSS. See how much bigger the text is than the file.",
};
