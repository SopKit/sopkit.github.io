import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write "two thousand five hundred and sixty-two" and read 2562. The tool also works inside whole sentences: it finds the number words, changes them to digits and leaves the rest of the text alone.

## Examples from the tool

- one crore twenty lakh gives 12000000, or 1,20,00,000 with Indian commas
- three point one four gives 3.14
- nineteen eighty-four gives 1984
- minus seven gives -7
- the twenty-first of May gives the 21st of May
- "I have one idea and thirty-two pages" gives "I have one idea and 32 pages"

In the last line the word one stays. Alone in a sentence it is mostly a pronoun or an article in disguise, as in "one of us". Switch on Convert a single "one" in a sentence if your text uses it as a number.

## Which words it knows

All English number words from zero to the trillions, with or without hyphens and the word and. Lakh and crore are understood, and can be mixed with thousands: "two lakh fifty thousand and three" is 250003. Years spoken in pairs are recognised, such as twenty twenty-six. After the word point every digit is read one by one.

Fractions and half values stay as words. "Half a dozen" is not touched, and "two and a half" becomes "2 and a half". The frequent slip fourty is read as 40, other misspelt words are skipped. Compare the count shown under the result with what you expect.

## Commas

The same amount looks different in Mumbai and in London. None writes plain digits, which is best for spreadsheets and code. Thousands groups by three, as in 12,000,000. Lakhs and crores groups the Indian way, as in 1,20,00,000. The value is the same each time.

## Where this helps

Dictated notes and transcripts often spell numbers out. Amounts on cheques and in contracts are written in words on purpose, and converting them is a quick check that words and figures agree. If they do not, the words normally count in law, so correct the document rather than trusting the digits.

Going the other way, from 2562 to words, is the job of the number to words converter.`,
	features: [
		"Finds number words inside running text",
		"Understands lakh and crore as well as million and billion",
		"Reads decimals, years, negatives and ordinals such as twenty-first",
		"Exact with very large numbers, without rounding",
		"Three comma styles, including Indian grouping",
	],
	howToUse: {
		name: "How to turn words into numbers",
		steps: [
			{ name: "Enter the words", text: "Type one number or paste a whole text into Number words." },
			{ name: "Set the commas", text: "Choose None, Thousands or Lakhs and crores." },
			{ name: "Decide on special cases", text: "Convert first, second, third turns ordinals into 1st, 2nd and 3rd." },
			{ name: "Copy", text: "Press Copy result and compare a few numbers with the original." },
		],
	},
	faqs: [
		{ question: "How do you write one lakh in numbers?", answer: "100000, or 1,00,000 with Indian commas. It is the same as one hundred thousand." },
		{ question: "How many zeros does one crore have?", answer: "Seven: 1,00,00,000. That is ten million." },
		{ question: "Does it understand Hindi number words?", answer: "No. Number words have to be English, though lakh and crore are included." },
		{ question: "Can I convert a whole column?", answer: "Yes. Copy the column from your spreadsheet and paste it. Each line stays on its own line, so the result can be pasted back next to it." },
		{ question: "Why was a number not converted?", answer: "The most common reason is a typing mistake inside the word. Words like dozen, couple and half are left as they are on purpose." },
	],
	seoDescription: "Convert number words to digits: two lakh fifty thousand becomes 250000. Works inside sentences, with decimals, years, ordinals and Indian commas.",
};
