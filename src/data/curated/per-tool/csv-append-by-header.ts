import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Merge several CSV files into one by stacking their rows under a shared heading. Columns are matched by name, so files with the columns in another order, or with one column more, still line up.

Joining files on the command line with cat, or by copying one below the other, only works when they are laid out identically. If February's export has customer before date, dates land in the customer column and nobody notices until the totals are wrong. Here the heading of each file decides where its values go.

## January and February

The two sample files show the usual mess. January has date, customer and amount. February has customer, date, discount and amount. The combined table has four rows and the columns date, customer, amount and discount: the first file sets the order and new columns are added at the end. January has no discount, so those two cells are empty, and a line under Combined table says so.

## Keeping track of the source

Turn on Add a column with the file name to get a first column called source file. It answers the question that always comes later: which branch or month did this row come from? File names are used without their ending.

## How headings are matched

- Capitals and spaces around a name make no difference: Customer and customer are one column.
- Different words are different columns. E-mail and email will both appear, each half empty. The notes list which columns a file lacks, which is the quickest way to spot this.
- If a heading occurs twice in one file, the first goes with the first and the second with the second.
- Every file needs a heading row. Without one, its first row of data would be read as column names.

Use the arrows to change the order of the files. The first one matters most, because the result also takes its separator and line endings.

## Things to check afterwards

Rows are not compared, so overlapping exports leave duplicates behind. Values are copied as they are. If one file writes 1.234,50 and another 1,234.50, both spellings end up in the same column, and dates in two styles stay in two styles.

This is stacking, not a lookup. To add columns from a second table by matching an ID, you need a join instead.`,
	features: [
		"Takes any number of files at once, or tables you paste",
		"Matches columns by heading and adds missing ones at the end",
		"Mixes comma, semicolon and tab files in one go",
		"Can note the source file in a column of its own",
		"Names the columns each file lacks",
		"Leaves out unreadable files with a message and combines the rest",
	],
	howToUse: {
		name: "How to combine CSV files with different columns",
		steps: [
			{ name: "Add the files", text: "Drop all of them on Choose CSV files or drop them here. Add a pasted table opens a field for copied rows." },
			{ name: "Put the main file first", text: "Use the arrow buttons to move it to the top, because it sets the column order." },
			{ name: "Read the notes", text: "Below Combined table, see which files lack which columns. Fix a misspelt heading if two columns should be one." },
			{ name: "Save", text: "Switch on the file name column if you need it and press Download CSV." },
		],
	},
	faqs: [
		{ question: "Is the heading row repeated in the merged file?", answer: "No. The names appear once at the top, and the heading of every further file is used only for matching." },
		{ question: "What happens if a file has extra columns?", answer: "They are added on the right, and rows from the other files stay empty there. Nothing is dropped." },
		{ question: "Can I merge CSV files with the same columns in a different order?", answer: "Yes, that is what matching by heading is for. The order of the first file is used throughout." },
		{ question: "Will phone numbers and postcodes survive?", answer: "Yes. Cells are handled as text, so leading zeros and long numbers are written out exactly as they came in. Opening the result in Excel can still strip them." },
		{ question: "How many files can I add?", answer: "As many as you like. Each may be up to 150 MB, and together they have to fit in the browser's memory." },
	],
	seoDescription: "Merge several CSV files into one, matching columns by name even when their order differs. Add a source column and see which file lacks which column.",
};
