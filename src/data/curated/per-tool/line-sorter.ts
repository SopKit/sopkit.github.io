import type { ManualToolContent } from "../../tool-manual-content";

// Expected orders come from GNU sort; see tests/unit/line-sorter.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a list and get it back in alphabetical order, or sorted by number, by line length, or with numbers inside words in counting order. The result updates as you change the settings, and the list you pasted is not altered.

## The same six lines, sorted three ways

The sample is chapter 10, Chapter 2, appendix, chapter 1, Chapter 20, chapter 3.

- Alphabetical: appendix, chapter 1, chapter 10, Chapter 2, Chapter 20, chapter 3. The digits are compared one character at a time, so 10 comes before 2.
- Natural: appendix, chapter 1, Chapter 2, chapter 3, chapter 10, Chapter 20. Each group of digits is read as one number.
- Alphabetical with Case sensitive on: Chapter 2, Chapter 20, appendix, chapter 1, chapter 10, chapter 3. All capitals come before all small letters.

The third one is the order programmers know from the Unix sort command in the C locale. For names and titles you want it off.

## Sorting by number

By the first number in the line looks for a number anywhere in each line, so "$1,200.50 rent" and "3rd floor" both work. Commas are read as thousands separators, including the Indian style 1,00,000. A comma used as a decimal mark is therefore misread: 1,5 counts as fifteen. A minus sign counts only when it stands in front of the number by itself, so item-7 is 7 and -5 is below zero. Lines without any number are placed after the rest in both directions.

Natural order suits file names, chapter titles, house numbers and versions, where 1.9 should come before 1.10. For amounts of money use the number setting, because there 1.9 is more than 1.10.

## Dates and other traps

- 2026-12-29 sorts correctly in alphabetical order, since the year comes first. 29/12/2026 does not; it is ordered by day.
- "The Hobbit" is filed under T. Articles are not skipped.
- "Asha Rao" is sorted by Asha. Put the surname first if you want to order by surname.
- A line that starts with a space, a bullet or a quote mark is placed before the ones that start with a letter. Remove those marks first.

Languages other than English follow their own alphabet as far as the browser knows it: अनार, आम, केला, खजूर come out in that order. Length is counted in visible characters, so a family emoji is one character, not eleven.

Blank lines are removed by default, because sorting would only pile them up. If you keep them, they go to the end. Lines that compare as equal keep the order they had. To leave the order alone and only drop repeats, use Remove Duplicate Lines.`,
	features: [
		"Alphabetical, natural, numerical, length and random order",
		"Ascending or descending, with labels that match the method",
		"Finds the number inside a line, with currency signs and thousands commas",
		"Case can be ignored or sorted capitals first",
		"Removes blank lines and duplicates in the same step if you want",
		"Lines that tie keep their original order",
		"Uses the browser's own language rules for Hindi, German, Spanish and others",
	],
	howToUse: {
		name: "How to sort lines of text",
		steps: [
			{ name: "Paste the lines", text: "Put one item per line into Lines to sort." },
			{ name: "Choose the method", text: "In Sort by, pick Natural if your items contain numbers, or By the first number in the line for prices and scores." },
			{ name: "Set the direction", text: "Use Order to switch between, for example, A to Z and Z to A." },
			{ name: "Copy the list", text: "Press Copy or Download next to Sorted lines." },
		],
	},
	faqs: [
		{ question: "Why does 10 come before 2?", answer: "Alphabetical order compares one character at a time, and the character 1 comes before 2. Choose Natural and the digits are read as whole numbers." },
		{ question: "How do I sort in reverse alphabetical order?", answer: "Keep Sort by on Alphabetical and set Order to Z to A." },
		{ question: "Can I sort by last name?", answer: "Not directly; each line is compared from its first character. Write the names as Rao, Asha and the alphabetical order will be by surname." },
		{ question: "Does capitalisation affect the order?", answer: "Not unless you turn on Case sensitive. Then every line starting with a capital comes before every line starting with a small letter." },
		{ question: "Can it sort a whole table by one column?", answer: "No, it compares complete lines. For rows with columns, use the tool that sorts and filters CSV data." },
	],
	seoDescription: "Sort a list alphabetically, by number, by length or in natural order so that item 2 comes before item 10. Removes blanks and duplicates too.",
};
