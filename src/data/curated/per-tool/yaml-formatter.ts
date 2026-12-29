import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Clean up a YAML file: the same indentation everywhere, one space after each colon, lists in one style. Comments stay, which many converters forget.

## What is changed

"formats:" followed by entries with four, six or eight spaces gets two spaces for each level, or four if you choose that. Several documents in one file, divided by ---, remain several documents. The order of the keys stays, anchors (&) and references (*) stay, and so does a text over several lines with | or >.

YAML gives spaces a meaning, so the tool reads the file first and prints it again from what it understood. If something is wrong, you get the line and column and no result.

## Traps the formatter cannot see

A file can be correct and still not say what you meant.

- version: 1.10 is the number 1.1. Write "1.10" in quotes
- country: NO is false for older programs that follow YAML 1.1. Write "NO"
- time: 22:30 may become 1350 there. Use quotes
- A key that is indented one level too deep belongs to the wrong parent. After formatting, this is much easier to see

Tabs are not allowed for indentation. They are the most common reason for an error in a file that looks perfect.

## Before you commit

Formatting changes many lines at once. Do it in a commit of its own, so that the next person can see your real change. For Kubernetes, Docker Compose or GitHub Actions, the program itself has a check: kubectl apply --dry-run=client, docker compose config. It knows which keys are allowed, and a formatter does not.`,
	features: [
		"2 or 4 spaces for each level",
		"Comments, anchors and key order are kept",
		"Handles several documents in one file",
		"Errors with line and column",
		"Reports a key that stands twice",
	],
	howToUse: {
		name: "How to format YAML",
		steps: [
			{ name: "Paste the file", text: "Put the whole content into Input." },
			{ name: "Choose the spaces", text: "Set Spaces for each level." },
			{ name: "Run it", text: "Press Run YAML Formatter." },
			{ name: "Compare the depth", text: "Check that each key sits under the right parent, then save the file." },
		],
	},
	faqs: [
		{ question: "Should YAML use 2 or 4 spaces?", answer: "Both are correct. Two is far more common, and most examples for Kubernetes and GitHub Actions use it." },
		{ question: "Why does my file fail because of a tab?", answer: "The standard forbids tabs as indentation. Let your editor replace them with spaces." },
		{ question: "Does it sort the keys?", answer: "No. The order often helps the reader, so it stays." },
		{ question: "Can I turn it into JSON?", answer: "Yes, with the YAML to JSON converter. Comments get lost there, since JSON has none." },
	],
	seoDescription: "Format YAML with 2 or 4 spaces and keep comments, anchors and key order. Works with several documents in a file and shows errors with line and column.",
};
