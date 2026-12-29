import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Extract Audio saves the sound of a video without making it worse. You get either a WAV file, ready for an editor, or the original AAC track copied out of the video bit for bit. You can keep the whole length or only the part between two times.

If you want a small file for a phone or a message, use the MP4 to MP3 converter instead. That one compresses; this one does not.

## WAV or original AAC

Most phone and camera videos store their sound as AAC. Original AAC track, not re-encoded lifts those packets out and puts them in an .aac file. Nothing is decoded, so nothing is lost, and the file stays small. It needs an MP4, MOV or MKV video with AAC sound.

WAV unpacks the sound to plain 16-bit samples. Every audio editor opens it, and fades are possible. It is also much larger: stereo at 44,100 Hz takes about 10 MB a minute.

From a 10-second test video we got a 1.76 MB WAV and a 203 KB AAC file. Both held the same two tones at the same level.

## Cutting out a part

Start and End are in seconds, so 1 minute 30 is 90. End at 0 means the end of the file. For the WAV, the cut falls on the exact sample. For the AAC copy it falls on the nearest packet, and a packet is 1,024 samples, or 23 milliseconds at 44,100 Hz. Asking for seconds 2 to 5 of a video gave a 2.995-second AAC file and a WAV of exactly 3 seconds.

Fade in and Fade out work on the part you kept, not on the whole video. They need the WAV format, because a fade changes the samples.

## What it cannot open

- WebM videos usually contain Opus or Vorbis. Those save as WAV, but there is no AAC track to copy.
- Dolby sound (AC-3 and E-AC-3) and AVI files are refused in Chrome, with the name of the format in the message.
- Surround sound is kept as it is: a 5.1 video gives a six-channel WAV, which some players cannot play. Run it through Stereo to Mono Converter if you need one channel.
- If a video has several sound tracks, the first one is used.

For WAV the whole sound has to fit in memory, which allows about 75 minutes of stereo. Longer videos are stopped with a message. The AAC copy has no such limit, because the sound is never unpacked.

A copied AAC file starts with roughly 20 to 45 milliseconds of near silence that the encoder put there. In an MP4 the player is told to skip it; a bare .aac file has no place for that note. It matters only if you put the sound back under the same picture, and then WAV is the better choice.`,
	features: [
		"Copies the AAC track out of MP4, MOV and MKV files without re-encoding",
		"Saves 16-bit WAV at the sample rate and channel count of the video",
		"Start and End fields to keep only one part",
		"Optional fade in and fade out on the WAV",
		"Shows which sound format the video contains",
		"Tells you when a video has no sound track",
	],
	howToUse: {
		name: "How to extract audio from a video",
		steps: [
			{ name: "Choose the video", text: "Drop an MP4, MOV, MKV or WebM under Video file." },
			{ name: "Set the part", text: "Enter Start and End in seconds, or leave both at 0 for the whole video." },
			{ name: "Choose the format", text: "Under Save as, pick WAV for editing or Original AAC track for an exact copy." },
			{ name: "Extract", text: "Press Extract audio, listen to the result and press Download." },
		],
	},
	faqs: [
		{ question: "How do I get the sound out of an MP4 without losing quality?", answer: "Choose Original AAC track, not re-encoded. The packets are copied as they are, so the sound is identical to the sound in the video." },
		{ question: "Which programs open an .aac file?", answer: "VLC and current browsers play it, and most editors import it. If a program refuses it, extract the sound as WAV." },
		{ question: "Why is the WAV larger than the video?", answer: "The video held compressed sound. WAV writes out every sample, about 10 MB per minute of stereo, no matter how small the source was." },
		{ question: "Can I save MP3 here?", answer: "No, this page only offers formats that do not add another loss. The MP4 to MP3 converter makes MP3 files." },
		{ question: "It says my video has no sound track. Why?", answer: "The file contains only pictures. Screen recordings and time-lapse clips are often saved that way, and no tool can recover sound that was never recorded." },
	],
	seoDescription: "Save the sound of an MP4, MOV, MKV or WebM video as WAV, or copy its original AAC track without re-encoding. Cut out a part and add fades.",
};
