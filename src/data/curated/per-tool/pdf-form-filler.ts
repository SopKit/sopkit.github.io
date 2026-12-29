import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Some PDF forms have real boxes that you can type in. Others are only a printed form saved as a file. This tool fills the first kind. It finds every field, lets you answer on the page or in a list, and saves a PDF that any reader can show.

## On the page or as a list

The tab On the page puts the boxes where they belong on a picture of the form. That is the natural way on a computer. The tab As a list shows one field under the other with its name, which is easier on a phone and with a screen reader. Both show the same answers, and you can switch at any time.

Text boxes, long answers, check boxes, choices and lists can all be filled in. Fields that the form has locked are shown but cannot be changed. Buttons and signature fields are listed too; for the signature use a signing tool afterwards.

## Example

Our test form is a library application with eight fields. We typed a name, a PIN code and a long address of three lines, and pressed Save filled PDF. The answer was "3 fields changed. The fields can still be edited." The address box was too small for large letters, so the text was set smaller until all of it fitted. The office note that was already in the form stayed as it was.

If you skip a field that the form marks as required, the file is still saved, and the message names the empty field.

## Leave it open or close it?

- Leave the switch off if someone else has to fill in more, or if you may want to correct an answer later.
- Switch on the option that turns answers into plain page content before you send the form to an office. The boxes vanish, the words stay, and nobody can change them by accident. It also helps when a printer or phone app shows empty boxes.

## Limits you should know

Answers can be written in Latin letters only, with accents. For a name in Hindi or Arabic the tool stops and tells you which letters it cannot write, instead of saving question marks. Forms of the XFA kind, which show "Please wait" in most readers, open only in Adobe Reader. And if your PDF has no fields at all, print it or add text with a PDF editor.`,
	features: [
		"Fills text boxes, long answers, check boxes, choices and lists",
		"Two ways to work: on the page picture or in a plain list",
		"Fits long answers into their box instead of cutting them off",
		"Can turn the answers into fixed page content",
		"Names required fields you left empty",
		"Keeps answers that were in the form before",
	],
	howToUse: {
		name: "How to fill in a PDF form",
		steps: [
			{ name: "Open the form", text: "Drop the PDF. The number of fields is shown as soon as it is read." },
			{ name: "Answer", text: "Type in the boxes on the page, or open As a list and go from top to bottom." },
			{ name: "Decide about editing", text: "Switch on plain page content if nobody should change the answers later." },
			{ name: "Save", text: "Press Save filled PDF, check the preview, and download it." },
		],
	},
	faqs: [
		{ question: "Why does the tool say my PDF has no form fields?", answer: "The boxes on it are only drawn lines. Use a PDF editor to put text on the page, or print it." },
		{ question: "My answers were invisible in another program. Will that happen here?", answer: "Each answer is saved together with its picture, so readers do not have to draw it themselves. If a program still shows nothing, switch on plain page content." },
		{ question: "Can I continue later?", answer: "Yes. Save the PDF with the switch off, open that file again, and go on." },
		{ question: "Are my answers stored on this site?", answer: "No. They are kept in the open tab only. Close it and they are gone, apart from the file you saved." },
		{ question: "Why is there a limit on the letters in a field?", answer: "The author of the form set it. The box then takes only that many characters." },
		{ question: "Can I sign the form here?", answer: "No. Fill it in, save it, and open the copy in the signing tool." },
	],
	seoDescription: "Fill in a PDF form on the page or as a list and save it. Handles check boxes, choices and long answers, and can lock the answers into the page.",
};
