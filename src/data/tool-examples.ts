// Short worked examples for widely used tools (issue #14).
// Each entry is a 1-2 sentence sample input/output pair rendered on the
// tool page so first-time users can see what the tool does before trying
// it. Examples are static text: nothing here runs, uploads, or tracks
// anything, keeping the pages client-side and privacy-first.

export interface ToolExample {
	/** What the user gives the tool, in plain words. */
	input: string;
	/** What the tool gives back for that input. */
	output: string;
}

export const TOOL_EXAMPLES: Record<string, ToolExample> = {
	"image-compressor": {
		input: "Drop in a 2.4 MB JPG photo from your phone.",
		output:
			"You get the same photo back at a much smaller file size, ready to upload or email, with the compression done locally in your browser.",
	},
	"pdf-merger": {
		input: "Add invoice-1.pdf, invoice-2.pdf and invoice-3.pdf, then drag them into order.",
		output: "One combined PDF containing all three invoices in the order you chose.",
	},
	"pdf-compressor": {
		input: "Drop in a scanned 8 MB PDF that is too large to attach to an email.",
		output:
			"A compressed copy of the same document at a smaller file size, with the pages still readable for printing.",
	},
	"case-converter": {
		input: "Paste: hello sopkit tools",
		output:
			"Title Case gives “Hello Sopkit Tools”, UPPERCASE gives “HELLO SOPKIT TOOLS”, and Sentence case gives “Hello sopkit tools”.",
	},
	"url-encoder-decoder": {
		input: "Encode the query value: John Doe & sons",
		output:
			"John%20Doe%20%26%20sons — spaces and the ampersand are percent-encoded so the value survives inside a URL.",
	},
	"word-frequency-counter": {
		input: "Paste: cat dog cat",
		output: "“cat” ranks first with 2 occurrences (66.7% of the words), then “dog” with 1 (33.3%).",
	},
	"string-length-calculator": {
		input: "Type: Hello world",
		output: "11 characters, 2 words, 11 bytes and 1 line.",
	},
	"slug-to-text-converter": {
		input: "Paste the slug: best-free-tools",
		output: "“Best Free Tools” in the default Title Case, or “best free tools” with Lower Case selected.",
	},
	"markdown-to-html": {
		input: "Write Markdown: # Hello, then a line with **Bold** text.",
		output:
			"Clean HTML with an <h1>Hello</h1> heading and a paragraph containing <strong>Bold</strong> text.",
	},
	"text-to-binary-hex-octal": {
		input: "Type: Hi",
		output:
			"Binary 01001000 01101001, hex 48 69 and octal 110 151, shown side by side.",
	},
};

export function getToolExample(toolId: string): ToolExample | undefined {
	return TOOL_EXAMPLES[toolId];
}
