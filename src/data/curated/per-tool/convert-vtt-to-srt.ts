import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page turns WebVTT captions into an SRT file, the format that desktop players, televisions and most video editors open. Drop .vtt files or paste the text. The captions are numbered from 1, hours are added to every time, and the points before the milliseconds become commas.

SRT is the simpler of the two formats, so part of a VTT file has nowhere to go. The page tells you what was lost.

## Kept, changed and left out

- Kept: the text, its line breaks, and bold, italic and underline.
- Changed: entities such as &amp; and &lt; become plain characters again. A cue marked with a voice, such as <v Anna>, gets the name in front of the line: "Anna: Did you hear that?". Turn off Write speaker names before their lines if you do not want this.
- Left out: the WEBVTT header, comments that start with NOTE, STYLE and REGION blocks, cue names, colour classes, and the word-by-word times of karaoke captions.
- Lost: position settings. A caption with line:0 sits at the top of the picture in a browser. In SRT it goes to the bottom, where it may cover a sign or a name in the video. The note above the result says how many captions this affects.

## An example

The page opens with this cue, which has no hours and a position: 00:04.200 --> 00:06.000 line:0, with the text Paris, 1984. The SRT result is the number 2, the line 00:00:04,200 --> 00:00:06,000 and the text. The note reads "1 caption had position settings, which SRT cannot store."

## Captions downloaded from a streaming site or a meeting

Automatic captions often repeat themselves: each cue shows the previous line again with a few new words, so that the text rolls upwards. They convert correctly, but in a normal player every sentence appears twice. The converter keeps what is in the file and does not remove repeats, because it cannot tell a repeat from a real one, such as "No. No."

Live streams store captions in many small files, each with its own time offset in a line that starts with X-TIMESTAMP-MAP. That offset is not applied here. Join such files with the program that downloaded the stream.

## If a player shows nothing

- Give the .srt file the same name as the video and put it in the same folder. Many televisions look for exactly that.
- The file is saved as UTF-8 without a byte order mark. An old television may show accents incorrectly. Open the file in Notepad and save it with the encoding UTF-8 with BOM, or with the regional encoding the manual names.
- Line endings are the Windows kind, which is what the format started with.

If the message says that the text does not start with WEBVTT, look at the first line. A web page saved by mistake, or a file that is really SRT, are the common reasons.`,
	features: [
		"Numbers the captions and adds the hours that short VTT times leave out",
		"Writes speaker names from voice tags, with a switch to turn them off",
		"Keeps bold, italic and underline, and removes classes and karaoke times",
		"Leaves out NOTE, STYLE and REGION blocks instead of printing them as captions",
		"Says how many captions lose their position on screen",
		"Takes several .vtt files and saves them as one ZIP",
	],
	howToUse: {
		name: "How to convert VTT to SRT",
		steps: [
			{ name: "Open the captions", text: "Drop your .vtt files, or paste the text into Or paste WebVTT text." },
			{ name: "Decide about names", text: "Leave Write speaker names before their lines on if you want to see who is talking." },
			{ name: "Check what was lost", text: "Read the notes under the caption count, above all the one about positions." },
			{ name: "Download", text: "Select Download .srt and give the file the same name as your video." },
		],
	},
	faqs: [
		{ question: "Will the timing change?", answer: "No. Each start and end time keeps its value to the millisecond. Only the way it is written changes." },
		{ question: "Why are the captions no longer at the top?", answer: "SRT has no official way to store a position. Some players understand {\\an8} at the start of the text, which you can add by hand to the captions that need it." },
		{ question: "Can I get plain text without the times?", answer: "Not here, but the Subtitles to Text tool on this site does that with both formats." },
		{ question: "Does VLC need SRT?", answer: "Current versions of VLC open WebVTT files too. SRT is the safer choice for televisions, older players and many editing programs." },
		{ question: "Why does every line appear twice?", answer: "The source uses rolling captions, which repeat the previous line in each cue. This is common in automatic captions, and the repeats are in the VTT file itself." },
	],
	seoDescription: "Convert WebVTT captions to a numbered .srt file for players and editors. Keeps speaker names, and tells you which positions and styles SRT loses.",
};
