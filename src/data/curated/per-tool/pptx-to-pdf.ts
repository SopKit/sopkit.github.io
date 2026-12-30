import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Here a .pptx file becomes a PDF with one page for each slide, and the text stays real text that you can select and search. The slides are drawn again by this page and not by PowerPoint. Most slides look the same, but not all of them, so please read the next part before you send the PDF to anyone.

## What can look different

- Charts are not converted. A dashed box with the words "Chart not converted" marks the place.
- Drawings in the old WMF and EMF formats are missing.
- Shadows, glow, 3-D effects, animations and slide changes are left out.
- Calibri, Georgia and other fonts are replaced by similar free ones. Letters get nearly the same width, yet a line can break one word earlier or later.
- Arabic, Chinese and similar scripts are drawn as small pictures. They look right, but cannot be searched. Hindi, Tamil, Bengali and other Indian scripts are real text.

After the run, a list names the slides that lost something and the fonts that were replaced. Is a chart important? Then copy it in PowerPoint, paste it as a picture and convert again. If you have PowerPoint at hand, its own Save as PDF is always the most exact way.

## What is carried over

Theme colours, backgrounds with pictures or gradients, layouts and masters, bullets and numbers, tables, most ready-made shapes, freeform shapes, arrows, turned and grouped objects, cropped pictures, slide numbers and web links.

## Two decks we converted

A conference talk with 117 slides gave a PDF with 117 pages and 354 KB. All titles, code samples and the dark background were there; one drawing on slide 25, a WMF file, was reported as missing.

Our own test deck had five slides, one of them hidden. The PDF had four pages. The total 3,540.50 in its table could be found with the search of a PDF reader, and the bar chart was marked on slide 3.

## Hidden slides and choice of slides

Hidden slides are left out, as in a presentation. Switch on "Include hidden slides" to print them too. The numbers in the Slides box count all slides, hidden ones included, just as the list at the left side of PowerPoint does.`,
	features: [
		"One PDF page per slide, in the shape of the slide",
		"Text you can select, search and copy",
		"Keeps theme colours, backgrounds, tables, shapes and links",
		"Lists slides with missing charts or drawings",
		"Leaves out hidden slides unless you want them",
		"No office program needed on your device",
	],
	howToUse: {
		name: "How to convert PowerPoint to PDF",
		steps: [
			{ name: "Choose the presentation", text: "Add a .pptx file. An old .ppt has to be saved as .pptx first." },
			{ name: "Limit the slides", text: "Type numbers such as 1-10 in Slides, or leave it empty for all. Switch on Include hidden slides if they matter." },
			{ name: "Convert", text: "Press Convert to PDF and read the list of things that could not be carried over." },
			{ name: "Check the PDF", text: "Download it and page through it once, above all slides with charts and full text boxes." },
		],
	},
	faqs: [
		{ question: "Why are the charts missing?", answer: "PowerPoint stores a chart as numbers and draws it itself. Doing the same for all its kinds of charts is not built in here, so the spot is marked and not filled with something wrong." },
		{ question: "Can I convert a .ppt or .odp file?", answer: "No. Open it in PowerPoint, LibreOffice or Google Slides and save it as .pptx first." },
		{ question: "Does a presentation with a password work?", answer: "Not directly. Remove the password in PowerPoint under File, Info, Protect Presentation, then convert the copy." },
		{ question: "Are speaker notes in the PDF?", answer: "No, only the slides. PowerPoint can print pages with notes." },
		{ question: "Do videos and sound stay?", answer: "No. A video shows its preview picture, if the file has one." },
		{ question: "How can I get two or six slides on a sheet?", answer: "Convert here first and then place several pages on each sheet with an N-up tool for PDF files." },
	],
	seoDescription: "Convert PowerPoint slides to a PDF with real, searchable text. Tables, shapes and backgrounds are kept. Charts are marked, and lost items are listed.",
};
