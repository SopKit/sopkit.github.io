import type { ManualToolContent } from "../../tool-manual-content";

// Written from src/components/tools/workspaces/json/JsonViewer.tsx. Results were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `A long API answer is easier to understand as a tree than as text. This viewer shows each object and list as a branch you can fold, with the number of entries next to it, and gives you the path of anything you press.

## Finding one value in a big answer

Type a word into Find a key or value. Branches that hold a match open, the match itself is underlined, and the page says how many there are. Capital letters make no difference, and part of a word is enough.

In the sample, a search for atlas finds one entry. Press it and the panel below shows $.orders[0].items[0] with the value "Atlas". That path is what you need next in code: in JavaScript the same place is data.orders[0].items[0]. Counting starts at 0, so orders[0] is the first order.

Names that are not plain words are written in brackets, for example $.items[0]["first name"].

## Copying a part

Copy value takes the entry you pressed. A string is copied without its quotes, and an object or list as indented JSON. This is a quick way to cut one record out of a file with thousands.

## Large documents

Files can have up to 30 MB. A branch shows 200 entries at first and a button adds the next 200, so a list with 50,000 records does not freeze the page. Open all is off for texts longer than 300,000 characters for the same reason. Search has no such limit, apart from stopping at 2,000 matches.

## What you see is what the file says

Numbers are shown digit for digit. The browser's developer tools turn 9007199254740993 into 9007199254740992, because JavaScript cannot hold the first one; here the tree shows the number from the file, and 24.50 stays 24.50.

One thing cannot be drawn: an object with the same key twice. The tree shows the last value, as nearly all programs do, and a line above it names the key.

The viewer is for reading. To change the text, edit it in the box above, or use the JSON formatter if you only want clean indentation.`,
	features: [
		"Folding tree with the number of entries in each branch",
		"Search in names and values that opens the right branches",
		"Path of any entry in the form $.orders[0].total",
		"Copies one value, one record or a whole branch",
		"Shows long numbers without rounding",
		"Loads long lists in steps of 200",
	],
	howToUse: {
		name: "How to look through a JSON file",
		steps: [
			{ name: "Load it", text: "Paste the answer of an API, or open a .json file." },
			{ name: "Open what you need", text: "Use the arrows, or press Open 3 levels for an overview and Close all to start again." },
			{ name: "Search", text: "Type a key or a value. Matches are underlined." },
			{ name: "Take the path or the value", text: "Press the entry, then Copy path or Copy value under Selected value." },
		],
	},
	faqs: [
		{ question: "How do I open a .json file on Windows or a phone?", answer: "It is a plain text file, so any text editor opens it. To see its structure, choose it here with Open a JSON file; that works in a phone browser too." },
		{ question: "What does the dollar sign in the path mean?", answer: "It stands for the whole document. This is the notation of JSONPath, which many tools and libraries understand." },
		{ question: "Can I look at two files side by side?", answer: "Not here. JSON diff checker lists what was added, removed or changed between two documents." },
		{ question: "Why does it show an error and no tree?", answer: "The text is not valid JSON. The message names line and column of the first fault, for example a comma after the last item." },
		{ question: "Can it show JSON Lines?", answer: "Only one document at a time. Turn the file into a list with JSON Lines to JSON first." },
	],
	seoDescription: "Open JSON as a tree, search names and values, and copy the path or value of any entry. Handles files up to 30 MB and shows long IDs without rounding.",
};
