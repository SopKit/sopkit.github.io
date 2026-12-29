import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/diagram/architecture.ts and ArchitectureCanvas.tsx.
export const content: ManualToolContent = {
	whatItIs: `Draw a system architecture diagram from boxes and arrows: place clients, services, databases, caches and queues, connect them, and save the result as PNG, SVG or Mermaid code. There is no account, and the drawing is kept in your browser while you work on it.

## What belongs in the picture

A good architecture diagram answers three questions: which parts are there, who calls whom, and where the data is kept. The page opens with a small web shop that does this with seven boxes:

- Browser calls the API gateway over HTTPS
- The gateway passes requests to a catalogue service and an order service
- The catalogue service reads from a product cache
- The order service writes to its database and calls a payment provider

Nine kinds of part are available: client, gateway, service, worker, database, cache, queue, storage and outside system. Each has its own color and carries its kind in small letters, so the drawing also works in black and white. Databases and storage are drawn as cylinders, and outside systems have a dashed border.

## Arrows carry half of the meaning

Let an arrow point from the part that starts the call to the part that answers. Write on it how they talk, such as HTTPS, SQL or publish. Use a dashed line where the sender does not wait, for example between a queue and its workers. Without such a rule, half of the readers will take the arrow for the call and the other half for the flow of data.

## From drawing to documentation

Copy as Mermaid turns the diagram into text. The web shop starts like this:

flowchart LR
n1(["Browser"])
n2{{"API gateway"}}

Put this into a README and GitHub draws it. The boxes are then placed by Mermaid, so your own positions are lost, but changes show up in a pull request line by line. Choose SVG or PNG if the arrangement matters.

## Keep it readable

If you go beyond 12 to 15 boxes, make two drawings: one with the large parts and one that opens up a single part. Leave out load balancers, log servers and other things that every system has, unless they are the subject.

This is a drawing tool. It does not check whether an architecture works, and it does not estimate load, delay or cost. The official icon sets of AWS, Azure or Google Cloud are not included.`,
	features: [
		"Nine kinds of part with their own color and shape",
		"Move parts with the mouse, a finger or the arrow keys, on a 10 pixel grid",
		"Connect by dragging the blue dot of a part or by choosing the target from a list",
		"Arrows with text, dashed lines and two heads",
		"Arrange button that lines everything up from left to right",
		"PNG, SVG, Mermaid code, and a file you can open again and edit",
	],
	howToUse: {
		name: "How to draw a system architecture diagram",
		steps: [
			{ name: "Choose a start", text: "Under Start from, take Web shop, Event pipeline or Empty page." },
			{ name: "Add parts", text: "Choose a kind under New part, press Add part, and type its name under Selected part." },
			{ name: "Connect them", text: "Drag the blue dot of the selected part to another part, or choose the target under Draw an arrow to and press Connect." },
			{ name: "Label the arrows", text: "Select an arrow and fill in Text on the arrow. Turn on Dashed line for calls that do not wait." },
			{ name: "Save", text: "Press Download PNG, Download SVG or Copy as Mermaid. Save to edit later gives you a file for the next time." },
		],
	},
	faqs: [
		{ question: "Can I use it without a mouse?", answer: "Yes. Tab goes from part to part, the arrow keys move a part, Shift makes the steps larger, Enter opens the name and Delete removes the part." },
		{ question: "Is my diagram sent to a server?", answer: "No. It is stored in this browser only. Use Save to edit later if you want to move it to another computer or keep it for good." },
		{ question: "Can several people edit it at once?", answer: "No. Send the saved file to a colleague, who can open it here and continue." },
		{ question: "What is the difference from the Mermaid editor?", answer: "There you write text and Mermaid decides where things go. Here you place the parts yourself and get the text as a result." },
		{ question: "Which program opens the SVG?", answer: "Any browser, and drawing programs such as Inkscape, Figma or Illustrator, where you can go on editing the shapes." },
	],
	seoDescription: "Draw a system architecture diagram in the browser: services, databases, queues and labeled arrows. Save it as PNG, SVG or Mermaid code for your README.",
};
