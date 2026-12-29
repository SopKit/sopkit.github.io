import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cut a text into pieces wherever a pattern matches. With the pattern \\s*[,;]\\s* the text "a, b ;c" becomes a, b and c, although the separators differ and some have spaces around them.

## When one separator is not enough

A normal split takes one fixed sign. Lists written by people are not like that. They mix commas, semicolons, slashes and the word "and". A pattern can name all of them: \\s*(?:,|;|\\/|\\band\\b)\\s*. Other useful ones:

- \\s+ for any amount of space, tabs and line breaks included
- \\r?\\n\\r?\\n+ for paragraphs
- (?=[A-Z]) to cut before each capital, for example in getUserName
- (?<=[.!?])\\s+ for a simple cut into sentences

The last two match a position and not a character, so nothing is removed.

## Brackets change the result

If the pattern has a group in round brackets, JavaScript puts the text of that group into the list as well. "1+2" split at (\\+) gives 1, + and 2. That is useful to keep the signs of a calculation, and annoying if you did not want it. Write (?:...) for a group that is not kept.

## Empty pieces

Two separators in a row give an empty piece between them, and so does one at the very start or end. The sample shows this: after the last date nothing follows, so the last piece is "". For lists you may want to drop them, for a table row they matter, because an empty cell is still a cell.

A CSV file should not be cut this way. A comma inside quotation marks would break the row. Use the CSV tools there.`,
	features: [
		"Splits at any JavaScript pattern",
		"Flags field, for example i to ignore capitals",
		"Groups in round brackets stay in the list, as in JavaScript",
		"Up to 10,000 pieces, as a JSON list",
		"Stops a pattern that runs too long",
	],
	howToUse: {
		name: "How to split text with a regex",
		steps: [
			{ name: "Write the pattern", text: "Put it into Regular expression without slashes." },
			{ name: "Set the flags", text: "Add i to ignore capitals. g makes no difference here." },
			{ name: "Add the text", text: "Paste it into Test text." },
			{ name: "Run it", text: "The pieces appear as a list in quotation marks, so spaces at the ends are visible." },
		],
	},
	faqs: [
		{ question: "How do I split by line?", answer: "Use \\r?\\n, which fits files from Windows, macOS and Linux." },
		{ question: "How do I keep the separator?", answer: "Put it into round brackets, or cut before it with (?=...)." },
		{ question: "Why is the first piece empty?", answer: "The text begins with a separator." },
		{ question: "Is this the same as split in Python?", answer: "re.split works the same way in nearly all cases and also keeps groups." },
	],
	seoDescription: "Split text at a regular expression and see the pieces as a list. Patterns for mixed separators, paragraphs, sentences and capitals included.",
};
