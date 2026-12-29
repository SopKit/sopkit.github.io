import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The RRB Group D form does not accept a photo file. It opens your webcam or front camera and takes the picture itself. What you upload is a signature: JPG, 30 KB to 49 KB, at least 140 × 60 pixels. This page makes that file.

The rule is in paragraphs 16.4 and 16.5 of CEN 09/2025, the Level 1 notification of 30 January 2026.

## 30 KB is the difficult end

Most forms complain that a file is too big. This one also refuses files that are too small, and a clean signature on white paper is small by nature. Our cleanest test signature needed only 13.6 KB at the full 413 × 236 pixels. This page filled the file with 16.4 KB of unused data, so it reached 30.0 KB and looked exactly the same. A second one, on shaded paper, came to 33.0 KB without any filling.

The upper end is strange as well: 49 KB, not 50. Files from a tool that aims for "50 KB" can miss it by a hair. The result here stays below 49,000 bytes, so it passes however the site counts.

## Handwriting rules that lead to rejection

- Joined, running handwriting only. Separate, block or capital letters are not accepted.
- Black ink on white paper.
- The full signature visible, in the middle of a box of 35 × 20 mm.
- Written by you. Nobody may sign on your behalf.

Railways compare this signature at the computer test, the physical test, document verification and the medical. If you normally sign in capitals, practise a joined signature first and then use only that one until the process is over.

## The live photo

- Wear dark clothes. The notification says non-white, for contrast with the background.
- Take off cap, mask and glasses.
- Keep the camera at eye level and your expression neutral.
- Do not point the camera at a printed photo or at another screen.

Candidates who cannot sign because of a disability may upload a fingerprint instead. The notification gives the order in which fingers are allowed.

## Free travel pass certificate

SC/ST candidates who want the free train pass upload their certificate as well. It must be a PDF of less than 400 KB. That file cannot be made on this page, but the PDF compressor on this site brings a scan under the limit.

## Other railway posts

NTPC, ALP, Technician and JE are separate notifications. Their limits can be different even in the same year, so look for "scanned documents" in the CEN you are applying under and type those numbers into the boxes if they differ.`,
	features: [
		"Signature of 30 KB to 49 KB, the odd range railways use",
		"413 × 236 pixels, exactly the 35 × 20 mm box at 300 DPI",
		"Centers the writing and cuts off spare paper",
		"Says clearly that no photo file is needed",
		"Reaches the 30 KB floor without blurring or enlarging the pen stroke",
		"Hindi labels at one press",
	],
	howToUse: {
		name: "How to make the RRB Group D signature",
		steps: [
			{ name: "Sign in joined letters", text: "Black pen, white paper, about 3 cm wide." },
			{ name: "Photograph and add it", text: "Drop the picture on the box. Trimming and whitening happen at once." },
			{ name: "Check pixels and KB", text: "Both lines should say OK. Nothing needs to be typed for Group D." },
			{ name: "Download the JPG", text: "Upload it in the signature box, then let the form take your photo." },
		],
	},
	faqs: [
		{ question: "What is the RRB Group D photo size?", answer: "There is no file size, because the form takes a live photo. Older notifications asked for a file; CEN 09/2025 does not." },
		{ question: "What is the RRB Group D signature size in KB?", answer: "Between 30 KB and 49 KB, as JPG or JPEG, at least 140 × 60 pixels." },
		{ question: "My signature is only 8 KB. How do I reach 30 KB?", answer: "Add it here. Unused data is placed inside the file until it passes the minimum, and the picture does not change." },
		{ question: "Will a signature in block letters be accepted?", answer: "No. The notification rejects block, capital and disjointed letters." },
		{ question: "Which color should I wear for the photo?", answer: "Dark colors. White clothes are ruled out because they vanish against a light wall." },
		{ question: "Can a cyber cafe sign or upload for me?", answer: "They can operate the computer, but the signature must be written by you and must match the one you give later." },
	],
	seoDescription: "RRB Group D takes a live photo, so you upload only a signature: JPG, 30 to 49 KB, at least 140x60 pixels. Make it here from a phone picture.",
};
