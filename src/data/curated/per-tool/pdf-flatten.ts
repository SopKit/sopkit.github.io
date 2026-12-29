import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Flattening a PDF turns things that float above the page into part of the page itself. After it, a filled-in form can be read and printed by anyone, but its boxes can no longer be clicked and changed. Choose the file, press Flatten PDF and download the copy.

## Why people do it

- An office or portal rejects a form because it is still "fillable".
- Answers look right on your screen and are missing on the printer or in someone's phone app.
- A highlighted or marked-up document has to be sent as a fixed record.
- Two forms are to be merged and both contain a field with the same name, so the value of one shows up in the other.

## What happens to each part

- Text boxes, lists, check boxes, radio buttons and buttons: drawn on the page exactly as they look now, then removed as fields. Empty boxes keep their border.
- Highlights, underlines, shapes, stamps, freehand drawing and typed comments: drawn on the page as well, unless you switch that option off.
- Links: kept, still clickable.
- Sticky notes and attached files: left alone. A drawing could only save the little icon, not the note inside it.
- Hidden fields: removed without being printed, as you never saw them.
- Digital signatures: the visible picture stays, but the signature is no longer valid because the file has changed. Keep the signed original.

Our sample was a one-page application form with a name, an address, two check boxes, a list, a pair of radio buttons and a Reset button, plus one highlight. The tool reported "Flattened 7 form fields and 1 comment or mark on 1 page". Both radio buttons count as one field. The name could still be selected and copied afterwards, because the text is drawn as text and not turned into a picture.

## Flat is not locked

Nobody can retype an answer in a flattened form with an ordinary reader. A PDF editor can still change the page, as it could with any other PDF. If the content must be protected, add a password or a digital signature after flattening. Flattening is not a way to hide information either: a black box drawn over text covers it, but the words underneath can be copied. Use a redaction tool for that.

## When it will not work

If nothing in the file can be flattened, you are told so and no file is made. That is usual for scanned forms, whose boxes are only part of the picture. Forms built with Adobe LiveCycle (the XFA kind that shows "Please wait" in many readers) can be drawn only by Adobe Reader; open them there and print to a new PDF. If a field has an answer in a script such as Hindi or Arabic but no stored drawing of it, the tool stops and names the field, since the answer would vanish from the page.`,
	features: [
		"Flattens text fields, check boxes, radio buttons, lists, buttons and signature boxes",
		"Optionally flattens highlights, shapes, stamps and typed comments too",
		"Text stays selectable and searchable, and links keep working",
		"Reports how many fields and comments were flattened, and what was left in place",
		"Copes with signature fields that have not been signed yet",
		"Says so when there is nothing to flatten",
	],
	howToUse: {
		name: "How to flatten a PDF form",
		steps: [
			{ name: "Finish the form", text: "Fill it in and save it in your PDF reader first. The answers cannot be edited in the flattened copy." },
			{ name: "Choose the file", text: "Drop it on the PDF file area. Leave the switch for highlights, drawings and text comments on, or turn it off to flatten only the form." },
			{ name: "Flatten", text: "Press Flatten PDF and read the report under the button." },
			{ name: "Check the copy", text: "Download it, click where a field used to be, and compare the answers with your original." },
		],
	},
	faqs: [
		{ question: "What does it mean to flatten a PDF?", answer: "Form fields and comments are separate objects above the page. Flattening draws them into the page and removes the objects, so what you see is all there is." },
		{ question: "Can a flattened PDF be unflattened?", answer: "No. The fields are gone from the new file. Keep the fillable original if you may need to change an answer." },
		{ question: "Does flattening make the file smaller?", answer: "Hardly. In our sample it stayed at about 10 KB. To shrink a PDF, use a compressor." },
		{ question: "Is this the same as printing to PDF?", answer: "The page looks the same. Printing to PDF usually also drops links and bookmarks, while flattening here keeps them." },
		{ question: "Will it remove the signature on my contract?", answer: "The picture of the signature stays. The digital proof behind it stops being valid, so send the unflattened original if the other side has to verify it." },
		{ question: "Why does it say there is nothing to flatten?", answer: "The PDF has no form fields or comments. It may be a scan or may have been flattened already." },
	],
	seoDescription: "Flatten a PDF form so filled-in fields, highlights and comments become part of the page. Text stays selectable and links keep working.",
};
