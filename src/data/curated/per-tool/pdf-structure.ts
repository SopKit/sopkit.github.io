import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop a PDF here to get a full report on what is inside it: version, page sizes, fonts, colors, pictures with their resolution, protection, scripts, attached files, and what makes the file as large as it is. The report opens as soon as the file is read, and the PDF itself is not changed.

It answers the questions a print shop, an upload form or a colleague asks about a file, such as "Are the fonts embedded?", "Is it CMYK?", "Which PDF version is it?" and "Why is it 40 MB?".

## Reading a report: the bzip2 manual

We opened the 38-page manual of the bzip2 program, a file of 256,905 bytes made with pdfTeX.

- Version 1.4, all pages Letter Portrait, no protection, no scripts.
- 27 bookmarks and 201 links.
- Seven fonts, all embedded with only the letters that are used.
- RGB color on all pages, no pictures.
- Bytes: fonts 32.2%, text and drawings 32.0%, internal structure 35.9%.

The last line decides what to do about the size. Reducing pictures would achieve nothing here, because there are none. In a second test file, one JPEG photo made up 96.1% of the bytes, and there a lower picture resolution is the whole answer.

## Lines in the overview that need a word of explanation

- PDF version: the number the file claims. If a later save raised it inside the document, the higher number is shown, since that is the one readers follow.
- Standard: only what the file says about itself, for example PDF/A-2b. Nothing here proves that it keeps the rules of that standard.
- Tagged for screen readers: whether the document says it has a tag structure. Whether the tags are good is something only a person can judge.
- Fast web view: the file is arranged so that a browser can show page 1 before the rest has arrived. "Lost" means that a later edit broke the arrangement.
- Changes appended: some programs save by adding to the end instead of writing the file again. Text you deleted may then still be in the file.
- JavaScript: the document contains scripts, which most forms and letters have no reason to do.

## How the resolution is worked out

A picture has pixels, not a fixed DPI. The inspector follows the page description, finds how large each picture is drawn, and divides. A photo of 400 × 300 pixels drawn 400 points wide comes out as 72 ppi. When the same picture appears in several places, the figure is for the largest one. Print shops commonly want about 300.

## Where the sizes come from

Every object in the file is measured in its packed form and put in one group: pictures, fonts, text and drawings, attached files, color profiles, metadata. Whatever is left over is "File structure", which includes the page list, links, bookmarks, tags and the index of the file. The groups always add up to the exact file size.

## Limits

A damaged file may be refused; a repair tool can help first. Colors are read from the page description, so a color hidden behind another shape is counted too. Very large files are read into memory in full, and a phone may run out of it with several hundred megabytes.`,
	features: [
		"Overview of version, page sizes, protection, standard, tags, form fields, signatures, layers and scripts",
		"Breakdown of the file size by pictures, fonts, text, attachments and structure",
		"List of fonts with type, embedding and the pages that use them",
		"Color systems with what they are used for, spot colors by name",
		"Every picture with pixels, packed size, format and resolution as shown",
		"Opens protected files with their password",
		"Copy the report as text or save it as JSON",
	],
	howToUse: {
		name: "How to inspect a PDF",
		steps: [
			{ name: "Choose the file", text: "Drop it on the PDF file box. The report appears without another click." },
			{ name: "Unlock it if asked", text: "For a protected file, type the Open password and press Inspect." },
			{ name: "Read the Overview first", text: "It lists pages, version, protection and everything unusual, such as scripts or appended changes." },
			{ name: "Go to the part you need", text: "Where the bytes go explains the size; Fonts, Colors and Images answer printing questions." },
			{ name: "Keep the result", text: "Copy report puts it on the clipboard as text, Download JSON saves all details." },
		],
	},
	faqs: [
		{ question: "Why is my PDF so large?", answer: "Look at Where the bytes go. Pictures are the usual reason, but complete fonts, attached files or a very detailed drawing can also fill a file." },
		{ question: "How can I see which version a PDF is?", answer: "The Overview shows it as PDF version. 1.7 and 2.0 are the versions published as ISO 32000; most files in use are between 1.4 and 1.7." },
		{ question: "Does it work on a password-protected PDF?", answer: "Yes, if you know the password. Files that open without one but forbid printing or copying are read directly and shown as Encrypted." },
		{ question: "Can it tell me whether a PDF is PDF/A?", answer: "It shows what the file claims. To prove that a file really follows PDF/A you need a validator such as veraPDF." },
		{ question: "What does Changes appended mean?", answer: "The file was edited by adding to its end. Earlier contents, including deleted text, can still be in it, so save a fresh copy before you send something confidential." },
		{ question: "Which fonts are in my PDF?", answer: "The Fonts table names each one, says whether it is embedded and lists the pages with text in it." },
	],
	seoDescription: "See a PDF's version, fonts, colors, image resolution, protection, scripts and what makes it large. It reports only and does not validate PDF/A.",
};
