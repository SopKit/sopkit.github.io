import type { ManualToolContent } from "../../tool-manual-content";

// Written from countTokens() in lib/engines/token-counter.js (gpt-tokenizer 4.1.2); both sentences were counted with it.
// Sources: github.com/openai/tiktoken (tiktoken/model.py), developers.openai.com/cookbook (counting tokens with tiktoken),
// platform.claude.com/docs (token counting), ai.google.dev/gemini-api/docs/tokens
export const content: ManualToolContent = {
	whatItIs: `Paste a text to see how many tokens it uses in GPT-5, GPT-4o, GPT-4 and the other OpenAI models named in the list. For those the count is exact. For Claude, Gemini and Llama it is an estimate, because each of those companies cuts text up in its own way.

## What a token is

A language model does not read letters or words. It reads pieces from a fixed vocabulary: a common word is one piece, a rare word may be three or four. OpenAI's rule of thumb for English is four characters to a token, or 75 words to 100 tokens. The rule breaks down for code, numbers and other languages, which is why counting beats guessing.

## The same sentence twice

Here is one sentence in two languages, counted with both current OpenAI vocabularies:

- "Your order has shipped and should arrive on Friday." has 51 characters and is 10 tokens in either.
- "आपका ऑर्डर भेज दिया गया है और शुक्रवार को पहुँच जाना चाहिए।" has 59 characters. It takes 62 tokens with cl100k_base, used by GPT-4, and 16 with o200k_base, used by GPT-4o and later.

So Hindi text that was four times dearer in one generation of models is close to English in the next. Pick the right model family before you compare.

## Which family to choose

- o200k_base serves GPT-5, GPT-4.5, GPT-4.1, GPT-4o, o1, o3 and o4-mini.
- cl100k_base serves GPT-4, GPT-3.5 Turbo and the text-embedding-3 models.
- p50k_base serves old completion models such as text-davinci-003.

## Counting for Claude and Gemini

Claude has a tokenizer of its own, and Anthropic says that recent versions make about 30% more tokens from the same text than earlier ones did. Its API has a free token-counting call that gives the true number. Google's API has one as well, and Google gives the same guide of about four characters per token for Gemini.

Use the number here to see whether a text is near a limit, and leave a margin.

## From tokens to money

Enter the price per million tokens from your provider's price page and the cost of the text appears under the count. No prices are built in, since they change too often to be trusted. Remember that input and output are priced separately, and that you pay for the whole conversation so far each time you send a message.

A chat request also adds a few tokens around each message for the role and separators. They are not part of this count.`,
	features: [
		"Exact counts for OpenAI models with the o200k_base, cl100k_base and p50k_base vocabularies",
		"Agrees with the example counts in OpenAI's own cookbook",
		"Cost line from a price that you enter",
		"Words, characters and bytes beside the tokens",
		"Opens text files up to 200 KB",
		"Token IDs in a JSON download for debugging",
	],
	howToUse: {
		name: "How to count tokens in a prompt",
		steps: [
			{ name: "Add the text", text: "Paste it, or open a UTF-8 text file. A chosen file is counted in place of the pasted text." },
			{ name: "Choose the model family", text: "Pick the line that names your model." },
			{ name: "Enter a price if you want a cost", text: "Write the price per million tokens as a plain number, such as 2.50." },
			{ name: "Count", text: "Press Count tokens. The JSON download holds the same figures." },
		],
	},
	faqs: [
		{ question: "How many tokens are 1,000 words?", answer: "About 1,300 in ordinary English. Technical text, code and most other languages need more." },
		{ question: "Is the count right for Claude?", answer: "It is an estimate, and recent Claude models usually need more tokens than OpenAI's. For an exact number, use the token-counting call in Anthropic's API." },
		{ question: "Do spaces and line breaks count?", answer: "Yes. A single space usually joins the next word at no cost. Long runs of spaces, blank lines and table borders add tokens." },
		{ question: "Why does the API report more tokens than this page?", answer: "The API also counts the wrapping of each message, the system prompt, tool definitions and any images. This page counts the text alone." },
		{ question: "Is my prompt sent to OpenAI to be counted?", answer: "No. The vocabulary is loaded into your browser and the counting happens there. No API key is needed." },
	],
	seoDescription: "Count tokens exactly for GPT-5, GPT-4o and GPT-4 with OpenAI's own vocabularies, and estimate for Claude and Gemini. Add a price to see what the text costs.",
};
