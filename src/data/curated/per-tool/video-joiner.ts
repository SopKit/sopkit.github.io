import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Merge two to twenty video clips into one file. Add them together, sort them with the arrows, and press Join videos. The clips can have different sizes, formats and lengths.

## The first clip sets the size

The result has the size of the first clip, up to the maximum you allow. Clips of another shape are placed in the middle with black bars, so nothing is cut off. If your best clip is 1920 × 1080 and the first one is a small WhatsApp video, everything would shrink to the small size. Put a full-size clip first, or resize the odd one before.

With portrait and landscape clips in one video, somebody gets bars. Decide which direction matters more and start with a clip of that kind, or crop the others to it.

## An example with a gap in the sound

We joined a landscape clip of 6 seconds with sound and an upright one of 3 seconds without. The result had 640 × 360 pixels and ran for 9.00 seconds. The upright clip appeared between bars at second 6.00, and the last three seconds were silent. A clip without a sound track is no problem, then.

Below the player you find the start time of each clip. YouTube turns a list like that into chapters when you paste it into the description, starting with 0:00, with at least three entries of ten seconds or more.

## Hard cuts only

The next clip begins with the frame after the last one of the previous clip. There are no fades or wipes between them. For most purposes that is what films do as well. If a jump looks rough, trim half a second from the end of one clip and the start of the next, so that the movement continues.

## Before you start

- Check the order. Files from one camera usually sort well by name with Sort by name
- Bring the loudness in line if one clip was recorded much closer
- Add up the lengths. All clips are played once, so five clips of two minutes take ten minutes

Joining without encoding is possible with desktop tools, but only if all clips come from the same camera with the same settings. Mixed clips have to be encoded anyway, and that is what happens here.`,
	features: [
		"Up to 20 clips in one run",
		"Mixes MP4, WebM and MOV, landscape and portrait",
		"Black bars instead of cropping or stretching",
		"Order by hand or by file name",
		"Start time of every clip for chapters",
		"Largest width and height can be set",
	],
	howToUse: {
		name: "How to merge videos",
		steps: [
			{ name: "Select all clips", text: "Choose them in one go or drop them together." },
			{ name: "Sort them", text: "Use the arrows in the list or Sort by name. The top one plays first and sets the size." },
			{ name: "Check the size limit", text: "Leave 1920 and 1080 for landscape. For portrait clips enter 1080 and 1920." },
			{ name: "Join", text: "Press Join videos, wait for the total playing time and download joined-video." },
		],
	},
	faqs: [
		{ question: "Can I join MP4 and MOV files?", answer: "Yes, as long as your browser can play each of them. The result is one new file in a single format." },
		{ question: "Is quality lost?", answer: "A little, since the clips are encoded again. The bit rate of the best clip is used for the whole video, which keeps the loss small." },
		{ question: "Can I put music under the joined video?", answer: "Yes, take the result to Replace Video Audio. It swaps the whole sound for your music." },
		{ question: "Why is my portrait clip so small in the result?", answer: "It stands inside a landscape frame. Put a portrait clip first to turn the frame around." },
		{ question: "What if one clip does not open?", answer: "The page names the file that failed. Convert that one or remove it from the list." },
	],
	seoDescription: "Merge up to 20 video clips into one file, even with different sizes and formats. Sort them, join them and get the start time of every clip.",
};
