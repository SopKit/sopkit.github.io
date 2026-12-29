import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a one-page biodata for a marriage proposal or a job application: fill in the fields, add a photo, and print it on A4 or save it as a PDF. Fields that you leave empty do not appear, so nobody sees a line with a blank or N/A behind it.

## Two pages behind two tabs

For marriage has personal details, horoscope, education and work, family, and contact. A line such as a prayer can stand at the top; clear the box if you want none. The horoscope block has its own switch, because families differ on whether it belongs there.

For a job has the father's name, nationality, languages and marital status that many Indian forms still ask for, then objective, education, experience, skills, and a declaration with place, date and a line for the signature. Details that fit both, such as your name and phone number, move with you when you change the tab.

The page opens with an invented person, Rohan Kulkarni, whose marriage biodata has 25 lines and fits one sheet with room to spare. Look at it once, then press Clear the form and start your own.

## Things you want to add

Other details takes anything the form does not ask, one on each line. Hobbies: trekking, reading becomes a row like the others, with the word before the colon as its label. This is the place for partner expectations, visa status or a second phone number.

## The photo

It sits beside the first block at about the size of a passport picture and is cropped to an upright shape from the middle. Choose one where the face is not close to an edge. Large pictures from a phone are scaled down first, which keeps the PDF small enough for WhatsApp.

## What to share, and with whom

A biodata travels further than you expect, from an aunt to a group to strangers. Many families leave out the full address, the exact income and the birth time in the first version, and give them when both sides are interested. The empty-field rule makes this easy: keep one full draft and one short one.

## Keeping your work

Nothing is stored by the site. Save a draft puts everything, the photo too, in a small file on your device, and Open a draft brings it back on any computer. Delete the file from a shared computer when you are done, since it holds all your details in plain text.

## If it runs over one page

Long text for experience or a long list of relatives can push the last lines to a second sheet. Shorten those lines first. The preview at the side shows the same layout in a narrow column, so judge the length in the print window.`,
	features: [
		"Marriage and job versions that share your details",
		"Empty fields and empty sections disappear",
		"Free lines for anything the form does not ask",
		"Photo cropped to a portrait and scaled down for a small PDF",
		"Three colours with a border, or plain black without one",
		"Drafts saved to and opened from a file on your device",
	],
	howToUse: {
		name: "How to make a biodata for marriage or a job",
		steps: [
			{ name: "Choose the tab", text: "For marriage or For a job. Then press Clear the form to remove the sample person." },
			{ name: "Set Colour and Line at the top", text: "Add a photo in the same panel if you want one." },
			{ name: "Fill in only what you want to share", text: "The page at the side changes with each field." },
			{ name: "Save a draft", text: "Keep the file so that you can correct a phone number next month." },
			{ name: "Print or save as PDF", text: "Pick Save as PDF as the printer, look at the page count, then send it." },
		],
	},
	faqs: [
		{ question: "What should a marriage biodata contain?", answer: "Name, date of birth, height, education, work, a few lines about the family and a contact person. Horoscope details are common in some communities and left out in others." },
		{ question: "How do I send it on WhatsApp?", answer: "Save it as a PDF and send it as a document. A screenshot becomes blurred when it is forwarded." },
		{ question: "Is a biodata the same as a CV?", answer: "It has more personal facts, such as the father's name and marital status. Private companies mostly want a CV or résumé, while some government and local employers ask for a biodata." },
		{ question: "Can I write it in Hindi or Marathi?", answer: "Your entries can be in any script. The labels and section titles are in English." },
		{ question: "Can I remove the religious line at the top?", answer: "Yes. Empty the box Line at the top and the name moves up." },
		{ question: "Why is my photo cut off?", answer: "It is cropped to an upright frame from the centre. Cut it to a portrait shape in your photo app first and add it again." },
	],
	seoDescription: "Fill in a marriage or job biodata, add a photo and print one A4 page or save a PDF. Empty fields vanish, and drafts are saved to a file on your device.",
};
