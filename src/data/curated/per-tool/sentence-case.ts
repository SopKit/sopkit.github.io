import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This tool turns ALL CAPS, Title Case or badly mixed text into sentence case: a capital at the start of each sentence and small letters after it. It also puts back capitals that simple converters lose, such as the word I, days of the week, and names that you list.

## Example

The page opens with an office notice in capitals and the word Pune in the list of names:

"PLEASE NOTE THAT THE OFFICE IN PUNE WILL BE CLOSED ON MONDAY 26 JANUARY. IF I MISS YOUR CALL, WRITE TO DR. MEHTA. WE OPEN AGAIN AT 9 A.M. ON TUESDAY."

The result is:

"Please note that the office in Pune will be closed on Monday 26 January. If I miss your call, write to Dr. Mehta. We open again at 9 a.m. on Tuesday."

Three things happened without help. Monday, January and Tuesday kept their capitals. The full stops in "Dr." and "a.m." did not start new sentences. And the name after "Dr." was capitalised. Pune is different: delete it from the list and it becomes "pune".

## Why you have to list names

When everything is in capitals, "PUNE" and "OFFICE" look the same to a program. No rule can tell a city from a noun, so any converter that promises perfect results on capitals is guessing. Names and acronyms, separated by commas is where you tell it. Type each one the way it should look: "New Delhi, NASA, iPhone, McKenzie". Phrases of several words work, and only whole words are replaced, so listing "IT" does not touch the end of "WAIT".

May, March and Will are the traps in this kind of text. "March" is a month and an order, so the tool leaves both May and March small, and you add them if your text means the month.

## Text that is only partly in capitals

A headline such as "How NASA Tests The New iPhone" already shows which words matter. The tool lowers "Tests", "The" and "New" but keeps NASA and iPhone, because they have capitals where an ordinary word would not. The result is "How NASA tests the new iPhone".

Turn off Leave words such as NASA and iPhone alone if somebody has shouted single words for effect. "This is REALLY important" then becomes "This is really important".

## Where it goes wrong

- Place names, people and brands in Title Case text are lowered unless they are in your list. "Ten Days In Goa" becomes "Ten days in goa".
- A sentence that starts with a name like iPhone keeps the small i.
- German nouns need capitals, which this tool does not add.
- Every line starts with a capital, except where a line of mixed-case text clearly continues the one before it.`,
	features: [
		"Finds sentence starts after full stops, question marks, exclamation marks and new lines",
		"Does not start a sentence after Dr., e.g., a.m., initials or decimals",
		"Capitalises I, I'm and I'll, weekdays, and every month except the ambiguous March and May",
		"Your own list of names and acronyms, including phrases such as New Delhi",
		"Leaves NASA, iPhone and similar words alone in mixed-case text, with a switch to turn that off",
		"Keeps line breaks, spacing and punctuation as they were",
	],
	howToUse: {
		name: "How to change ALL CAPS to sentence case",
		steps: [
			{ name: "Paste the text", text: "Put it in Text to fix. The corrected version appears in Sentence case result." },
			{ name: "List the names", text: "In Names and acronyms, separated by commas, type every name, place and acronym that needs capitals." },
			{ name: "Decide about capitals inside the text", text: "Switch off Leave words such as NASA and iPhone alone if you want shouted words lowered too." },
			{ name: "Read it once and copy", text: "Look for names you forgot, then press Copy result." },
		],
	},
	faqs: [
		{ question: "What is sentence case?", answer: "Writing with a capital only on the first word of a sentence and on names. This sentence is in sentence case." },
		{ question: "Why did my city or surname lose its capital?", answer: "The tool cannot recognise names. Add it to the list and every occurrence is corrected." },
		{ question: "Is sentence case better than title case for headings?", answer: "It is a house style choice. Many software makers and news sites use sentence case for headings, and book and film titles are usually in title case." },
		{ question: "Can it fix text I typed with Caps Lock on?", answer: "Yes. A word such as hELLO is read as a slip and becomes Hello or hello, depending on its place." },
		{ question: "Does it correct spelling or grammar?", answer: "No. It only changes the case of letters." },
	],
	seoDescription: "Turn ALL CAPS or Title Case text into sentence case. Keeps I, weekdays and a.m. right, and lets you list names that must keep their capitals.",
};
