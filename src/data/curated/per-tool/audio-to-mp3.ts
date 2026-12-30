import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop an MP4 on the page, press Convert to MP3 and download the sound as an MP3 file. It takes MOV, WebM and MKV videos too, and audio files such as WAV, M4A, OGG and FLAC, as many at once as you like.

## Which files work

Your browser does the decoding, so the sound inside the file decides, not the name at the end. We ran one short clip in each format through Chrome 142:

- Converted: MP4, MOV, MKV and M4A with AAC sound, WebM and OGG with Opus or Vorbis, MP4 with MP3 sound, MOV with uncompressed sound, WAV, FLAC and MP3.
- Refused: Dolby Digital (AC-3) inside MP4, Apple Lossless, AIFF, WMA, AMR and AVI.

A refused file gets a message naming the format that was found, and the rest of the list carries on. A video that was recorded without sound is reported as such.

## Choosing the bitrate

Bitrate alone sets the size of an MP3: kilobits per second, times seconds, divided by 8, gives kilobytes. An hour comes to about 86 MB at 192 kbps and 29 MB at 64 kbps. The size of the video plays no part.

- 192 kbps is the default and suits music.
- 128 kbps is a third smaller.
- 64 kbps with Channels set to Mono is enough for a lecture or a meeting.
- 320 kbps is the highest MP3 allows. It cannot bring back detail the video never had. Sound in MP4 files is already compressed, often to between 96 and 256 kbps.

## A checked example

A 10-second MP4 with a 440 Hz tone on the left and a 1,000 Hz tone on the right, 246 KB in all, became a 241 KB MP3 at 192 kbps and 44,100 Hz. Both tones measured exactly 440.00 and 1,000.00 Hz, each on its own side. The MP3 runs 0.03 seconds longer, because the format stores sound in fixed blocks and pads the last one.

## Long recordings and large videos

Files with AAC sound, which covers most MP4 and MOV videos, are handled in pieces of four minutes. A one-hour stereo recording stayed under 250 MB of memory and took just under four minutes on a busy desktop computer. From videos above 300 MB only the sound track is read, so a 2.5 GB video with 37 seconds of sound was done in under three seconds.

Other formats are decoded whole. The limit there is about 75 minutes of stereo at 44,100 Hz, or twice that in mono, and the page tells you when a file is over it.

## What an MP3 loses

Titles, artist names and cover art are not carried over. Surround sound is mixed down to two channels, with the centre channel, where film dialogue sits, going equally to both sides. Turning one MP3 into another at a higher bitrate makes a larger file with slightly worse sound.

If you plan to edit the sound afterwards, take it out as WAV or as the original AAC track with Extract Audio from Video, and make the MP3 last.`,
	features: [
		"Reads the sound of MP4, MOV, WebM and MKV videos as well as audio files",
		"Six bitrates from 64 to 320 kbps, with the size per minute shown before you start",
		"Converts a whole list and keeps going when one file fails",
		"Names the sound format when the browser cannot decode a file",
		"Reads only the sound track of large MP4, MOV and MKV videos",
		"Keeps 44.1, 48 and 32 kHz as they are from 128 kbps up, and lowers the rate of stereo at 64 and 96 kbps, where the sound is better for it",
		"A progress bar per file, a player to check each result, and one ZIP for all",
	],
	howToUse: {
		name: "How to convert MP4 to MP3",
		steps: [
			{ name: "Add your files", text: "Drop videos or audio files on the dashed box, or click it to choose them." },
			{ name: "Pick the quality", text: "Leave Quality at 192 kbps for music, or choose 64 kbps and Mono for speech." },
			{ name: "Convert", text: "Press Convert to MP3. Each file shows its own progress, and Cancel stops the job." },
			{ name: "Download", text: "Play a result to check it, then press Download, or Download all as ZIP when there are several." },
		],
	},
	faqs: [
		{ question: "Does converting MP4 to MP3 reduce the quality?", answer: "A little, because the sound is compressed a second time. At 192 kbps or more the difference is hard to hear for most material." },
		{ question: "Is my video uploaded anywhere?", answer: "No. The browser opens the file from your disk, and the MP3 is made and kept on your device until you download it." },
		{ question: "Why does my MP4 give an error about Dolby Digital?", answer: "Some camera and film files carry AC-3 sound, which Chrome does not decode. Save the video with AAC sound in a video editor first, then convert it here." },
		{ question: "Can I convert only part of a video?", answer: "Not on this page. Cut the part out with Extract Audio from Video, which has Start and End fields, and then drop that file here." },
		{ question: "Can I paste a YouTube link?", answer: "No. The page only converts files that you already have on your device." },
		{ question: "Which bitrate should I choose for a podcast?", answer: "64 kbps mono is clear for one voice, and 128 kbps stereo suits a show with music. An hour is then about 29 MB or 58 MB." },
	],
	seoDescription: "Convert MP4, MOV, WebM and MKV video or WAV, M4A, OGG and FLAC audio to MP3 in your browser. 64 to 320 kbps, several files at once, no upload.",
};
