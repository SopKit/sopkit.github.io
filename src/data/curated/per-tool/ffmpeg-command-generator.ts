import type { ManualToolContent } from "../../tool-manual-content";

// Written from buildFfmpeg() in lib/dev/ffmpeg-command.ts. All figures come from commands run with FFmpeg 8.0.1
// on an 8-second 640x360 test clip of 875,749 bytes.
// Sources: trac.ffmpeg.org wiki pages Encode/H.264, Encode/H.265, Encode/VP9, Encode/AV1, Seeking, Concatenate
export const content: ManualToolContent = {
	whatItIs: `Choose a job, such as compress, trim or make a GIF, and copy a finished FFmpeg command with your file names in it. Below the command, every part is explained in plain words.

The page does not process video. You run the command yourself in a terminal, so FFmpeg has to be installed on your computer. That also means there is no size limit and no upload.

## The jobs it covers

Compress, convert, trim, extract the audio, make a GIF, resize, remove the sound, save one frame as a picture, and join clips. File names with spaces are put in quotes, and the output always gets a new name so that your original is not overwritten.

## Quality is one number

For compressing, FFmpeg uses CRF, a constant quality value. Lower means better and larger. The scales differ between encoders:

- H.264: 0 to 51, default 23. Values from 17 to 28 are sensible, and 6 steps up roughly halve the file.
- H.265: default 28, which looks about like 23 in H.264.
- VP9: 0 to 63, with 31 recommended for 1080p.
- AV1 (SVT-AV1): 0 to 63, default 35.

When you switch encoder, the slider moves to a fitting start value. As an example, an 8-second test clip of 876 KB came out at 454 KB with H.264 at CRF 30.

## Trim: fast or exact

Copying is instant because nothing is encoded again, but a copied clip can only begin at a keyframe. It may start a few seconds early. Exact cut re-encodes the clip and begins on the frame you asked for. Use the fast way for long recordings and the exact way for short clips.

## Joining clips

FFmpeg joins files from a list. The page shows the content of list.txt and the command that reads it. This works without re-encoding only when all clips have the same codec, size and frame rate, as clips from one camera do. If they differ, convert each one to the same settings first.

## Codec choice in one line each

H.264 plays everywhere. H.265 is smaller and suits newer phones and televisions. VP9 is made for the web; choose Opus for the sound and the result is a WebM file. AV1 gives the smallest files and takes the most time to encode.

If the terminal answers "command not found", FFmpeg is not installed or not in your path. "Unknown encoder" means that your build lacks that codec, which happens with small builds that leave out H.265 or AV1.`,
	features: [
		"Nine jobs, from compressing to joining clips",
		"Right options for each encoder, including the special ones for VP9 and AV1",
		"GIFs with their own colour palette in a single command",
		"Fast copy or exact cut when trimming",
		"File names with spaces quoted for you",
		"Explanation of every flag in the command",
	],
	howToUse: {
		name: "How to generate an FFmpeg command",
		steps: [
			{ name: "Choose the job", text: "Pick it under Task and write the name of your file in Input file." },
			{ name: "Set the options", text: "Only the options that matter for the job are shown, such as Start time for a trim or the quality slider for compression." },
			{ name: "Copy the command", text: "Press Copy command. For joining, first save the shown list as list.txt beside your clips." },
			{ name: "Run it", text: "Open a terminal in the folder with your file, paste the command and press Enter." },
		],
	},
	faqs: [
		{ question: "How do I compress a video with FFmpeg without visible loss?", answer: "Use H.264 with a CRF between 18 and 23 and the preset slow. The preset changes how long encoding takes and how small the file gets, not how it looks." },
		{ question: "Why does my trimmed clip start too early?", answer: "It was copied, and copies start at the keyframe before your time. Turn on Exact cut." },
		{ question: "Will these commands work on Windows?", answer: "Yes, in Command Prompt and PowerShell as well as in macOS and Linux terminals. File names are in double quotes, which all of them accept." },
		{ question: "Why is my GIF so large?", answer: "GIF is an old format that stores video badly. Lower the frame rate and the width first. For a website, a short MP4 or WebM is far smaller." },
		{ question: "Does resizing keep the shape of the picture?", answer: "Yes. You set the width, and the height follows in proportion, rounded to an even number because most encoders need one." },
	],
	seoDescription: "Get a ready FFmpeg command to compress, trim, convert, join or resize video, extract audio or make a GIF. Every flag explained, tested with FFmpeg 8.",
};
