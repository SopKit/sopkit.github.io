import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write who talks to whom, one message per line, and this page draws the sequence diagram. The text uses Mermaid syntax, and the picture can be saved as an SVG or as a PNG with up to three times the resolution.

## The example, line by line

The box opens with a card payment. Its main parts are:

- sequenceDiagram on the first line. It is required.
- actor C as Customer draws a stick figure, and participant W as Web shop draws a box. C and W are the short names you use below.
- C->>+W: Press Pay is a message. The plus sign starts the bar that shows the shop is busy.
- P-->>W: 201 Created is a reply. Two dashes make the line dotted.
- alt card accepted, else card refused and end put a frame around two possible outcomes.

Press Render diagram and you get three columns, six messages and one frame with two halves.

## Arrows

- ->> solid line with arrowhead, for a request
- -->> dotted line with arrowhead, for an answer
- -) open arrow, for a message that nobody waits for
- -x line that ends in a cross, for a message that gets lost
- <<->> arrowheads on both ends

## Blocks you can add

loop repeats something, opt shows a step that may not happen, and par shows things that run at the same time, split by and. Each of these must be closed with its own end line. Note over A,B: text adds a yellow note across two columns, autonumber counts the messages, and rect rgb(230, 240, 255) shades a part of the picture.

To give a database or queue its own symbol, declare it like this: participant D@{ "type": "database" } as Ledger.

## When it does not render

The error names the line it could not read and shows its text. These are the usual reasons:

- The colon before the message text is missing.
- A block has no end, or there is one end too many.
- Something other than sequenceDiagram stands on the first line.
- A semicolon in a message, which Mermaid reads as a new line. Write #59; for it.

## Limits

- Up to 25,000 characters. A diagram with more than about 15 messages is hard to read anyway, so split long processes into parts.
- Links, embedded images and configuration blocks at the top (--- or %%{init}%%) are refused. Use the Theme menu for the look.
- PNG output stops at 16 megapixels. For a very tall diagram, use 1× or SVG.
- The text in the SVG uses fonts on your device, so another computer may show it a little wider or narrower. PNG looks the same everywhere.
- Nothing is saved between visits. Keep the source text: it is the only editable form of the diagram.`,
	features: [
		"Mermaid sequence syntax with actors, activation, notes, loops, alternatives, parallel parts and numbering",
		"Default, Neutral and Dark themes",
		"SVG output, or PNG at 1×, 2× or 3× size",
		"White or transparent background",
		"Error messages with the line number and the text of the faulty line",
		"The drawing library is loaded from this site, and your text stays in the browser",
	],
	howToUse: {
		name: "How to create a sequence diagram",
		steps: [
			{ name: "Write the messages", text: "Edit the text in Mermaid source. Start with sequenceDiagram and add one message per line." },
			{ name: "Choose the look", text: "Select a Theme and a Background. Transparent suits slides with a light color." },
			{ name: "Choose the format", text: "Take SVG for documents and websites, or PNG with a PNG size of 2× or 3× for chat and slides." },
			{ name: "Render and download", text: "Press Render diagram, check the picture and press Download." },
		],
	},
	faqs: [
		{ question: "What is a sequence diagram used for?", answer: "It shows the order of messages between people, programs or services, with time running from top to bottom. It is common for API calls, logins, payments and error cases." },
		{ question: "Can I paste the same text into GitHub or Notion?", answer: "Yes. Both draw Mermaid in a code block marked mermaid. Their Mermaid version may be older, so very new symbols can be missing there." },
		{ question: "How do I put a line break in a message?", answer: "Write <br/> at the place where the line should break. It works in messages, notes and participant names." },
		{ question: "How do I change the order of the columns?", answer: "Declare all participants at the top in the order you want. Without that, they appear in the order in which they are first used." },
		{ question: "Can I move boxes with the mouse?", answer: "No, the layout follows from the text. To move something, change the order of the lines." },
	],
	seoDescription: "Write a sequence diagram in Mermaid syntax and download it as an SVG or a PNG at up to 3× size. If a line is wrong, the message tells you which one.",
};
