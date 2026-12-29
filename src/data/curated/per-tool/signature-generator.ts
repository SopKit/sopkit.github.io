import type { ManualToolContent } from "../../tool-manual-content";

// Written by hand from the behaviour of SignatureGenerator.tsx.
export const content: ManualToolContent = {
	whatItIs: `Sign on the pad with a mouse, stylus or finger and you get an image of your signature, already cropped, as a transparent PNG, a white JPG or an SVG. If you would rather not draw, type your name and choose from the handwriting fonts on your device. The signature stays in the page's memory and is gone when you close the tab, so download it before you leave.

## Getting a signature that looks like yours

Signing with a mouse is awkward for almost everyone. A phone gives a better result, because a fingertip or stylus moves the way a pen does. Turn the phone sideways before you start for a wider pad. The page does not scroll while your finger is on the pad.

Line width follows your hand. With a pressure-sensitive stylus, pressing harder makes a thicker line. With a mouse or finger there is no pressure to read, so speed is used instead: slow strokes come out thicker and quick ones thinner. Turn off "Vary width with speed or pen pressure" for an even ballpoint line.

Undo removes one stroke at a time and can also bring back a signature you cleared by mistake. Ink colour and thickness apply to the whole signature, so you can change them after signing without starting again.

## PNG, JPG or SVG

- PNG has a transparent background. Use it to place a signature over a line in Word, Google Docs or a PDF.
- JPG has a plain white background. Upload forms often accept nothing else.
- SVG stores the drawn strokes as outlines, so it stays sharp at any size, on a letterhead or a banner. It is offered for drawn signatures only, because a browser does not give a page the outlines of a typed font.

Copy image puts a PNG on the clipboard for pasting into a document. Browsers do not accept JPG there, so copying from the JPG tab gives a PNG with a white background.

## Meeting a size limit on an application form

Many online application forms in India fix the pixel size of the signature and set a limit in KB. Enter the figures from your own notice, since they differ between forms and change between years. When you set both width and height, the signature is centred in that box and never stretched.

A maximum size is met by lowering JPG quality, from 95% down to 25% at most, or by reducing the number of opacity steps along the edges of a PNG. The pixel size never changes without your say. If the file still does not fit, the page tells you to lower the width.

Forms disagree on whether a KB is 1,000 or 1,024 bytes. The maximum is read as 1,000 and the minimum as 1,024, so the file passes either way.

Worked example: a looped signature with an underline and a dot, 600 pixels wide, came out at 600 × 195 pixels. The PNG was 10.1 KB, the JPG 19.9 KB and the SVG 18.6 KB. Set to 350 × 150 pixels with a 10 KB minimum and a 20 KB maximum, the JPG was 10,240 bytes, exactly the minimum: the picture alone was slightly smaller, so filler that image viewers ignore was added.

If you already have a photo or scan of your signature on paper, this is the wrong page. The Signature Extractor lifts ink off the paper, and the Signature Resizer Under 20KB cleans and shrinks an existing image. To put the finished PNG on a document, open Sign PDF and upload it there.

## A picture is not a digital signature

These three things are often confused.

- A picture of a signature is what this page makes. By itself it does not show who placed it, or whether the document changed afterwards.
- An electronic signature is defined by intent. United States law (15 U.S.C. 7006) describes it as an electronic sound, symbol or process attached to a record and adopted by a person with the intent to sign it. A picture can play that part, but the intent and the evidence around it are what count.
- A digital signature is cryptographic. Section 3 of India's Information Technology Act, 2000 describes it as using an asymmetric crypto system and a hash function, so that anyone with the signer's public key can verify the record. The certificate behind it comes from a licensed Certifying Authority, and the signature changes with the content of the document.

If a portal asks for a DSC, a digital signature certificate or an Aadhaar eSign, an image from this page will not do. For a contract that matters, ask the other side which kind they accept. This is general information, not legal advice.

## Limits of typed signatures

SopKit does not send any fonts to your browser. The styles come from the handwriting fonts your device already has, so a Windows laptop and an iPhone show different lists, and some computers have none. When a device has only a few, slanted, narrow and bold versions are added. The fonts cover Latin letters; for a name in Devanagari, Tamil or another script, draw it.`,
	features: [
		"Pad for mouse, finger or stylus, with line width that follows pen pressure or drawing speed",
		"Undo, redo and clear, plus ink colour and thickness that can be changed after signing",
		"Typed names in the handwriting fonts on your device, with slant, width, boldness and underline controls",
		"Automatic crop to the ink, with a margin you set in pixels",
		"Transparent PNG, white JPG, and SVG outlines for drawn signatures",
		"Exact width and height without stretching, with maximum KB for PNG and JPG and minimum KB for JPG",
		"Copy to the clipboard as an image, or as SVG code",
	],
	howToUse: {
		name: "How to make a signature image",
		steps: [
			{ name: "Draw or type", text: "Stay on Draw and sign on the pad, or open Type a name, enter your name and pick a style." },
			{ name: "Adjust the ink", text: "Choose Black, Blue, Blue-black or a custom colour. For a drawn signature, move Thickness until the line looks right." },
			{ name: "Set size and limits", text: "Enter Width (px). For an upload form, also fill in Height (px) and Maximum file size (KB) from the form's instructions." },
			{ name: "Pick the format", text: "Under Finished file, choose PNG for documents, JPG for upload forms or SVG for print, and check the pixel size and KB shown." },
			{ name: "Save it", text: "Press Download, or Copy image to paste the signature straight into a document." },
		],
	},
	faqs: [
		{ question: "Is a signature made here legally valid?", answer: "The file is only a picture. Whether a document signed with it is accepted depends on the law that applies, your intent to sign and what the other party agrees to. It is not a certificate-based digital signature." },
		{ question: "How do I make a signature with a transparent background?", answer: "Sign on the pad and keep the PNG tab selected. The checked pattern in the preview marks the transparent area and is not part of the file." },
		{ question: "Can I get my signature under 20 KB?", answer: "Yes. Choose JPG, enter the width and height your form asks for and type 20 in Maximum file size (KB). The finished size is shown before you download." },
		{ question: "Is my signature uploaded or saved?", answer: "No. It is drawn and converted in your browser and is not stored after you close or reload the page." },
		{ question: "Why do I see different handwriting styles on my phone and my computer?", answer: "Typed styles use the handwriting fonts installed on each device, and those differ between Windows, macOS, iOS, Android and Linux." },
		{ question: "Can I use this to sign a PDF?", answer: "Download the PNG here, then open Sign PDF, upload it as the drawn signature and place it on the page." },
		{ question: "Why is SVG missing when I type my name?", answer: "Browsers do not let a page read a font's outlines, so a typed name can only be saved as PNG or JPG. Draw the signature if you need SVG." },
	],
	seoDescription: "Draw a signature or type your name, then download a cropped transparent PNG, white JPG or SVG. Set exact pixels and a KB limit for application forms.",
};
