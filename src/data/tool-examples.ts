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
			"The old and new size next to each other, a preview to compare them, and a smaller file to download. It is a WebP file unless you select JPEG, PNG or Original.",
	},
	"pdf-merger": {
		input: "Add invoice-1.pdf, invoice-2.pdf and invoice-3.pdf, then put them in order with the arrow buttons.",
		output: "One PDF with all the pages of the three invoices, in the order of the list.",
	},
	"pdf-compressor": {
		input: "Drop in a scanned 8 MB PDF that is too large to attach to an email.",
		output:
			"A smaller copy, with the size before and after. Only the pictures are reduced, so text can still be selected. Choose Strong (100 DPI) for tight limits.",
	},
	"case-converter": {
		input: "Paste: hello sopkit tools",
		output:
			"Title Case gives “Hello Sopkit Tools”, UPPER CASE gives “HELLO SOPKIT TOOLS”, and Sentence case gives “Hello sopkit tools”.",
	},
	"url-encoder-decoder": {
		input: "Paste John Doe & sons and select URL Encode.",
		output:
			"John%20Doe%20%26%20sons. The spaces and the ampersand are percent-encoded, so the value stays in one piece inside a URL.",
	},
	"word-frequency-counter": {
		input: "Paste: cat dog cat",
		output: "“cat” is first with a count of 2 (66.67% of the words), then “dog” with 1 (33.33%).",
	},
	"string-length-calculator": {
		input: "Type: Hello world",
		output: "11 characters, 2 words, 11 bytes and 1 line.",
	},
	"slug-to-text-converter": {
		input: "Paste the slug: best-free-tools",
		output: "“Best Free Tools” with Title Case, the first setting, or “best free tools” with lower case selected.",
	},
	"markdown-to-html": {
		input: "Write Markdown: # Hello, then a line with **Bold** text.",
		output:
			"HTML code with an <h1>Hello</h1> heading and a paragraph that contains <strong>Bold</strong>, plus a preview.",
	},
	"text-to-binary-converter": {
		input: "Type: Hi",
		output:
			"Binary 01001000 01101001, hexadecimal 48 69, octal 110 151 and decimal 72 105, each with its own Copy button.",
	},
};

export function getToolExample(toolId: string): ToolExample | undefined {
	return TOOL_EXAMPLES[toolId];
}
