import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type Hindi with English letters, the way you would in a chat, and this Hinglish to Hindi tool writes it in Devanagari as you go. "kitab bharat" becomes किताब भारत, and when a spelling can mean two words you choose the one you meant.

It changes the script and nothing else. "I am going home" will not turn into मैं घर जा रहा हूँ, because that would be translation.

## Spelling as you hear it

There is no scheme to learn. The tool compares what you type with a list of about 8,500 Hindi words and word forms and picks the closest one, so several spellings reach the same word: dhanyavaad and dhanyawad both give धन्यवाद, acha and achha both give अच्छा.

- Joined letters come by themselves: kshatriya gives क्षत्रिय, gyan gives ज्ञान, shri gives श्री.
- Common English words that Hindi has borrowed are known too, such as school (स्कूल) and doctor (डॉक्टर).
- A word that is not on the list, a surname for example, is spelled by rule from its letters. Look at those more closely.

## When one spelling has two meanings

English letters do not show whether a vowel is long, or whether t and d are the soft or the hard kind. So kam can be कम (less) or काम (work), and dal can be दाल, डाल or दल.

The tool shows its first choice and lists the others under the text. Type "kam karo" and you get कम करो. Click कम in the result, choose काम, and the sentence reads काम करो. Your choice stays with that word while you edit the rest. "Use this for every" applies it to all places where you typed the same letters.

The first choice depends on the word alone, not on the sentence around it. Read the text once before you send it, above all short words such as ki (की or कि) and kaha (कहाँ or कहा).

## Signs, numbers and English

- A full stop at the end of a sentence becomes the danda (।). Switch that off with Full stop types ।.
- Digits, line breaks, web addresses and email addresses stay as they are.
- In a normal sentence, a word in capitals such as PDF or PAN is left in English. For any other word choose the English spelling at the end of the list.
- For a letter you cannot get by sound, click it under Insert a letter or sign.

## What it is not

It does not check grammar. It is also not practice for a typing exam: the official Hindi tests we have read ask for Inscript, Remington or Kruti Dev, and none lists a phonetic keyboard. The result is Unicode text. A program that needs the Kruti Dev font needs one more conversion.`,
	features: [
		"Accepts everyday Roman spellings instead of one fixed scheme",
		"Lists other possible words for the word at the cursor or the word you click",
		"Remembers your choice for one place, or uses it for every repeat of that word",
		"Changes only the script of a whole pasted paragraph and keeps its lines",
		"Leaves addresses, digits and capital abbreviations alone",
		"Has all vowels, signs, joined letters and Hindi digits to click",
		"Goes on working without a connection once the page is open",
	],
	howToUse: {
		name: "How to type Hindi in English letters",
		steps: [
			{ name: "Type by sound", text: "Write in the box Type here, for example mera naam Ravi hai. The Hindi text appears beside it, or below it on a phone." },
			{ name: "Fix a word", text: "Click a word in the Hindi text, or put the cursor on it in the typing box, and press the right spelling in the list." },
			{ name: "Repeat the fix", text: "If the same word occurs again, press Use this for every to change all of them." },
			{ name: "Use the text", text: "Press Copy Hindi to paste it into a message or form, or Download .txt to keep a file." },
		],
	},
	faqs: [
		{
			question: "Is Hinglish to Hindi the same as English to Hindi?",
			answer: "No. Hinglish here means Hindi words written in English letters, like aap kaise hain. This page rewrites them as आप कैसे हैं. It does not translate English sentences.",
		},
		{
			question: "How do I type ज़, फ़ or ड़?",
			answer: "Type z, f and d or r by sound: zaroor gives ज़रूर and ladka gives लड़का. If the dot is missing, choose another spelling from the list or insert the letter from the tray.",
		},
		{
			question: "How do I write हिन्दी instead of हिंदी?",
			answer: "Both are accepted spellings. The page starts with हिंदी; click the word and choose हिन्दी if your office or school prefers it.",
		},
		{
			question: "Why is the wrong word chosen although my spelling is right?",
			answer: "Because the same letters fit more than one word and the page does not read the sentence. Pick the other word from the list; your choice is kept until you clear the text.",
		},
		{
			question: "Can I type directly in Word or WhatsApp with this?",
			answer: "No, it works on this page only, and you copy the result. To type Hindi inside other programs, add a Hindi phonetic keyboard in the settings of Windows, Android or your phone.",
		},
		{
			question: "Is what I write stored or uploaded?",
			answer: "No. The word list is loaded with the page and the text is converted on your device. It disappears when you close or reload the page, so copy it first.",
		},
	],
	seoDescription:
		"Type Hindi in English letters and get Devanagari as you go: kitab becomes किताब. Pick another spelling when a word is unclear, then copy the text.",
};
