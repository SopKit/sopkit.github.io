import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `SSC does not ask for a photo file any more. The application form switches on your camera and takes a live picture, so the one image you have to prepare is your signature: a JPEG of 10 KB to 20 KB, about 6 cm wide and 2 cm high.

This page makes that signature file. It cuts away the empty paper, turns gray paper white, and saves the JPG inside the KB range.

## Why older advice is wrong

For years an SSC form needed a passport photo of 20 KB to 50 KB, and most guides still say so. The notice of the Junior Engineer Examination 2026 says the opposite in paragraph 10.4: you are "not required to have a pre-existing photograph". The form captures one while you fill it in.

Taking a picture of a printed photo does not get around this. Paragraph 10.5 says such forms are rejected. The only exception named is for people who apply through Aadhaar authentication.

## Getting the live photo right

You cannot fix this picture later on a computer, so prepare the room instead.

- Sit in front of a plain wall with light on your face, not behind you.
- Put the camera at eye level and look straight into it.
- Take off cap, mask and spectacles.
- Keep the whole face inside the outline the form draws.

You should look the same on the day of the exam, because the notice compares the two.

## 6 cm or 4 cm?

SSC notices do not agree with each other on the width. The Junior Engineer, Stenographer and Constable (GD) notices of 2026 give about 6.0 × 2.0 cm. An annexure in the 2026 CGL and CHSL notices gives 4.0 × 2.0 cm. Both sizes are buttons on this page. Open the notice of your own exam, search it for the word "signature", and pick the one it names.

## One signature, start to finish

Our test picture showed a blue signature on unevenly lit paper: 1800 × 1200 pixels, 232 KB, far above the limit. With the 6.0 × 2.0 cm button the result was 709 × 236 pixels at 300 DPI and 18.9 KB, with a white background and the ink still blue.

A picture that was much too small, 120 × 150 pixels, also gave a file inside the range, but the checklist warned that it had been enlarged. Take such a picture again; KB alone does not make it readable.

## What gets a signature rejected

The notice names two faults: blurred and miniature. Miniature usually means a small signature in the middle of a big white page. Trimming solves that, and it is why "Trim empty paper" is on from the start. Blur has to be solved with the camera: hold the phone flat above the page, tap the screen to focus, and wait for the picture to settle.

The second tab holds a general 20 KB to 50 KB photo setting for other forms that still want a file. SSC itself has no box for it.`,
	features: [
		"Signature JPG between 10 KB and 20 KB at 6 × 2 cm or 4 × 2 cm",
		"Cuts off blank paper, so the signature is never tiny",
		"Whitens gray or shaded paper and leaves the ink color alone",
		"Checklist with file type, KB, pixels and DPI before you download",
		"Names the SSC notice it follows and the day it was read",
		"Labels in English or Hindi",
	],
	howToUse: {
		name: "How to make the SSC signature file",
		steps: [
			{ name: "Sign on white paper", text: "Use a dark pen, sign once at your normal size, and photograph the page from straight above." },
			{ name: "Choose the picture", text: "Drop it on “Choose or drop your signature”. The finished file appears next to it." },
			{ name: "Pick the size in your notice", text: "Under “Size and limits”, press 6.0 × 2.0 cm or 4.0 × 2.0 cm." },
			{ name: "Read the checklist and download", text: "File size must show OK. Then press Download JPG and upload that file in the SSC form." },
		],
	},
	faqs: [
		{ question: "What is the SSC photo size in KB for 2026?", answer: "There is none. The form takes a live photo with your webcam or phone camera, so no photo file is uploaded." },
		{ question: "What size is the SSC signature?", answer: "A JPEG of 10 KB to 20 KB. Most 2026 notices say about 6.0 × 2.0 cm; the CGL and CHSL annexures say 4.0 × 2.0 cm." },
		{ question: "Can I hold my passport photo in front of the camera?", answer: "No. The notice says forms with a photo of an existing photo are rejected." },
		{ question: "Can I wear glasses in the live photo?", answer: "No. Take off spectacles, cap and mask for the picture, even if you wear glasses every day." },
		{ question: "Why is my signature file larger after using this page?", answer: "A clean signature can come out under 10 KB. Harmless empty data is then added to reach the minimum, and the picture itself stays the same." },
		{ question: "Is this page run by SSC?", answer: "No. It is an independent tool, and the notice on ssc.gov.in always has the last word." },
	],
	seoDescription: "SSC takes a live photo now, so you only upload a signature. Make it a 10 to 20 KB JPG at 6 x 2 cm or 4 x 2 cm, with the paper trimmed and whitened.",
};
