import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This Hindi typing test gives you a Devanagari passage, a clock of 1, 2, 5, 10 or 15 minutes and a box to type in, then shows your gross speed, net speed, accuracy and the exact words you got wrong. Type with the Hindi keyboard already on your device, or pick Inscript or Remington GAIL and your ordinary English keyboard becomes that layout, with nothing to install.

## Which keyboard to choose

- My own: for a Hindi layout set up in Windows, Android or any other system. Phonetic keyboards work too.
- Inscript: the standard layout in which each letter, matra and halant has its own key. क्षमा is typed as क, halant, ष, म, ा, although क्ष also has a key of its own on Shift+7.
- Remington: Remington GAIL, the typewriter arrangement. Many keys give a half letter, and the ा key completes it, so ख takes two presses. Keyboards of this name differ in one habit. With Typewriter order on, ि is typed before its letter and र् after it, as in Kruti Dev and Hindi Indic Input 3. Switched off, both are the other way round, as in the SIL keyboard for Keyman. Use the order of your exam's software.

## Mangal yes, Kruti Dev no

The text you type is Unicode, drawn in Mangal if your device has that font and in another Devanagari font if not.

Kruti Dev is not supported. It stores Hindi as English letters that only look like Hindi in that font, so हिन्दी is saved as fgUnh. A Kruti Dev typist can still practise here with Remington in Typewriter order: the letters are on the same keys, and only some symbols, digits and joined letters such as द्य sit elsewhere.

## How the numbers are worked out

A keystroke is one character left in the box: a letter, matra, halant, mark or space. Erased characters are not counted, a run of spaces counts once, and Backspace is reported separately. Five keystrokes make one word.

- Gross speed is keystrokes ÷ 5 ÷ minutes.
- Net speed is (keystrokes ÷ 5 − mistakes) ÷ minutes, and never goes below zero. Wrong, missed and extra words are one mistake each.
- Accuracy is right words ÷ typed words.

Here is a real run on the first passage, सुबह की सैर, for one minute. The typist reached the 40th word, left one out and misspelt two. 171 keystrokes ÷ 5 is a gross speed of 34.2 wpm. Three mistakes bring net speed down to 31.2 wpm, and 37 right words out of 39 typed is 94.9%.

## What two exams publish

The result also shows NWPM as CPCT, the Madhya Pradesh computer test, defines it. CPCT does not use the five-keystroke rule: it divides the number of correct words by the minutes. The run above scores 37.0 that way. CPCT's rule book (version 1.5) sets a 15 minute Hindi test in Unicode with a choice of Remington GAIL or Inscript, and a minimum of 20 NWPM.

For LDC and JSA posts, the SSC CHSL 2026 notice asks for 30 words a minute in Hindi, which it equates to about 9,000 key depressions an hour, on a passage given for 10 minutes. It also says Hindi must be typed in Mangal only. SSC marks errors by its own guidelines, which this page does not copy. Read the notice for your own exam, since rules change.

## What counts as the same word

The same Hindi letter can be stored in more than one way. ड़ may be one character or ड plus a dot, and some keyboards slip in invisible joiners. These count as equal, and so do २ and 2, curly and straight quotes, and a danda with or without a space before it. Spelling is not forgiven: हिंदी and हिन्दी are both accepted Hindi, but only the form printed in the passage scores. A skipped word is one missed word, and the words after it still count.

## Limits

Keys that need AltGr are not on the built-in layouts, so Inscript here has no question mark. The ready passages avoid those characters, and the page names any that your own text contains.`,
	features: [
		"Nine original Hindi passages, from easy sentences to an office letter and a conjunct drill, plus your own pasted text",
		"Timers of 1, 2, 5, 10 and 15 minutes that start with your first key",
		"Built-in Inscript and Remington GAIL layouts, the second in either typing order, that work from an English keyboard, a click or a tap",
		"A layout chart that marks the next key, which you can turn off",
		"Word alignment that marks one skipped word as missed without spoiling the rest of the line",
		"Every wrong, missed and extra word listed, with the differing letters underlined and, on the built-in layouts, the keys to press",
		"Each result shown with its sum, along with NWPM by CPCT's published formula",
	],
	howToUse: {
		name: "How to take a Hindi typing test",
		steps: [
			{ name: "Pick time and keyboard", text: "Choose the minutes, then My own, Inscript or Remington under Keyboard." },
			{ name: "Pick the text", text: "Select a passage by title and level, or open Your own text and paste a Unicode Hindi passage." },
			{ name: "Start typing", text: "Click the box marked Type here. The clock starts with your first key, and the current word is outlined in the passage." },
			{ name: "Finish", text: "Type until the time is up, or press Finish now. An early finish is scored on the time you used." },
			{ name: "Go over the mistakes", text: "Read Words to look at again, then press Practise these words to drill the ones you missed." },
		],
	},
	faqs: [
		{
			question: "Can I take a Kruti Dev typing test here?",
			answer: "No. The test works in Unicode, and Kruti Dev text is not Unicode. For the finger habits, choose Remington and leave Typewriter order on: the letters sit on the same keys, and ि comes before its letter as in Kruti Dev. Some symbols are on other keys.",
		},
		{
			question: "Do I need to install the Mangal font or a Hindi keyboard?",
			answer: "No. Choose Inscript or Remington and type with an English keyboard. Any Devanagari font on your device will do, and the text you produce is the same Unicode text.",
		},
		{
			question: "Why is my net speed lower than my gross speed?",
			answer: "Each wrong, missed or extra word takes one word off before dividing by the minutes. Ten mistakes in a five minute test lower net speed by 2 wpm.",
		},
		{
			question: "What speed does SSC CHSL ask for in Hindi?",
			answer: "The 2026 notice asks for 30 words a minute in Hindi for LDC and JSA posts, which it equates to about 9,000 key depressions an hour. The passage is given for 10 minutes.",
		},
		{
			question: "Does it work on a phone?",
			answer: "Yes. On a phone it starts on My own, so your usual Hindi keyboard opens. The Inscript and Remington charts can be tapped, but the keys are small, so they suit learning more than speed.",
		},
		{
			question: "Can I switch Backspace off?",
			answer: "Yes, turn off Allow Backspace before you start. If your exam does not allow corrections, practise that way.",
		},
		{
			question: "Is my typing saved or uploaded?",
			answer: "No. The passage, your typing and the result stay in the page and disappear when you close or reload it, so note down any score you want to keep.",
		},
	],
	seoDescription:
		"Hindi typing test in Unicode (Mangal) with built-in Inscript and Remington GAIL keyboards. See gross speed, net speed, accuracy and every wrong word.",
};
