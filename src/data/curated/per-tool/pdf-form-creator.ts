import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a flat PDF into a form people can fill in on the screen. Load the document, draw boxes where the answers belong, and save. The design of the page stays the way it is.

## Four kinds of field

- Text takes one line, such as a name, a date or an amount.
- Long text wraps over several lines, for comments or an address.
- Checkbox is a square to tick. Click once and it is there.
- Dropdown offers a list of answers that you write, one per line.

A field can be marked as one that must be filled in. The reader then shows it in a special way or complains when it is empty; how strict that is depends on the program.

## Names matter

Every field has a name. The person who fills in the form sees it when the pointer rests on the box, and a screen reader says it aloud. So write Date of birth and not Text 7. Two fields must not have the same name, because a PDF treats them as one: what you type in the first also shows in the second. The tool checks this before saving.

## What we tested

On a file with four pages stored in four directions, we drew a text field from 20 to 60 percent of the width and a checkbox on each page, plus a dropdown on the last. We opened the result with another PDF library. All nine fields were at the drawn place, to within about half a percent, and stood upright. We then filled in a name and ticked a box, saved it, and the answers were there.

## Limits you should know

There are no signature fields, no round option buttons, no calculations and no send button. People save the filled form and mail it back to you. The choices in a dropdown must use Latin letters, digits and common signs, because they are drawn with a font that has nothing else. A form made with Adobe LiveCycle, known as XFA, is refused.

If hundreds of people have to answer, an online form that collects the answers in a table will save you much typing. A PDF form is best when the answers have to stay on an official page.`,
	features: [
		"Draw text, long text, checkbox and dropdown fields on the page",
		"Fields keep their place on rotated and cropped pages",
		"Required fields and names that screen readers can say",
		"Finds missing, doubled and unusable names before saving",
		"Existing form fields in the file are kept",
		"Works by keyboard as well as by mouse or touch",
	],
	howToUse: {
		name: "How to make a fillable PDF",
		steps: [
			{ name: "Load the document", text: "Drop a finished PDF, for example one exported from Word with lines or empty boxes." },
			{ name: "Draw the fields", text: "Pick Text, Long text, Checkbox or Dropdown and drag or click on the page." },
			{ name: "Name them", text: "Type a clear Field name for each one, and switch on Must be filled in where needed." },
			{ name: "Save", text: "Press Create fillable PDF." },
			{ name: "Try it yourself", text: "Open the new file in a PDF reader and fill in every field once before you send it out." },
		],
	},
	faqs: [
		{ question: "Can people fill in the form with free software?", answer: "Yes. Adobe Acrobat Reader, Chrome, Edge and Firefox can all fill in this kind of form." },
		{ question: "Can I use a Word document?", answer: "Save it as a PDF first, then add the fields here." },
		{ question: "How do I make a date field?", answer: "Use a text field and name it with the pattern you want, such as Date (DD/MM/YYYY). There is no calendar." },
		{ question: "Can I change a field after saving?", answer: "New fields can be added to the saved file, but old ones cannot be moved here. Keep the tab open until you have tested the form." },
		{ question: "How do I collect the answers in Excel?", answer: "This tool does not do that. Desktop PDF software can export form data, or you can use an online form instead." },
		{ question: "Can I stop people from changing the rest of the page?", answer: "A normal reader does not change the page text anyway. For more, set editing restrictions with a PDF restriction tool." },
	],
	seoDescription: "Draw text boxes, checkboxes and dropdowns on any PDF to make it fillable. Fields can be required. No signature fields, calculations or send button.",
};
