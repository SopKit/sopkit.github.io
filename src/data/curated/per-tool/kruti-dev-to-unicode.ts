import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste text typed in the Kruti Dev 010 font and read it as Unicode Hindi, which works in every phone, browser, email and form. It converts while you type or paste, and it also puts ि and the र् mark back in their proper place.

## Why the text looks like English

Kruti Dev is a font from before Unicode. A file typed in it holds ordinary keyboard characters, and the font draws Hindi shapes in their place: H is drawn as half भ, k as the upright stroke of ा, j as र. Copy such text into WhatsApp or a web form and the font stays behind, so भारत shows as Hkkjr. Choosing Mangal does not help, because the stored letters are still H, k and j.

## An example

This line from a school notice:

Hkkjr ljdkj dh vf/klwpuk ds vuqlkj fo|ky; 15 vxLr dks cUn jgsxkA

becomes:

भारत सरकार की अधिसूचना के अनुसार विद्यालय 15 अगस्त को बन्द रहेगा।

## Why letters have to move

Kruti Dev stores shapes from left to right, as a typewriter prints them. Unicode stores sounds in the order they are spoken. So a converter that only swaps codes gives broken words.

- In fLFkfr the sign ि is stored first. It has to jump over the whole joined letter to give स्थिति.
- In /keZ the mark Z comes last, but the र् is spoken before म: धर्म.
- Most letters are two codes, a half letter and a stroke. [k is one ख, not ख् and ा.

## What to proofread

- English words. The file does not say where the font changes, so PDF inside a Hindi line turns into च्क्थ्. The page warns you when it sees common English words. Convert the Hindi parts on their own.
- Colon and visarga. Both are the % key. It becomes ः inside a word and after words that are written with it, such as अतः, and a colon everywhere else.
- श् and ष्. Word may have replaced the ' and " keys with curly quotes, which this font draws the other way round. The converter looks at sure words in your text, such as विशेष and वर्ष, to decide which habit it follows. In a very short text it may have nothing to go by.
- Typing slips. A word that was typed wrongly but looked right on paper stays wrong.

We ran the converter on a regulation that TRAI published in this font in 2019, about 13,400 words. It left 26 words with a letter order that Hindi does not allow. The ones we looked up were slips in the typing or damage from copying out of the PDF.

## Limits

The table is for Kruti Dev 010. Chanakya, Shusha and other old fonts use different codes and give nonsense here, so try one line first. Bold, tables and font sizes are not carried over, only the text.`,
	features: [
		"Handles half letters, joined letters, nukta, chandrabindu, Hindi numerals and punctuation of Kruti Dev 010",
		"Moves ि behind its letter group and र् in front of it",
		"Tells the colon from the visarga, although the font uses one key for both",
		"Recognises curly quotes that Word put in place of the श् and ष् keys",
		"Warns about English words and about text that is Unicode already",
		"Shows what every key draws in the font, so you can check a doubtful letter",
		"Copies the result or saves it as a UTF-8 text file",
	],
	howToUse: {
		name: "How to change Kruti Dev text to Unicode",
		steps: [
			{ name: "Copy the old text", text: "In Word or PageMaker select the Hindi paragraph set in Kruti Dev 010 and copy it. Leave out English words and tables." },
			{ name: "Paste it", text: "Keep Kruti Dev to Unicode selected and paste into the box named Kruti Dev 010 text. It should look like random English letters." },
			{ name: "Read the result", text: "Compare Unicode Hindi with the printed page, above all ि, र् and joined letters. Correct a wrong code on the left if you find one." },
			{ name: "Take it with you", text: "Press Copy result and paste it anywhere, or press Download .txt. In Word pick a Unicode font such as Mangal or Nirmala UI." },
		],
	},
	faqs: [
		{
			question: "Why do I still see boxes or odd letters after pasting into Word?",
			answer: "Word is probably still using Kruti Dev for that paragraph. Select the pasted text and change its font to Mangal, Nirmala UI or another Unicode Hindi font.",
		},
		{
			question: "Does it work for DevLys or Kruti Dev 020?",
			answer: "It was built and checked for Kruti Dev 010 only. Many older fonts copied parts of its key arrangement, so paste one line and compare it with the original before you convert a whole file.",
		},
		{
			question: "Can I convert a scanned page or a PDF?",
			answer: "A PDF works if you can select its text and the copied text looks like Hkkjr. A scan is a picture without letters, so it needs Hindi OCR instead.",
		},
		{
			question: "Why did my English words turn into strange Hindi?",
			answer: "In Kruti Dev text every English letter is a code for a Hindi shape. Without the font information nothing marks a word as English, so keep those words out and type them in afterwards.",
		},
		{
			question: "How do I go back to Kruti Dev?",
			answer: "Press Convert back. It turns the Unicode text into Kruti Dev codes again, which is also a quick way to see whether anything was lost.",
		},
		{
			question: "Is my document sent anywhere?",
			answer: "No. The conversion table is part of the page and the text is changed on your own device.",
		},
	],
	seoDescription:
		"Convert Kruti Dev 010 text to Unicode Hindi for Word, email and web forms. Handles half letters, joined letters, the ि sign, reph and curly quotes.",
};
