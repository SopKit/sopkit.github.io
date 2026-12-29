import type { ManualToolContent } from "../../tool-manual-content";

// Written from Base64ToImageTool.tsx and base64-image.ts. Checked in tests/unit/base64-to-image-converter.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a Base64 string and see the picture it holds. The preview appears as you paste, along with the real format, the width and height and the file size, and Download saves the original bytes under the right extension.

You do not have to tidy the text first. These all work:

- a bare string such as iVBORw0KGgo...
- a full data URI
- a whole img tag, a CSS url(...) rule, or a quoted value cut out of a JSON file
- text broken into lines of 64 or 76 characters, as email and certificates do
- the URL-safe alphabet, with - and _ in place of + and /
- SVG data URIs that hold plain or percent-encoded text and no Base64

## Reading the format from the first letters

Every image format starts with fixed bytes, and fixed bytes always give the same Base64. You can often tell the format by eye:

- iVBORw0KGgo is a PNG
- /9j/ is a JPEG
- R0lGOD is a GIF
- UklGR is a WebP, or another RIFF file
- PHN2Zy or PD94bWw is an SVG

The page does the same check on the decoded bytes. If the label says image/png and the bytes are WebP, it tells you and saves a .webp file. A wrong label usually survives in a browser, which ignores it, and then breaks in a program that trusts the extension.

## When it will not decode

The message names the reason. A character outside the Base64 alphabet is reported with its position, for example "*" at character 6, which often points to a line of log output pasted along with the string. A length that no whole string can have means the copy was cut short.

A subtler case is a string that ends early at a valid point. The picture opens and its lower part is grey or missing. For PNG, JPEG, GIF, WebP and SVG the page looks for the end marker and warns you when it is absent. We cut a 27 KB JPG after 4,000 characters to try it: the browser still reported 1600 by 900 pixels, but only the top was there.

If the text turns out to be a PDF, a ZIP or an MP3, the message says so, because Base64 can carry any file.

## Where these strings come from

API responses, HTML exported from design tools, database columns, saved emails and browser developer tools are the usual sources. Many log viewers and terminals shorten long lines without saying so, so copy from the raw response when a picture comes out incomplete.

HEIC and TIFF files are recognised and can be downloaded, though most browsers cannot display them.`,
	features: [
		"Decodes while you type, with no button to press",
		"Names the format from the bytes and warns when the label is wrong",
		"Accepts img tags, CSS rules, JSON values, wrapped lines and URL-safe Base64",
		"Reports the position of a bad character and spots strings that were cut off",
		"Saves the exact original bytes as PNG, JPG, GIF, WebP, AVIF, SVG, ICO, BMP, HEIC or TIFF",
	],
	howToUse: { name: "Turn Base64 into an image file", steps: [
		{ name: "Paste the text", text: "Clear the sample and paste into Base64 or data URI. Tags and quotes around it can stay." },
		{ name: "Look at the picture", text: "The format, pixel size and file size appear under the preview." },
		{ name: "Read any warning", text: "A yellow note means the label is wrong or the end of the file is missing." },
		{ name: "Download", text: "The button shows the extension the file will get." },
	] },
	faqs: [
		{ question: "Does the string need data:image/png;base64, in front?", answer: "No. The format is read from the decoded bytes, so the bare string is enough." },
		{ question: "Can I choose PNG or JPG for the download?", answer: "The file is saved in its own format, unchanged. To change the format, open the download in an image converter." },
		{ question: "Why is half of my picture grey?", answer: "The end of the string is missing. Copy it again from the source, since terminals and log viewers often shorten long lines." },
		{ question: "Is it safe to paste a string from an unknown source?", answer: "The picture is shown as an image, where scripts inside an SVG do not run. Be more careful with a downloaded SVG, because opening it directly in a browser does allow scripts." },
		{ question: "Can it decode a Base64 PDF?", answer: "It recognises one but does not save it. Use a Base64 to PDF tool for that." },
	],
	seoDescription: "Paste Base64, a data URI, an img tag or CSS and see the picture. The real format is read from the bytes, and cut-off strings are pointed out.",
};
