import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Take the plain text out of an SRT or VTT file. Times, numbers and formatting go away, and what was said is left. That is handy for a transcript, a translation or a summary.

## What is removed

- The numbers and the times of each subtitle
- Tags such as <i> and <font>, and position marks such as {\\an8}
- Notes and style blocks in VTT files

Codes such as &amp; become real characters. Each subtitle is a small paragraph with an empty line behind it, and its line breaks stay.

## Making a readable text

Subtitles are cut to fit the screen, and sentences run over several of them. To join them, use the tool that removes line breaks, and then divide the text into paragraphs yourself.

Subtitles made for people who cannot hear contain sounds as well, [door slams] or (music). With find and replace and the pattern \\[[^\\]]*\\] in regex mode, you can delete all of them at once.

## Automatic captions

Captions from YouTube repeat lines, because the text rolls upwards on the screen. The tool for repeated lines helps with that. Automatic captions also have hardly any full stops, and names are often wrong. Read them through before you quote somebody.

The words of a film belong to its makers. A text for your own study is one thing, publishing it another. For your own videos, a transcript below the player helps people who cannot listen, and search engines can read it.`,
	features: [
		"SRT and WebVTT",
		"Removes times, numbers and tags",
		"Drops position marks such as {\\an8}",
		"Turns codes into characters",
		"Text file to download",
	],
	howToUse: {
		name: "How to get text from subtitles",
		steps: [
			{ name: "Open the file", text: "Or paste its content." },
			{ name: "Run it", text: "Press Run Subtitle to Text." },
			{ name: "Join the lines", text: "Use the line break tool if you want full sentences." },
			{ name: "Save", text: "Download subtitles.txt." },
		],
	},
	faqs: [
		{ question: "Where do I get subtitles for my own video?", answer: "In YouTube Studio under Subtitles, where you can download them as SRT or VTT." },
		{ question: "Can I keep the times?", answer: "No. For that, open the SRT in a text editor." },
		{ question: "Does it know who is speaking?", answer: "Only if the name stands in the subtitle." },
		{ question: "Can it read ASS files?", answer: "No. Convert them to SRT first." },
	],
	seoDescription: "Extract plain text from SRT and VTT subtitles. Removes times, numbers, tags and position marks. For transcripts, translations and summaries.",
};
