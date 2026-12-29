import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against ICAO Annex 10 Volume II (Figure 5-1, 5.2.1.4), ITU
// Radio Regulations 2020 Appendix 14, NATO's history page on the alphabet and
// the California Highway Patrol card CHP 254 (01-2021).
export const content: ManualToolContent = {
	whatItIs: `The NATO phonetic alphabet gives each letter a word: Alfa, Bravo, Charlie, Delta, Echo, Foxtrot, Golf, Hotel, India, Juliett, Kilo, Lima, Mike, November, Oscar, Papa, Quebec, Romeo, Sierra, Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu. Type a name or code above to get the words in order, hear them, or turn code words back into letters. The chart lists every letter and digit with its official pronunciation and prints on one page.

## Why say Bravo instead of B

B, D, P and T differ by one short consonant, and M and N by even less. A phone line or a noisy room removes that difference. Bravo, Delta, Papa and Tango share almost nothing, so the listener gets the right letter even after missing half the word.

## A worked example

"Booking QX-7290" becomes "Bravo Oscar Oscar Kilo India November Golf / Quebec X-ray Dash Seven Two Nine Zero". The slash marks the gap between words and the hyphen is read as Dash. Choose "A as in Alfa" and the same reference is written one line at a time, "Q as in Quebec", "X as in X-ray", "symbol Dash", "digit Seven", which suits people who have never met the alphabet.

## Alfa and Juliett are not typing errors

ICAO, the UN agency for civil aviation, prints the alphabet in Annex 10, Volume II, and there A is Alfa and J is Juliett, with a double t. The tool writes those spellings. When it reads code words back it also accepts Alpha, Juliet, Juliette, Whisky and Xray, in any mix of capitals, and it says so when it had to guess at a misspelling.

The same table gives the stress. It is Pah-PAH and Keh-BECK, not PA-pa and KWE-bec, and Juliett is stressed at both ends. In the chart the underlined syllables are the stressed ones.

## Saying numbers

Annex 10 has numbers sent one digit at a time, with exceptions such as whole hundreds and thousands, and it respells several digits:

- 3 is Tree, 4 is Fower, 5 is Fife, 9 is Niner.
- 1 and 2 are written Wun and Too, and 8 is Ait, which is how most people say them anyway.
- The point in 118.5 is Decimal, said day-see-mal. The tool uses Decimal between digits, Dot inside an address such as mail.example, and Stop at the end of a sentence.

Choose "Radio: Tree, Fower, Niner" under Digits to get these in the text. For ships there is another set. Appendix 14 of the ITU Radio Regulations keeps the same 26 letters but gives digits joined words: Nadazero, Unaone, Bissotwo, Terrathree, Kartefour, Pantafive, Soxisix, Setteseven, Oktoeight, Novenine. The rules let stations of the same country use another table among themselves, so you may never hear them.

Punctuation has almost no official words. Appendix 14 gives Decimal for the decimal point and Stop for the full stop. Names such as Dash, At and Underscore are plain English, so agree on them with the other person if a mistake would matter.

## Passwords and email addresses

Turn on Announce capitals when case matters. "Kx7" becomes "capital Kilo X-ray Seven", and anything without the word capital is a small letter. Do not read a password aloud where others can hear it, however clearly it is spelled.

Accented letters have no code words, so é is spelled Echo and ß is spelled Sierra Sierra. Letters from other scripts and emoji are copied unchanged, with a note, because the alphabet stops at Z.

## Older alphabets you may still hear

NATO's own history page dates the present words to 1 March 1956. Before that, US forces used Able, Baker, Charlie, Dog from 1941, and the Royal Air Force took it up two years later. Only Charlie, Mike, Victor and X-ray are the same in both. A civil aviation alphabet in force from November 1951 was already close to today's. The words NATO asked to change were Coca, Metro, Nectar, Union and eXtra, which became Charlie, Mike, November, Uniform and X-ray.

American police often use a separate list. The California Highway Patrol card starts Adam, Boy, Charles, David, and matches the NATO list only at Victor and X-ray. Departments differ, so one may say Baker where another says Boy. The comparison table at the end of the tool shows all three side by side. If you paste police words into the decoder, those it does not know appear in square brackets.

## About the voice

Read aloud uses the speech voice in your own device, one word at a time with a pause between, so its accent and stress may differ from the chart. The Pace slider changes both the speed and the pauses. If nothing plays, the device probably has no English voice installed; follow the written pronunciation.`,
	features: [
		"Spells any text in the ICAO words, on one line, one per line, or as \"A as in Alfa\"",
		"Digits as plain words, ICAO radio forms (Tree, Fower, Fife, Niner) or ITU maritime words (Nadazero, Unaone)",
		"Reads code words back to text, accepting Alpha, Juliet, Whisky, any capitals and small misspellings",
		"Reads the words aloud with your device's voice at an adjustable pace and highlights the current one",
		"Chart of all 26 letters and 10 digits with stressed syllables marked, printable on a single page",
		"Ten-question quiz on single letters or codes, with a repeat round for the ones you missed",
		"Side-by-side table of the NATO, 1941 Able Baker and California Highway Patrol alphabets",
	],
	howToUse: {
		name: "How to spell a word in the NATO phonetic alphabet",
		steps: [
			{ name: "Type the text", text: "Under Text to code words, enter a name, reference or address in Text to spell out. A card appears for each character with its word and pronunciation." },
			{ name: "Choose the wording", text: "Set Output style, Digits and Punctuation, and turn on Announce capitals for a password." },
			{ name: "Say it or play it", text: "Read from the cards, or press Read aloud and move the Pace slider. Press Copy code words to paste the result elsewhere." },
			{ name: "Decode code words", text: "Open Code words to text and type what you heard. Put a slash or the word space between words." },
			{ name: "Print and practise", text: "Press Print chart for a one-page copy, then Start quiz to test yourself without it." },
		],
	},
	faqs: [
		{ question: "Is it Alfa or Alpha?", answer: "Alfa is the spelling in the ICAO and NATO tables. Alpha is common in everyday writing and sounds the same, so nobody listening will notice, and the decoder accepts both." },
		{ question: "What is the word for J?", answer: "Juliett, with two ts at the end, said JEW-LEE-ETT." },
		{ question: "Why do pilots say niner?", answer: "Because the ICAO table gives 9 as NIN-er. In the same table 3 is TREE, 4 is FOW-er and 5 is FIFE." },
		{ question: "Is the police alphabet the same as the NATO alphabet?", answer: "Not always. The California Highway Patrol, for example, uses Adam, Boy, Charles, David, and shares only Victor and X-ray with the NATO list. Other departments have their own versions." },
		{ question: "What is the Able Baker alphabet?", answer: "The spelling alphabet US forces adopted in 1941: Able, Baker, Charlie, Dog, Easy, Fox. The present words replaced it in NATO on 1 March 1956." },
		{ question: "Is this the International Phonetic Alphabet?", answer: "No. The International Phonetic Alphabet (IPA) is a set of symbols for writing down speech sounds. The NATO alphabet is a spelling alphabet, a list of words that stand for letters." },
		{ question: "How do I spell an email address over the phone?", answer: "Type it into Text to spell out. The @ is read as At, and a full stop inside the address is read as Dot, so a.b@c becomes Alfa Dot Bravo At Charlie." },
	],
	seoDescription: "Spell any word in the NATO phonetic alphabet, from Alfa to Zulu. Hear it, decode it, print the A to Z and 0 to 9 chart, or take the quiz.",
};
