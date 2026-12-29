import type { ManualToolContent } from "../../tool-manual-content";

// Written from TypingSpeedTest.tsx and lib/typing/english-score.ts. Checked in tests/unit/typing-speed-test.test.ts.
// Exam figures: Delhi Development Authority, instructions for the Junior Secretariat Assistant typing test (dda.gov.in, Corrected_Instructions_JSA_Typing).
export const content: ManualToolContent = {
	whatItIs: `This English typing test measures how many words per minute you type and how many of your keystrokes are right. Choose 1, 2, 5 or 10 minutes, copy the text on the screen, and the clock starts with your first key.

## What a "word" is

Long and short words would make scores impossible to compare, so typing tests count every five keystrokes as one word, spaces included. Type 175 keystrokes in one minute and your gross speed is 35 words per minute.

Net speed takes off mistakes: one word for each word that is wrong, missed or added. With two wrong words in that minute, the net speed is 33. The result shows both sums, so you can check them.

## A missed letter does not spoil the rest

Simple tests compare your text with the original letter by letter. Leave out one letter and everything after it is marked wrong. Here words are matched to words. If you type "frist" for "first" or skip a word, that is one mistake and the next words count as normal. The list at the end shows what you typed and what it should have been.

The word you were in the middle of when time ran out is not held against you.

## Speeds asked for in exams

Indian typing tests often give the target in key depressions per hour as well. 35 words per minute is the same as 10,500 key depressions per hour, and the result shows your rate in that form too.

Marking differs from one board to the next. The Delhi Development Authority's instructions for its Junior Secretariat Assistant test take off ten words for each wrong word. In their example, 1,850 keystrokes in 10 minutes with 5 wrong words is 32 words per minute, below the 35 required, although the gross speed is 37. This page takes off one word per mistake and would show 36.5. Read the notice of your exam and leave yourself some room.

## Practising with it

- One minute is enough for a quick check, but it flatters. Most people slow down after two or three minutes, so practise the length your exam uses.
- Slow down until you stay above 95% accurate, then speed up. Correcting an error costs more time than typing the letter once.
- Small letters only removes capitals and punctuation. It is a warm-up, not a fair measure.

The texts were written for this page and use only the keys of an ordinary keyboard. Each attempt starts with the one you choose and goes on with others if you finish it.`,
	features: [
		"Tests of 1, 2, 5 and 10 minutes with eight texts",
		"Gross speed, net speed, accuracy and key depressions per hour",
		"Words matched to words, so one slip counts once",
		"List of the words you got wrong, missed or added",
		"Live time, speed and mistakes while you type",
		"Pasting is blocked, so the result measures typing",
	],
	howToUse: {
		name: "How to take the typing test",
		steps: [
			{ name: "Set it up", text: "Choose the Time in minutes and the text to Start with." },
			{ name: "Type", text: "Click in the box Type the text here and copy the text above it. The word you are on has a frame around it." },
			{ name: "Finish", text: "The test ends when the time is up. Finish now ends it earlier and works out the speed for the time you used." },
			{ name: "Read the result", text: "Compare net speed with your target, then look through Words to look at again." },
			{ name: "Go again", text: "Start over repeats the same text and Next text gives you a new one." },
		],
	},
	faqs: [
		{ question: "How is words per minute calculated?", answer: "Keystrokes divided by five, divided by the minutes. Net speed subtracts the wrong words before dividing by the minutes." },
		{ question: "Can I use Backspace?", answer: "Yes. Only the text left in the box at the end is marked, but the time spent correcting is gone. Some exams switch Backspace off." },
		{ question: "Does the space bar count as a keystroke?", answer: "Yes, spaces and punctuation count like letters." },
		{ question: "What speed do I need for a clerk's post?", answer: "It depends on the notice. 35 words per minute in English is one common figure in India, but the mark for errors matters just as much." },
		{ question: "Is there a Hindi version?", answer: "Yes, the Hindi Typing Test on this site is a separate page for Devanagari text." },
	],
	seoDescription: "English typing test of 1 to 10 minutes: gross and net words per minute, accuracy and key depressions per hour. One slip counts once, not to the end.",
};
