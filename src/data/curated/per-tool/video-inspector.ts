import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `See the technical details of a video: container, codec, resolution, frame rate, length, sound format, bit rate and rotation. Add the file and press Show details. It is a light MediaInfo for the browser.

## Reading the result

For an MP4 test file the page listed:

- Container: MP4
- Length: 6.00 s
- Picture: 640 × 360 px (16:9)
- Video codec: H.264 (AVC)
- Frame rate: 30 per second
- Sound: AAC, 48,000 Hz, mono
- Bit rate, picture and sound together: 190 kbps

The container is the box, the codec is what is packed inside. That difference explains most playback problems. "It is an MP4, why does it not play?" usually means that the box is MP4 but the content is HEVC or AV1, which an older device cannot decode.

## What to look for

Uploading: YouTube, Instagram and WhatsApp are happiest with H.264 and AAC in an MP4.

Editing: frame rates that differ between clips cause stutter in the timeline. 29.97 and 30 are not the same. A value like 27.43 is a variable frame rate, typical for screen recordings and phones; some editors lose the sync of the sound with it.

Slow motion: 120 or 240 per second is footage made for it, 30 is not.

Direction: the line Turned by the player appears when a phone stored the picture lying down with a note to rotate it. Another test file showed 360 × 640 pixels, turned by 270 degrees, and stored as 640 × 360. Programs that ignore the note show such a video sideways.

## Judging the bit rate

Compare it with the size of the picture. For 1080p at 30 frames per second, 8 Mbps is what YouTube asks for in uploads. Around 3 Mbps is common for downloads and looks fine in calm scenes. Under 1 Mbps, blocks appear in every fast movement.

## Limits

The details of codec and frame rate come from MP4, MOV, MKV and WebM files. A file that the browser cannot play at all ends with a message, so for AVI or MPEG-2 the desktop program MediaInfo is the better tool. Date, camera model and GPS position are not shown here.`,
	features: [
		"Reads the codecs from the file, not from its name",
		"Average frame rate, with three decimals where needed",
		"Shape such as 16:9 or 9:16 next to the pixel size",
		"Shows a rotation note from phones",
		"Sound format, sample rate and channels, or none",
		"First frame as a full-size PNG",
	],
	howToUse: {
		name: "How to check video metadata",
		steps: [
			{ name: "Add the file", text: "Large ones are fine, because only the parts with the details are read." },
			{ name: "Show the list", text: "Press Show details." },
			{ name: "Copy what you need", text: "Mark the lines you want to send to a client or a support team." },
		],
	},
	faqs: [
		{ question: "How do I know whether a video is H.264 or H.265?", answer: "Look at the line Video codec. H.264 is also called AVC, H.265 is also called HEVC." },
		{ question: "Can I see when and where a video was filmed?", answer: "No. Your phone's gallery shows the date and place if they were saved." },
		{ question: "Why is the bit rate higher than in another program?", answer: "This is the whole file divided by its length, with sound and overhead. Others show the picture alone." },
		{ question: "Can I change the metadata here?", answer: "No, the page only reads. Converting or resizing creates a new file with new values." },
		{ question: "What does \"not listed in the file\" mean?", answer: "Some WebM recordings do not state their frame rate. The video is fine; a player simply shows each picture at its time." },
	],
	seoDescription: "Check the codec, resolution, frame rate, bit rate, sound format and rotation of a video file. Works in the browser, without installing MediaInfo.",
};
