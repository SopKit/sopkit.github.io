import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Before you upload a photo, signature or certificate, test it here. Choose the form, choose the file, and read line by line whether type, KB, pixels and file name match the published rule. The file is only read, never changed.

Rules are built in for SSC, UPSC, NEET (UG), JEE (Main), CUET (UG), IBPS, RRB Group D and PAN. For anything else, select "My own limits" and type the numbers from your notice.

## Five files we tried

- A finished 600 × 600 photo of 109 KB under a random name, checked against UPSC: only the name failed. As photo.jpg it met every rule.
- The raw picture of a signature, 232 KB, against the SSC limit of 20 KB: about 12 times too large.
- A PNG that somebody had renamed to .jpg: recognized as PNG.
- A certificate PDF of 33.5 KB for NEET: too small, since 50 KB is the minimum there.
- A photo of 413 × 531 pixels for IBPS: allowed, with a note that 200 × 230 is preferred.

## Why upload boxes say no

The message on a portal is often only "Invalid file". These are the causes in the order we would check them.

- The file is not what its name says. Renaming logo.png to logo.jpg changes the label, not the content. This page looks at the first bytes of the file, where the true type is written.
- The KB value is on the border. Some sites count 1,000 bytes in a KB and others 1,024. A file of 50,600 bytes is 49.4 KB on your phone and 50.6 KB for the portal. Such cases are marked "look at this".
- It is too small. Nearly every rule has a lower limit too, and people rarely think of it.
- The pixels are wrong. That matters only where a document gives pixels, as UPSC does for the signature and UTIITSL for the photo.
- The name is wrong. UPSC takes photo.jpg and signature.jpg and nothing else.

## What the marks mean

"Meets the rule" is a comparison with the document named on the right, no more. "Look at this" is a risk or a preference, for example a photo of 413 × 531 pixels where IBPS prefers 200 × 230. "Needs fixing" means the file breaks a written rule, and a button leads to the page that repairs it.

## What no program can promise

People look at your photo later. They decide whether the face is large enough, whether the wall is white and whether the signature is yours. A file can pass every line here and still be turned down for a shadow or closed eyes, so read the photo rules as well as the size rules.

Notices change between years, sometimes between two exams of the same body. The date on which we read each document is shown, together with a link to it. If your notice is newer, trust the notice.`,
	features: [
		"Rules for ten forms and six kinds of PDF certificate",
		"Finds renamed files by reading their real type",
		"Marks sizes that pass under 1,024-byte KB but fail under 1,000",
		"Checks the fixed file names UPSC requires",
		"Own limits for any other form",
		"Links to the page that fixes each problem",
	],
	howToUse: {
		name: "How to check a file before uploading",
		steps: [
			{ name: "Choose the form and file", text: "Open the list under “Which file is it?” and pick, for example, UPSC: photo." },
			{ name: "Add the finished file", text: "Use the exact file you are about to upload, with its final name." },
			{ name: "Read the marked lines", text: "Each line shows what was found and, if needed, what to change." },
			{ name: "Fix and check again", text: "Use the button, then drop the new file on the same page." },
		],
	},
	faqs: [
		{ question: "How do I check the KB of a photo on my phone?", answer: "Open the photo's details or info screen, or add it here to see KB, bytes and pixels together." },
		{ question: "Can the form still reject a file that passes here?", answer: "Yes. Face size, background, blur and likeness are judged by people or by the portal's own software." },
		{ question: "Why does it say my JPG is a PNG?", answer: "Somebody changed the ending of the name. Convert the picture properly; a new name is not enough." },
		{ question: "Does it work for PDF files?", answer: "Yes. Pick one of the PDF certificate entries to compare type, KB and, for UPSC, the name." },
		{ question: "My exam is not in the list. What now?", answer: "Choose “My own limits”, enter minimum and maximum KB, and add width and height if the notice gives them." },
	],
	seoDescription: "Test a photo, signature or PDF against SSC, UPSC, NEET, JEE, CUET, IBPS, RRB and PAN upload rules. Finds wrong KB, pixels, names and renamed files.",
};
