import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This converter turns Unicode Hindi, the kind you type on a phone or copy from a website, into the character codes of the Kruti Dev 010 font. You then paste the codes into Word, PageMaker or CorelDRAW and set the font to Kruti Dev 010 to see Hindi again.

## When you need this direction

- A press or a DTP operator works with old templates that are set in Kruti Dev.
- An office still asks for the document in that font.
- You want to compare your typing with a Kruti Dev answer sheet.

For anything else, stay with Unicode. It can be searched, sorted and read aloud, and it does not need one particular font on the other computer.

## What comes out

अर्जुन शर्मा ने प्रार्थना पत्र दिया।

is written as:

vtqZu 'kekZ us izkFkZuk i= fn;kA

That is correct even though it looks like noise. Each code stands for a shape on the page: ' is half श, k is a stroke that completes it, and Z is the hook of र्, which goes after the letter it sits on. Two spellings of one word give two results, so हिंदी becomes fganh and हिन्दी becomes fgUnh.

## Signs that cause trouble

- The rupee sign, @ and the percent sign have no place in this font. They are listed under the boxes. Set them in Arial or another ordinary font after pasting.
- English words are copied as they are, but the font will draw Hindi shapes over them. Select them and give them an English font.
- Digits 0 to 9 stay as they are. Hindi digits such as १५ use separate codes, which come out as unusual characters like ƒ‡. This is what the font expects.
- Typing " ' " in Word can go wrong. AutoCorrect turns straight quotes into curly ones, and in Kruti Dev that changes श् into ष्. Paste the text, or switch off smart quotes before you edit it.

## How it was checked

The same table works in both directions. All sentences of our Hindi typing passages, every consonant with every vowel sign and every pair of consonants were converted to Kruti Dev and back, and had to return unchanged. We also drew 480 words in the font next to the Unicode originals and compared them by eye.

## Limits

Only Kruti Dev 010 is covered. The page does not contain the font, so you need it on your own computer. ॐ, Vedic accents and letters of other scripts are missing from the font; the page names whatever it could not convert.`,
	features: [
		"Writes Kruti Dev 010 codes for joined letters, half letters, रु and रू, nukta and Hindi digits",
		"Places ि before its letter group and the र् hook after it, as the font needs",
		"Lists each character that has no shape in the font",
		"Reminds you when the text you pasted holds no Unicode Hindi",
		"Converts back with one button, so you can test the result",
		"Has a chart of all keys for corrections by hand",
	],
	howToUse: {
		name: "How to get Kruti Dev text from Unicode",
		steps: [
			{ name: "Enter Hindi", text: "Open the Unicode to Kruti Dev tab and paste or type into Unicode Hindi text." },
			{ name: "Check the notes", text: "If the page lists characters that the font lacks, plan to set those in another font or write them out in words." },
			{ name: "Copy the codes", text: "Press Copy result. Do not correct the letters because they look wrong: they only make sense in the font." },
			{ name: "Set the font", text: "Paste into your document, select the text and choose Kruti Dev 010 from the font list. Hindi appears." },
		],
	},
	faqs: [
		{
			question: "I pasted the result and see English letters. What went wrong?",
			answer: "Nothing yet. The text needs the Kruti Dev 010 font. Select it and choose that font; if it is not in the list, it is not installed on that computer.",
		},
		{
			question: "Can I send Kruti Dev text by WhatsApp or email?",
			answer: "Not in a useful way. The reader would see the codes, because messages do not carry the font. Send Unicode text, or a PDF with the font embedded.",
		},
		{
			question: "Why is श drawn as ष after I edit the text in Word?",
			answer: "Word replaced the straight quote with a curly one, and the font draws a different letter for it. Undo that change with Ctrl+Z right after it happens, or turn off smart quotes in the AutoCorrect options.",
		},
		{
			question: "What happens to a full stop?",
			answer: "The danda (।) becomes the letter A. An ordinary full stop becomes a hyphen, because that is the key on which this font draws the dot.",
		},
		{
			question: "Can I use the output in a Kruti Dev typing exam?",
			answer: "It shows which keys make a word, which helps when a joined letter puzzles you. In the exam you have to type them yourself.",
		},
	],
	seoDescription:
		"Turn Unicode Hindi into Kruti Dev 010 codes for Word, PageMaker or a print shop, with the ि sign and reph in place and missing characters listed.",
};
