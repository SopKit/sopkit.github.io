import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `CUET (UG) takes a color photo of 10 KB to 200 KB and a signature of 10 KB to 50 KB, both JPG. The signature is where people trip: other NTA exams allow 100 KB, so a file left over from NEET or JEE can be too large here.

If you do not verify your identity with Aadhaar or DigiLocker, you also upload an ID proof as JPG, 10 KB to 200 KB. This page has a tab for each of the three.

## Where the numbers come from

Pages 9 and 10 of the CUET (UG) 2026 Information Bulletin, published on 3 January 2026. If you are applying for a later year, open the new bulletin and compare. The postgraduate test, CUET (PG), has its own bulletin, which we have not checked.

## Signature under 50 KB without ruining it

A signature needs few pixels but clean edges. The page therefore keeps 600 × 200 pixels, cuts away the blank paper and puts the writing on clean white.

Our test signature was 1800 × 1200 pixels and 232 KB on shaded paper. It came out at 47.8 KB, still in blue ink, and the pen line stayed sharp. With "Make the paper white" switched off, the same signature was 45.7 KB, with the gray paper around it. Both are allowed; the white one is easier to read.

## Photographing an ID card

- Lay the card on a dark, plain table, away from direct light.
- Take the picture from straight above, so the edges stay parallel.
- Turn off the flash. It leaves a white spot, often right over the number.
- Name, photo and number must be readable when you zoom in.

Choose "Card lying flat" for a card and "Upright page" for a letter-size document. The ID tab shows the entire picture by default. If a lot of table is visible, switch on "Fill the whole box" and zoom in to the card.

## Two different backgrounds

The bulletin wants a white background for the uploaded photo and only a light background for the live photo that the form takes. A white wall suits both. The face, ears included, should take 80% of the uploaded picture, without a mask.

## One last look at the form

CUET applications list many universities and subjects, and it is easy to spend all your attention there. Leave five minutes for the images page at the end. Check that the photo is the right way up, that the signature is yours and not a parent's, and that the ID proof belongs to the same person as the photo.`,
	features: [
		"Signature capped at 50 KB, the CUET limit, not 100 KB",
		"Color photo from 10 KB to 200 KB",
		"ID proof tab for applicants without Aadhaar or DigiLocker",
		"Gray paper turned white, with the ink color kept",
		"Turn button for pictures that open sideways",
		"Every result is checked against the KB range before download",
	],
	howToUse: {
		name: "How to resize images for CUET (UG)",
		steps: [
			{ name: "Start with the photo", text: "On the Photo tab, choose your picture and center your face in the dashed oval." },
			{ name: "Go to the Signature tab", text: "Add the signature picture. Leave “Make the paper white” on unless your pen is very faint." },
			{ name: "Add an ID proof if the form asks", text: "Use the ID proof tab and pick the card or page shape." },
			{ name: "Download each file", text: "The name of each download tells you which box it belongs to." },
		],
	},
	faqs: [
		{ question: "What is the CUET signature size?", answer: "10 KB to 50 KB in JPG format for CUET (UG) 2026." },
		{ question: "Can I reuse my NEET photo for CUET?", answer: "The KB range is the same, 10 to 200 KB, so a color photo works. A black and white one does not, because CUET asks for color." },
		{ question: "Is the ID proof compulsory?", answer: "Only if you verify your identity in another way than Aadhaar or DigiLocker." },
		{ question: "Does this page work for CUET PG?", answer: "It can make files of any size, but the listed limits are for the UG exam. Look up the PG bulletin and type its numbers in." },
		{ question: "My signature looks pale after resizing. What can I do?", answer: "Sign again with a darker pen, or switch off “Make the paper white” and check the result." },
	],
	seoDescription: "Resize for CUET (UG): color photo 10-200 KB, signature 10-50 KB and ID proof 10-200 KB as JPG. Shows the finished KB and pixels before you save.",
};
