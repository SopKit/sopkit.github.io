import type { ManualToolContent } from "../../tool-manual-content";

// Written from splitText() in lib/ai/chunks.ts. The example figures come from the sample on the page
// with 60 tokens and an overlap of 10, counted with gpt-tokenizer (o200k_base).
export const content: ManualToolContent = {
	whatItIs: `Cut a long text into chunks of a size you set, measured in tokens, words or characters, with an overlap between neighbours. No chunk is ever larger than the size you asked for, overlap included.

People split text for two reasons. One is a search index for retrieval-augmented generation (RAG), where each chunk gets its own embedding. The other is a chat window that refuses a long paste.

## Where the cuts fall

A blunt splitter counts to 500 and cuts, often in the middle of a sentence. This one looks backwards from the limit for a better place:

- Blank lines, then sentences: it ends at a paragraph if that leaves the chunk at least a third full, and otherwise at the end of a sentence.
- Ends of sentences: paragraphs are ignored.
- Any space: chunks are filled as far as possible and only words stay whole.

The sample text, 138 tokens about a sourdough starter, shows the difference. With a limit of 60 and an overlap of 10, the first setting gives four chunks of 31, 55, 31 and 52 tokens, and each ends with a full stop. The last setting gives three, of 59, 58 and 39, and the first of them breaks off after "the same starter peaks".

Full stops, question marks and exclamation marks end a sentence, and so do the Hindi danda and the Chinese full stop. A single word longer than a whole chunk, for example a long link, is cut between letters. Combined letters and emoji are not torn apart.

## Tokens that are really tokens

Many splitters call four characters a token. For English that is near enough. For Hindi, Chinese or code it can be far off, and a chunk may then be refused by the model. After your first change, this page loads the tokenizer that OpenAI uses for GPT-4o and GPT-5 and counts exactly. Until then the numbers are marked as estimates.

If your embedding model is text-embedding-3, or comes from a different company, its count will differ a little. Leave a margin of ten or twenty percent.

## Choosing a size

There is no correct number. Small chunks of 100 to 300 tokens find exact facts well but lose their surroundings. Large ones of 800 or more keep the context but mix several topics in one embedding. A common first try is 300 to 500 tokens with an overlap of about 10 percent. Then test it with real questions from your users, because the right size depends on how the documents are written.

Overlap repeats the end of one chunk at the start of the next, so a thought that crosses the border can still be found. It also makes the index larger, and more than half of the chunk size is not accepted here.

## Taking the chunks with you

TXT is for reading and pasting. JSON and JSONL also carry the number, the size and the start and end position of each chunk in the source, which lets your program link an answer back to its place in the document.`,
	features: [
		"Size limit that includes the overlap and is never exceeded",
		"Exact token counts with OpenAI's o200k_base vocabulary",
		"Cuts at paragraphs or sentences, in English, Hindi and Chinese",
		"Start and end positions for every chunk in the JSON and JSONL files",
		"Opens text files and handles up to 2 million characters",
		"Copy button on each chunk",
	],
	howToUse: {
		name: "How to split text into chunks",
		steps: [
			{ name: "Add the text", text: "Paste it under Text to split or open a text file. Take the text out of a PDF or Word file first." },
			{ name: "Set the size", text: "Choose tokens, words or characters under Measure in, then fill in Largest chunk and Overlap." },
			{ name: "Choose where to cut", text: "Keep blank lines, then sentences for ordinary documents." },
			{ name: "Check and download", text: "Look through the first chunks. If one ends in an odd place, change the size a little. Then save TXT, JSON or JSONL." },
		],
	},
	faqs: [
		{ question: "What chunk size should I use for RAG?", answer: "Try 300 to 500 tokens first and compare results with a few real questions. Short question-and-answer pages want less, long legal or technical sections want more." },
		{ question: "How much overlap is sensible?", answer: "Around a tenth of the chunk size. With cuts at sentence ends you can often do with less, or none." },
		{ question: "Why are some chunks much smaller than the limit?", answer: "They end where a paragraph or sentence ends. Choose Any space if you want every chunk as full as possible." },
		{ question: "Can it split a long prompt for ChatGPT?", answer: "Yes. Set a size below the limit of the message box, use an overlap of 0 and paste the chunks one by one. Tell the model first that more parts will follow." },
		{ question: "Does it understand Markdown headings?", answer: "It treats a heading as an ordinary paragraph, so a heading can end up at the bottom of a chunk. For documents with many headings, check the results or split by section first." },
	],
	seoDescription: "Split long text into chunks for RAG or chat limits by exact tokens, words or characters, with overlap. Cuts at paragraphs and sentences. Save as TXT or JSONL.",
};
