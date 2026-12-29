import type { ManualToolContent } from "../../tool-manual-content";

// Written from buildXmlPrompt() and readXmlPrompt() in lib/ai/xml-prompt.ts and the two samples on the page.
// Source: platform.claude.com/docs, prompting best practices (structure prompts with XML tags, examples, long context)
export const content: ManualToolContent = {
	whatItIs: `Divide a prompt into sections with XML tags, such as <document> and <instructions>, or paste a tagged prompt and find the tag that was never closed. The tags show a model where the material ends and the request begins.

Anthropic recommends this for Claude. Its documentation says that XML tags help Claude read a complex prompt without ambiguity when instructions, context, examples and input are mixed. Other models accept the same style, since to them it is ordinary text.

## When tags are worth it

A one-line question needs none. Tags earn their place in these cases:

- You paste a document that itself contains instructions or questions.
- You give examples and do not want them taken for the task.
- The prompt goes through a program, and you want to cut one part of the answer out by its tag.

## Choosing names

No tag name has a special power. Pick words that say what is inside, use the same name for the same thing throughout, and refer to it in the instructions: "Answer from the text in <document>". Several similar items go inside a parent, for instance two <document> parts within <documents>. Anthropic suggests three to five examples, each in <example> tags within <examples>.

Order matters more than names. With long material, put the documents first and the question at the end. The sections on this page start in that order.

## A slip that is hard to see

The sample under Check a prompt has two reports inside <documents>. The second one is never closed. The page answers:

- Line 9: <document> is not closed before </documents> on line 11.

A model will often cope with that, but it may treat the text after it as part of the report. The checker also finds closing tags without a beginning and names that differ only in capitals, such as <Task> with </task>.

It is not a strict XML validator, and that is on purpose. Prompts are full of loose ampersands and signs such as "a < b", which are fine here. Code between backticks and comments are skipped.

## One thing tags do not do

They are no protection against hostile text. A document can contain a sentence that tells the model to ignore you, and a tag around it does not disarm it. If the material comes from strangers, limit what the model is allowed to do with the answer.`,
	features: [
		"Sections with tag names that you choose",
		"Empty sections are left out of the prompt",
		"Warning when a text would close its own section too early",
		"Checker that reports unclosed, crossed and stray tags by line",
		"Outline of nested tags with the first words of each",
		"Tolerates &, < and code inside a prompt",
	],
	howToUse: {
		name: "How to structure a prompt with XML tags",
		steps: [
			{ name: "Fill the sections", text: "Under Write a prompt, replace the example text. Rename a tag, delete a section or press Add a section to suit your task." },
			{ name: "Refer to the tags", text: "Mention the tag names in your instructions, so the model knows which part you mean." },
			{ name: "Copy", text: "Press Copy prompt and paste it in the chat or your code." },
			{ name: "Check an older prompt", text: "Open Check a prompt, paste it and close the tags that are reported." },
		],
	},
	faqs: [
		{ question: "Do XML tags work with ChatGPT and Gemini?", answer: "They can be used there too. The advice comes from Anthropic and is written for Claude, so try your prompt both ways on another model." },
		{ question: "Which tags does Claude know?", answer: "There is no fixed list. Any clear name works, and being consistent matters more than the choice." },
		{ question: "Should I use Markdown headings or XML tags?", answer: "Headings are enough for a prompt you write by hand. Tags are safer when the pasted material has headings of its own, because a tag also marks the end." },
		{ question: "Do the tags cost tokens?", answer: "A few for each tag. In a prompt with a document in it the difference is hardly visible." },
		{ question: "Can I use attributes in a tag?", answer: "Yes. A form such as <document index=\"1\"> helps the model name its source. The checker reads attributes, and in the writer you can type such tags inside a section." },
	],
	seoDescription: "Structure prompts for Claude with XML tags, or paste a tagged prompt to find unclosed and mismatched tags by line number. Choose your own tag names and copy.",
};
