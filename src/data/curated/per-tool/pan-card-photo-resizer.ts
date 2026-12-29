import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The right size for a PAN card photo depends on the website you apply on. Protean (the former NSDL) wants 2.5 cm wide by 3.5 cm high at 200 DPI and up to 50 KB. UTIITSL wants a square of 213 × 213 pixels under 30 KB. Pick the portal first, and this page sets photo and signature to its numbers. A file made for one portal can fail on the other.

## The two portals next to each other

Protean, normal online application:

- Photo: 197 × 276 pixels, JPEG, 50 KB or less.
- Signature: 354 × 157 pixels (4.5 × 2 cm), JPEG, 50 KB or less.

UTIITSL:

- Photo: 213 × 213 pixels at 300 DPI, color JPEG, under 30 KB.
- Signature: black and white JPEG at 600 DPI, under 60 KB.

Protean also has an older route for people who sign with a digital signature certificate. There the photo may only be 20 KB and the signature 10 KB. It has its own tab; leave it alone unless you own such a certificate.

## Which portal am I on?

Look at the address bar. Names with "proteantech", "protean-tinpan" or "nsdl" are Protean. Names with "utiitsl" or "myutiitsl" are UTIITSL. The form is called 49A (new PAN) or "Changes or Correction" on both sites, so the form name does not help.

## An example with a phone portrait

One upright test portrait of 3000 × 4000 pixels, 2.4 MB, went through both settings.

- Protean: 197 × 276 pixels, 200 DPI, 39.2 KB.
- UTIITSL: 213 × 213 pixels, 300 DPI, 16.6 KB.

The signature came to 26.5 KB for Protean, still in blue ink, and to 48.2 KB in pure black and white for UTIITSL. All four files are inside their limits, and none of them would fit the other portal's shape.

## Shape matters as much as KB

Protean's photo is taller than wide, UTIITSL's is square. If a square picture lands in a tall box, a website may stretch it, and your face on the card looks too thin or too wide. That is why the frame above changes shape when you change the portal, and why you should place your face again after switching.

## About the signature

- Sign inside the frame, not across its border, and use black ink.
- On UTIITSL the page turns every pixel either black or white. Thin pencil lines can disappear, so use a pen.
- A thumb impression in place of a signature has extra rules. Read the instructions on the form for that case.

## What the documents leave open

Protean's page states centimetres and DPI, and we worked out the pixels from them. UTIITSL gives no dimensions for the signature; 4.5 × 2 cm is our choice, because it is the shape the other portal uses. The often repeated "400 × 200 signature" is in neither document.`,
	features: [
		"Protean, Protean with DSC and UTIITSL sizes kept apart",
		"Tall 2.5 × 3.5 cm frame or 213 × 213 square, set by portal",
		"Real black and white signature for UTIITSL",
		"200, 300 or 600 DPI written into the JPEG",
		"Shows the KB limit and the result side by side",
		"Link to the portal page behind every number",
	],
	howToUse: {
		name: "How to resize a PAN photo and signature",
		steps: [
			{ name: "Choose the portal", text: "Press Protean (NSDL) or UTIITSL. The hint below the buttons says which limits apply." },
			{ name: "Add the photo", text: "Place your face in the frame, with a plain background behind it." },
			{ name: "Add the signature", text: "Open the Signature tab and choose a picture of your signature on white paper." },
			{ name: "Download both JPGs", text: "The file names contain the portal and the pixel size, so you cannot mix them up." },
		],
	},
	faqs: [
		{ question: "What is the PAN card photo size in pixels?", answer: "213 × 213 on UTIITSL. Protean gives 2.5 × 3.5 cm at 200 DPI, which is 197 × 276 pixels." },
		{ question: "Is NSDL the same as Protean?", answer: "Yes. NSDL e-Governance changed its name to Protean eGov Technologies." },
		{ question: "Why does UTIITSL refuse my signature?", answer: "It asks for black and white, not gray or blue, and for less than 60 KB. Use the UTIITSL tab, which does both." },
		{ question: "Do I need a new photo for a PAN correction?", answer: "Only if you change the photo or the form asks for one. The size rules are the same as for a new card." },
		{ question: "Can I use a selfie?", answer: "The size can be right, but a selfie from arm's length distorts the face. Ask someone to take the picture from two metres away." },
		{ question: "Is this an official PAN website?", answer: "No. Nothing is submitted from here; you download files and upload them on the portal yourself." },
	],
	seoDescription: "PAN photo and signature sizes differ by portal: Protean (NSDL) 197x276 px up to 50 KB, UTIITSL 213x213 px under 30 KB. Pick yours and download.",
};
