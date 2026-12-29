import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a number to get its Roman numeral, or type a numeral to get the number: 2026 is MMXXVI, and MCMXCIV is 1994. One box does both jobs, because digits and letters cannot be mixed up. Under the answer you see how the numeral is put together, so 1994 comes with 1,000 = M, 900 = CM, 90 = XC, 4 = IV.

## The seven letters and the three rules

I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1,000. Everything else follows from three habits.

- Letters are written from large to small and added: MDCLXVI is 1,000 + 500 + 100 + 50 + 10 + 5 + 1 = 1,666.
- I, X, C and M may stand up to three times in a row. V, L and D are never repeated, since VV would just be X.
- A smaller letter before a larger one is subtracted, and only six pairs are used: IV (4), IX (9), XL (40), XC (90), CD (400) and CM (900).

The quickest way to write a number by hand is digit by digit. For 1,776, take 1,000 (M), 700 (DCC), 70 (LXX) and 6 (VI), then join them: MDCCLXXVI. The chart below the converter has the ones, tens and hundreds you need for this.

## Spellings that break the rules

Old inscriptions and clock dials do not always follow the modern pattern. Many clock faces show IIII at four o'clock, and Admiralty Arch in London carries MDCCCCX for 1910 where the standard form is MCMX. The converter still reads such numerals. IIII gives 4, along with a note that the standard form is IV.

IC is a common slip for 99. The I may only be subtracted from V and X, so 99 is 90 + 9, XCIX. For the same reason 1999 is MCMXCIX and not MIM.

## Numbers above 3,999

With three Ms as the limit, plain letters end at 3,999, which is MMMCMXCIX. Beyond that a line over a letter, called a vinculum, multiplies it by 1,000. The converter uses it from 4,000 (IV with a bar) up to 3,999,999. The bars are combining characters, so they survive copy and paste, but a few fonts draw them slightly off centre.

Zero, negative numbers and decimals are refused. The numeral system starts at I and has no sign or decimal point.

## Dates for rings, tattoos and plaques

The Date tab turns a calendar date into numerals in the order you choose. 4 July 2026 becomes VII · IV · MMXXVI in month, day, year order and IV · VII · MMXXVI in day, month, year order. Both are correct, so agree on the order before anything is engraved. Dots, full stops, dashes, slashes or spaces can go between the parts.

Checking a finished numeral is worth the ten seconds. Type it back into the first tab: if the number that appears is the one you started with and there is no spelling note, it is right.`,
	features: [
		"Reads numbers and numerals in the same box and works out which one you typed",
		"Breaks each answer into its parts, such as 900 = CM and 90 = XC",
		"Covers 1 to 3,999,999, with a bar over letters above 3,999",
		"Accepts old or wrong spellings such as IIII and shows the standard one",
		"Writes full dates in three orders with five kinds of separator",
		"Has a chart of ones, tens and hundreds under the converter",
	],
	howToUse: {
		name: "How to convert Roman numerals",
		steps: [
			{ name: "Enter a number or a numeral", text: "In Number or Roman numeral, type digits such as 1994 or letters such as MCMXCIV. Capitals are not needed." },
			{ name: "Read the parts", text: "The line under the answer lists the value of each group of letters. A note appears if the spelling is not the standard one." },
			{ name: "Switch to Date if you need a date", text: "Pick the day, then set Order and Between the parts." },
			{ name: "Copy the result", text: "Copy puts the numeral, or the plain number, on the clipboard." },
		],
	},
	faqs: [
		{ question: "What is 2026 in Roman numerals?", answer: "MMXXVI: MM for 2,000, XX for 20 and VI for 6. 2027 is MMXXVII." },
		{ question: "How do you write 4 and 9?", answer: "IV and IX. The I in front is taken away from the 5 or the 10. IIII for 4 appears on many clock faces but is not the standard spelling." },
		{ question: "Why is 99 not IC?", answer: "Only I before V or X, X before L or C, and C before D or M may be subtracted. So 99 is written as 90 plus 9, XCIX." },
		{ question: "What is the largest Roman numeral?", answer: "With ordinary letters it is 3,999, MMMCMXCIX. Larger numbers need a line over a letter, which multiplies it by 1,000." },
		{ question: "Is there a Roman numeral for zero?", answer: "No. The letters start at 1. Medieval writers used the Latin word nulla, meaning none, where a zero was needed." },
		{ question: "Which way round do dates go?", answer: "Either order is used. Americans usually write month, day, year and most other countries day, month, year, so follow the order the reader expects." },
	],
	seoDescription: "Convert numbers to Roman numerals and numerals back to numbers, from 1 to 3,999,999. Shows each part, flags wrong spellings and writes full dates.",
};
