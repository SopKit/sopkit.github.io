import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop an .srt file here and you get a .vtt file that the HTML video element can load as captions. You can also paste the text. Several files can be converted together and saved as one ZIP.

SRT and WebVTT look almost the same, and three differences matter:

- A VTT file must begin with the line WEBVTT. Without it, browsers reject the whole file.
- Times use a point before the milliseconds, not a comma: 00:01:02.500 instead of 00:01:02,500.
- The text is treated as markup, so a plain & or < has to be written as &amp; or &lt;.

Changing every comma to a point in an editor breaks the first rule, the third rule and all the commas in the dialogue. This converter changes commas in the time lines only.

## Files that are not quite SRT

Subtitle files found in the wild are often damaged. This one was used to check the converter: Windows line endings, a byte order mark in front, a caption at 01:02:03,004 placed first, one with the times 00:00:05 --> 00:00:07,5, one with an empty line in the middle of its text, and one without hours, 01:10,000 --> 01:12,000. The result had four captions in time order, starting at 5 s, 8 s, 1 min 10 s and 1 h 2 min 3.004 s, and Chromium's own caption reader loaded all four.

Each repair is listed above the result, so you can check it:

- Missing milliseconds become zeros, and 7,5 is read as seven and a half seconds.
- Times without hours are read as minutes and seconds.
- An empty line inside a caption is removed, because in WebVTT it would end the caption and the rest would vanish.
- Captions out of order are sorted by start time.
- A caption that ends before it starts is kept, but the message gives its line number. A browser will skip it until you correct it.

## What happens to styling

Bold, italic and underline tags stay. Font tags with colours are dropped, since WebVTT leaves colour to the CSS of the page. Position codes from Aegisub such as {\\an8} are turned into WebVTT positions: {\\an8} becomes line:0, which puts the caption at the top. Other codes in curly brackets are removed.

## Letters that turn into symbols

WebVTT has to be UTF-8. Older subtitles are often saved in a regional encoding, which is why Café can appear with a strange last letter. Files in UTF-8 and UTF-16 are recognised. For anything else the page assumes Western European and shows a menu of other encodings. Pick another one and the text below changes at once, so you can see when the words look right.

## Use the file on a page

Save it next to the video and add a track element inside the video element, with kind set to subtitles, srclang set to the language and src set to the .vtt file. If the captions do not show, check that your server sends the file as text/vtt, and that it comes from the same site as the page. A file on another domain needs CORS headers, and the video element needs the crossorigin attribute.

The converter does not translate, and it does not move captions in time. If they all appear too early or too late by the same amount, shift them before you convert.`,
	features: [
		"Changes only the time lines, so commas in the dialogue stay",
		"Reads files with a byte order mark and Windows, Mac or Unix line endings",
		"Repairs missing hours, missing milliseconds and blank lines, and lists each repair",
		"Keeps bold, italic and underline and turns {\\an8} into a position at the top",
		"Lets you choose the encoding of older files and see the text change",
		"Converts several files at once and saves them as a ZIP",
	],
	howToUse: {
		name: "How to convert SRT to VTT",
		steps: [
			{ name: "Add the subtitles", text: "Drop one or more .srt files, or replace the sample in the box Or paste SRT text." },
			{ name: "Read the notes", text: "Any repair is listed between the caption count and the result. If letters look wrong, change Text encoding of this file." },
			{ name: "Save", text: "Select Download .vtt or Copy. With several files, Download files as ZIP saves all of them." },
		],
	},
	faqs: [
		{ question: "Can I just rename .srt to .vtt?", answer: "No. Browsers check for the WEBVTT line at the start and refuse the file without it, and they do not accept commas in the times." },
		{ question: "Why do my VTT captions not show in the browser?", answer: "The usual causes are a page opened straight from disk, a file on another domain without CORS headers, or a track that is not switched on. Open the browser console: it often names the reason." },
		{ question: "Are the caption numbers kept?", answer: "No. WebVTT does not need them, so they are left out. The order of the captions stays the same." },
		{ question: "What happens to font colours?", answer: "They are removed, because WebVTT has no font tag. The page tells you how many were dropped. You can set colours with the ::cue rule in your CSS." },
		{ question: "Does it work with files longer than an hour?", answer: "Yes. Hours are kept in every time line, and more than 99 hours is accepted as well." },
		{ question: "Is there a size limit?", answer: "A single file can be up to 20 MB. The subtitles of a full film are usually well under 1 MB." },
	],
	seoDescription: "Turn .srt subtitles into WebVTT for HTML video. Repairs missing milliseconds, blank lines and old encodings, and lists every change it makes.",
};
