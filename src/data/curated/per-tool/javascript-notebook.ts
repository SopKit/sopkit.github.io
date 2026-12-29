import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/dev/notebook.ts and JavaScriptNotebookTool.tsx, including the isolation from this site's storage.
export const content: ManualToolContent = {
	whatItIs: `Write JavaScript in cells, run them one by one and see the result under each cell. Variables from one cell are available in the next, as in a Jupyter notebook, and nothing has to be installed.

It suits the work between a one-line console and a full project: trying out an API, cleaning a small list, explaining an algorithm, or keeping an example with its output.

## The notebook you find at the start

Cell 1 defines three orders and prints them as a table. Cell 2 adds them up by city:

const byCity = Object.groupBy(orders, (order) => order.city);

It ends with the name sums, and because the last line of a cell is shown on its own, the result appears without console.log: { Pune: 1400, Delhi: 1250 }. Cell 3 waits half a second with await, which works directly in a cell.

Each cell carries a number such as run [2], the order in which it was run. If something looks wrong after you jumped back and forth, press Run all: it starts afresh and goes from top to bottom.

## Where the code runs

Every notebook gets its own closed frame and worker inside the page. From there the code cannot reach this site's cookies or storage, nor the page around it. There is no document and no window, so code that changes a web page belongs in the JavaScript playground and not here.

The internet is switched off at first. fetch and imports from other sites fail until you turn on Let the code use the internet. That way, a notebook from someone else can be opened and read without risk, and it never runs by itself.

An endless loop does not freeze the page. Press Stop, and the runner is replaced by a new one. The variables are gone after that, but your code is still there.

## Saving and sharing

- Download notebook writes a .json file that this page opens again
- Download .js puts all cells into one script
- Make a link packs the code into the address, after the # sign, which is not sent to the server
- An .ipynb file from Jupyter can be opened; its cells are taken over as they are, so Python code will not run

Between visits, the notebook is kept in this browser.

## Limits

Packages from npm are not built in. With the internet switched on, you can load many of them as modules, for example with await import() and an address from a CDN you trust. A cell shows at most 1,000 lines of output, and tables stop after 200 rows. Files on your computer cannot be read by the code.`,
	features: [
		"Cells that share variables, with await at the top level",
		"The value of the last line is shown, and console.table prints real tables",
		"Closed runner without access to this site's storage, cookies or page",
		"Internet access off until you allow it",
		"Stop button that ends even an endless loop",
		"Opens .json and .ipynb files, saves .json and .js, or packs the notebook into a link",
	],
	howToUse: {
		name: "How to run JavaScript in a notebook",
		steps: [
			{ name: "Write a cell", text: "Change one of the three cells, press New for an empty notebook, or take a ready piece from Add an example…." },
			{ name: "Run it", text: "Press Run or Shift+Enter. With Ctrl+Enter, or ⌘+Enter on a Mac, the cursor stays in the cell." },
			{ name: "Go on", text: "Press Add a cell and use the names from the cells above." },
			{ name: "Check from the top", text: "Press Run all to see whether the notebook works in order, without leftovers from earlier tries." },
			{ name: "Keep it", text: "Use Download notebook, Download .js or Make a link." },
		],
	},
	faqs: [
		{ question: "Can I change a const in a later run?", answer: "Run the cell that declares it again, and it gets the new value. An assignment from another cell fails, as it should with const." },
		{ question: "Why is document not defined?", answer: "The code runs in a worker, which has no page. That is what keeps the notebook apart from the site and lets Stop work at any time." },
		{ question: "Can I use TypeScript or JSX?", answer: "No, only JavaScript as your browser understands it. Remove the types first or use a build tool." },
		{ question: "Is it safe to open a notebook from a link?", answer: "Opening shows the code and runs nothing. Read it before you press Run, and leave the internet switch off if you do not know the sender." },
		{ question: "Which JavaScript version is it?", answer: "The one of your browser. A current Chrome, Firefox or Safari knows Object.groupBy from ECMAScript 2024, which the first example uses." },
	],
	seoDescription: "Run JavaScript in cells that share variables, with results, tables and await. The code runs in a closed frame; save it as .js, .json or a link.",
};
