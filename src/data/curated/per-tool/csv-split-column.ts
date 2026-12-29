import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Split one column of a CSV into several: a full name into first and last name, an address at its commas, a date at its hyphens. The rest of the table stays as it is.

## Example

The column name with "Ada Lovelace", "Lin Chen" and "Mary Ann Smith", split at the space, gives name_1, name_2 and name_3. Two of the rows have nothing in the third.

That is seldom what you want for names. Set Most parts to 2, and Mary Ann Smith becomes "Mary" and "Ann Smith". The rest of the text always goes into the last part.

## Names are difficult

There is no rule that splits all names correctly. "Mary Ann" may be a first name, "van der Berg" is one surname, and in Hungary, China and Japan the family name comes first. In South India, an initial often takes the place of a surname. Split, then go through the rows with more than two words by hand. If you can choose, ask for the full name in one field in your next form.

## Signs to split at

Space, comma, semicolon, hyphen, slash, pipe and line break are in the list. With Other you can enter any text, even one with several letters such as " - " or "::". Several spaces in a row count as one. Spaces around the parts are removed.

Keep the original column leaves the old column next to the new ones. This is useful for checking, and you can delete it later.`,
	features: [
		"Seven common separators or any text of your own",
		"Limit for the number of parts",
		"Can keep the original column",
		"Names the new columns after the old one",
		"Trims the parts",
	],
	howToUse: {
		name: "How to split a CSV column",
		steps: [
			{ name: "Open the file", text: "Pasting the table works too." },
			{ name: "Name the column", text: "Enter it in Column to split as it is spelled in the header." },
			{ name: "Choose the sign", text: "Pick it from the list, and set Most parts if the rest should stay together." },
			{ name: "Run it", text: "Press Run CSV Split Column and check the last new column." },
		],
	},
	faqs: [
		{ question: "How do I split a date?", answer: "2026-01-05 at the hyphen gives year, month and day." },
		{ question: "Can I split from the right?", answer: "No. Counting starts on the left." },
		{ question: "Can I name the new columns?", answer: "Change name_1 and name_2 in the first row of the result." },
		{ question: "How does Excel do it?", answer: "Data, Text to Columns, or the function TEXTSPLIT in newer versions. Both overwrite or need free cells to the right." },
	],
	seoDescription: "Split a CSV column into several at a space, comma, hyphen or any text. Limit the parts, keep the original column and leave the rest untouched.",
};
