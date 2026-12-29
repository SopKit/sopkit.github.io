import type { ManualToolContent } from "../../tool-manual-content";

// Written from cleanOutput() and extractJson() in lib/ai/llm-output.ts and the sample on the page.
// Character names follow the Unicode code charts (U+200B, U+00AD, U+2060, U+FEFF, U+00A0, U+202F).
export const content: ManualToolContent = {
	whatItIs: `Paste an answer from ChatGPT, Claude, Gemini or another chatbot and take off the packaging: the friendly first line, the code fences, the curly quotes, the invisible characters. A second tab pulls the JSON out of an answer and repairs the small slips that stop it from loading.

## What the sample shows

The sample holds an order as JSON, wrapped in "Sure! Here is the order you asked for:" and "Let me know if you need anything else!". The JSON itself has two faults, a comma before a closing bracket and True with a capital T, which is Python and not JSON.

- Clean the text removes both chat lines and the fence, straightens two quotes and gives the bullets one mark.
- Get the JSON returns a customer, two items and "paid": true, and says that a repair was needed.

A line under the result counts every change, so nothing happens behind your back.

## Invisible characters

Text copied from a chat window can carry characters you cannot see: zero-width spaces, soft hyphens, word joiners and unusual spaces. They break searches, passwords, code and spreadsheet lookups. This tool deletes the first three kinds and turns the odd spaces into ordinary ones. The joiners that hold Hindi letters and family emoji together are left alone, since removing them would change the text.

People sometimes ask whether these characters are a secret watermark. Most come from web pages and typesetting. Removing them tidies the text, and it does not make a text pass as written by a person.

## Repairs to JSON, and their limits

The JSON tab looks through the whole answer and takes the longest part that can be read, so a footnote such as [1] is not mistaken for the data. If needed it removes trailing commas and comments, replaces True, False and None, and straightens curly quotes. Text inside strings is not touched.

It will not guess at missing data. If the model stopped in the middle, you are told how many brackets were never closed. Ask for the rest, or for a shorter answer.

## Which settings to leave off

Replacing em dashes and removing Markdown marks are off at first, because both change writing that may be right as it is. Turn on Remove Markdown marks when you paste into an email or a form that would show the asterisks. Leave it off for a README or a blog that understands Markdown.`,
	features: [
		"Eight cleaning steps, each with its own switch",
		"Counts what was changed",
		"Removes zero-width characters without harming Hindi or emoji",
		"Finds JSON inside prose and picks the longest part",
		"Repairs trailing commas, comments, curly quotes and Python's True, False and None",
		"Tells a cut-off answer apart from a broken one",
	],
	howToUse: {
		name: "How to clean up a chatbot answer",
		steps: [
			{ name: "Paste the answer", text: "Copy it from the chat, including the parts you do not want, into Answer from the chatbot." },
			{ name: "Choose text or JSON", text: "Stay on Clean the text for prose and code, or open Get the JSON for data." },
			{ name: "Set the switches", text: "Under What to clean, turn off any step you do not want." },
			{ name: "Read the change line", text: "Look at the counts under the result, compare anything unexpected, then copy or download." },
		],
	},
	faqs: [
		{ question: "How do I remove the asterisks from ChatGPT text?", answer: "They are Markdown marks for bold and bullets. Turn on Remove Markdown marks and the words stay without them." },
		{ question: "Will this make AI text undetectable?", answer: "No. It changes characters and formatting, not wording. Detectors look at wording, and they are unreliable in both directions." },
		{ question: "Why does JSON from a chatbot fail to parse?", answer: "Usually because of a comma after the last item, a comment, curly quotes or an explanation around the data. All four are handled here. For your own program, use the structured output mode of the API instead." },
		{ question: "Can I trust repaired JSON?", answer: "The repair is purely mechanical and never invents values, but compare it with the original when the data matters. The tool tells you when a repair took place." },
		{ question: "Does it keep my code intact?", answer: "Code inside the fences keeps its indentation. Straightening quotes and changing bullets apply to the whole text, so turn both off when an answer is mostly code." },
	],
	seoDescription: "Clean ChatGPT and Claude output: remove code fences, chat phrases, Markdown marks and invisible characters, or pull out the JSON and repair small errors.",
};
