import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a 1080 x 6000 px page cut into overlapping captures (the result was
// identical to the page, pixel by pixel) and with five scrolled captures of a real page.
export const content: ManualToolContent = {
	whatItIs: `Join screenshots you took while scrolling into one long picture. The tool finds the part that two captures have in common and keeps it once, so a chat or an article reads through without repeated lines.

As a test, a page 6000 px tall was cut into four captures of 2000 px, each overlapping the next. Placed under each other they make 8000 px with every overlap shown twice. Stitched here they come out at 1080 × 6000 and match the original page exactly.

## Headers, footers and floating buttons

Most apps keep a bar at the top of the screen while the rest scrolls. That bar is in every capture. The tool recognises rows that stay in the same place, keeps the bar from the first picture and leaves it out of the others. A clock or battery icon that changes does not confuse it.

Round buttons that float over the text are handled as well. The overlap is taken from the later capture, where it sits near the top of the screen, so the button only appears in the last piece.

After each run a line per pair tells you how many rows were left out, or that nothing repeated was found.

## How to take captures that join well

- Scroll less than a full screen each time. About a quarter of the screen should be visible in both captures.
- Take them in one go, on one device, without rotating it.
- Wait until pictures have loaded. If something changes between two captures, that part cannot match.
- Close pop-ups and cookie notices first. A panel over half the screen hides the very part that is needed.

## When no overlap is found

The two pictures are then placed edge to edge, and the text under the result says so. Usually the scroll was too long and a few lines are missing altogether, so take that capture again. Repeating patterns, such as an empty table or a plain color, also give nothing to match.

Choose Keep every picture whole to switch the search off, for example for separate photos or receipts. Space between them (px) then adds a gap.

## Length limit

Browsers save pictures up to 16,384 px on one side, which is about eight full screens of a recent phone after the overlaps are removed. For longer conversations set a smaller number in Width of the result, or make two pictures.`,
	features: [
		"Finds overlapping rows between neighbouring captures and keeps them once",
		"Leaves out a fixed header or footer that repeats in every capture",
		"Keeps floating buttons out of the joins",
		"Reports for every pair how many rows were removed, or that no match was found",
		"Scales captures from different devices to one width",
		"Lets you drag the files into order before joining",
		"Saves PNG, JPEG or WebP, with a smaller width if you want one",
	],
	howToUse: {
		name: "How to stitch scrolling screenshots",
		steps: [
			{ name: "Take overlapping captures", text: "Scroll about three quarters of a screen between them." },
			{ name: "Add them all", text: "Drop the files on the upload area together and check the order in the list." },
			{ name: "Leave the search on", text: "Keep Scrolling screenshots on Find and remove repeated parts." },
			{ name: "Join", text: "Press Stitch screenshots and read the line about each pair under the preview." },
		],
	},
	faqs: [
		{ question: "Can it join WhatsApp or other chat screenshots?", answer: "Yes. The chat header and the typing field stay in place while you scroll, so they are kept once and the messages run on." },
		{ question: "Why is a message still shown twice?", answer: "The two captures differ there, often because a new message arrived or a picture finished loading. Take that pair again." },
		{ question: "Does it work with JPEG screenshots?", answer: "Yes, small differences from compression are ignored. PNG captures give the cleanest joins." },
		{ question: "In what order are the files joined?", answer: "In the order of the list, first at the top. Move them with the buttons next to each file name." },
		{ question: "Can I use it to edit a conversation?", answer: "It only leaves out rows that two neighbouring captures share. Presenting a chat with messages removed as complete is misleading, whichever tool is used." },
	],
	seoDescription: "Join scrolling screenshots into one long image. Finds the overlap, removes repeated headers and shows what it cut. Up to 16,384 px tall.",
};
