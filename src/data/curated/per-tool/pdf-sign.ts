import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Draw your signature with a finger, a pen or the mouse, place it on the page and save the PDF. That covers the everyday cases: a rental form, a school letter, a delivery note, an internal approval.

## Three ways to make a signature

- Draw: write on the white pad. Undo takes back the last stroke. On a phone, turn it sideways for more room.
- Type: write your name and choose a handwriting style. Quick, and readable for the other side.
- Picture: take a photo of your signature on plain paper. The switch for clearing the paper background removes the white, so only the ink lands on the document. We tried it with a photo that had a gray shadow across it, and the shadow went too.

Choose black or blue ink for a drawn or typed signature. Some offices like blue because it shows that a page is not a copy.

## Putting it in the right place

The signature appears on a picture of the page. Drag it to the line, and pull its corner to change the size. In Pages to sign you can type a range such as 4-6, and the same signature goes to the same spot on each of those pages, which saves time with initials. If the document needs a second signature somewhere else, press the button for another place after signing and go on with the same file.

Pages that were scanned sideways are handled as you see them: the signature is upright on the screen and in the saved file. We checked this with pages turned by 90, 180 and 270 degrees.

## This is a picture, not a certificate

What you get is an image of a signature inside the PDF. It is not a digital signature with a certificate, the kind that shows a green tick in Acrobat and proves who signed and that nothing changed since. In many countries a simple signature like this is enough for ordinary agreements, but rules differ, and for some papers the law asks for more. If you are not sure, ask the person who wants the document what they accept.

Anyone who has the file could copy the picture out of it. Send signed papers only to people who need them.`,
	features: [
		"Draw, type or photograph your signature",
		"Clears the paper background from a photo, shadows included",
		"Drag to place, pull to resize, on any page",
		"Same spot on several pages in one go, handy for initials",
		"Black or blue ink",
		"Sits upright on pages that were scanned sideways",
	],
	howToUse: {
		name: "How to sign a PDF online",
		steps: [
			{ name: "Open the document", text: "Drop the PDF on the page." },
			{ name: "Make the signature", text: "Use the Draw, Type or Picture tab." },
			{ name: "Place it", text: "Go to the right page, drag the signature to the line and set its size." },
			{ name: "Sign and download", text: "Press Sign PDF, look at the preview, and save the file." },
		],
	},
	faqs: [
		{ question: "Is this legally binding?", answer: "That depends on the country and the kind of document. A drawn signature is accepted for many ordinary agreements. Wills, land deals and court papers often need more. Ask before you rely on it." },
		{ question: "Is my signature stored?", answer: "No. It exists only in this browser tab and in the PDF you download. After you close the tab you have to draw it again." },
		{ question: "What is the difference from a digital signature?", answer: "A digital signature uses a certificate and shows later changes to the file. This one is a picture of handwriting and shows neither." },
		{ question: "Can I sign on my phone?", answer: "Yes. Write on the pad with your finger, then tap the page to place the signature." },
		{ question: "How do I add initials to every page?", answer: "Draw the initials, place them once, and type the pages in Pages to sign, for example 1-12." },
		{ question: "Can I sign a document that is already digitally signed?", answer: "You can add your picture, but the older digital signature will no longer be valid, because the file has changed." },
	],
	seoDescription: "Sign a PDF in your browser: draw, type or photograph your signature, drag it to the line and save. Works on phones. A picture, not a certificate.",
};
