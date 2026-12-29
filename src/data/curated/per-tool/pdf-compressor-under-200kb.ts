import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop a PDF here and it is brought under 200 KB, or under 100, 300 or 500 KB if you press another button. Afterwards you see the new size and what was done to get there, because some ways of shrinking a PDF cost more than others.

Most files that are too large are scans. A scanned page is a photograph, and the photograph is what takes the space.

## Three steps, gentlest first

- Repack. The file is written again without waste. Nothing visible changes. This helps with files from office programs and rarely with scans.
- Compress the pictures inside. Photos and scanned pages lose resolution and quality, while typed text stays text that you can select.
- Turn pages into pictures. The last resort. The page looks the same, but the words can no longer be copied or searched.

The page stops as soon as a step reaches the limit. You can forbid the third one with the switch "Turn pages into pictures if needed".

## Measured results

- One scanned page, 1.76 MB: 193 KB with the 200 KB button and 95.9 KB with the 100 KB button. Both stayed easy to read.
- Six typed pages plus one scan, 1.77 MB: 195 KB. The scan became softer; the typed pages could still be searched.
- Four scanned pages, 6.23 MB: 181 KB, but only as pictures at 75 DPI, where small print is just readable.
- The same four pages with a limit of 100 KB: refused. The smallest version was 181 KB, about 45 KB a page.

## When 200 KB is too little

A scanned page full of small print stopped shrinking at about 45 KB in the last test. Ten such pages will not fit in 200 KB, whatever a website promises. If the limit cannot be met, you get the smallest size reached instead of a file full of gray blocks. What helps then:

- Upload only the pages the form asks for.
- Scan again in black and white or gray at 150 DPI.
- Crop dark edges of the scanner lid, which compress badly.

## There is often a minimum too

NTA exams and UPSC accept certificate PDFs from 50 KB to 300 KB. Shrinking a one-page letter to 20 KB makes it fail at the other end. Fill in the Minimum box and the file is topped up with an unused block, which readers ignore.

## Do not compress signed PDFs

Certificates from DigiLocker and e-signed forms carry a digital signature over the exact bytes of the file. Any change, even a harmless one, breaks it, and the green tick is gone. The page warns you when it finds such a signature. Try the original first; many are small enough.

Files that need a password to open cannot be processed until you remove the password.`,
	features: [
		"Limits of 100, 200, 300 and 500 KB, or any number you type",
		"Tries lossless repacking before it touches a picture",
		"Keeps typed text selectable where possible",
		"Says plainly when pages had to become pictures",
		"Optional minimum size for portals that have one",
		"Warns when a digital signature would be broken",
	],
	howToUse: {
		name: "How to compress a PDF to 200 KB",
		steps: [
			{ name: "Choose the PDF", text: "Work starts at once with the 200 KB limit." },
			{ name: "Change the limit if needed", text: "Press 100, 300 or 500 KB, or type a number, and press Compress." },
			{ name: "Read what was done", text: "The colored box under the size says whether text and pictures were touched." },
			{ name: "Open the result before sending it", text: "Zoom to 100% and read the smallest line on the page." },
		],
	},
	faqs: [
		{ question: "How can I compress a PDF to 100 KB?", answer: "Press 100 KB. One or two scanned pages usually fit; with more pages the text gets too soft to read." },
		{ question: "Why is my PDF still above 200 KB?", answer: "It has too many scanned pages, or the switch for turning pages into pictures is off. The message shows how small it got." },
		{ question: "Can I still copy text afterwards?", answer: "Yes, unless the result says that every page is now a picture. A scan had no selectable text to begin with." },
		{ question: "Why did a small PDF not get smaller?", answer: "If it is already under the limit, it is left untouched. Rewriting it would gain nothing." },
		{ question: "Does it work with password-protected files?", answer: "No. Save a copy without the password first, then compress that copy." },
		{ question: "Is the PDF sent to a server?", answer: "No. The work happens in your browser, so it also runs without internet once the page has loaded." },
	],
	seoDescription: "Compress a PDF under 200 KB, or 100, 300 and 500 KB. Text stays selectable when possible, and you are told when a page had to become a picture.",
};
