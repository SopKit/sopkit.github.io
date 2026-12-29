import type { ManualToolContent } from "../../tool-manual-content";

// Written from lib/ai/prompt-template.ts and the presets on the page.
// Source: platform.claude.com/docs prompting best practices (roles, examples, XML tags)
export const content: ManualToolContent = {
	whatItIs: `Write a prompt once with {{variables}} in it, then fill in the boxes each time you need it. The page gives you seven starting templates, a form made from your variables and a finished prompt to copy into ChatGPT, Claude, Gemini or any other chat.

It joins text and nothing more. No AI rewrites your words, and nothing you type leaves the browser.

## How variables behave

Anything between two pairs of curly braces is a variable. Its name may hold letters of any language, digits, spaces, hyphens and underscores. Use the same name twice and one box fills both places. A box left empty shows up as a name in square brackets, such as [Audience], so that a gap is easy to spot before you send.

What you type arrives exactly as typed, including dollar signs, backslashes and braces. That matters when you paste code.

## The seven templates

- System prompt sets a role, duties, tone, format and limits for an assistant. It suits custom GPTs, Claude projects and the system field of an API.
- Prompt with XML tags keeps a document and its instructions apart.
- Few-shot examples shows three input and output pairs before the real input.
- Code review, Article outline, Cold email and Meeting summary cover everyday jobs.

Each opens with an example filled in. Press Empty the boxes to start clean, or change the template itself in the large box.

## A template that pays off

Take the few-shot template and a pile of customer messages. The task line reads "Sort each customer message into one label: delivery, refund or product question." The three examples show one message for each label. From then on you change a single box, Input, and copy. The instructions stay the same every time, so the answers are easier to compare.

## What makes a template good

Anthropic's guidance for its own models carries over well to others. Give the model a role in the system prompt. Say what you want instead of only what you do not want. Three to five varied examples steer the format better than a paragraph of rules. Put long documents near the top and the question at the end.

Leave out what does not change the answer. A template with fifteen variables gets filled in carelessly.

## Keeping your own

Save template stores the text in this browser under the name you give it. It is not synced to other devices, and clearing site data deletes it. For templates that a team shares, download the text and keep it with your documents.`,
	features: [
		"One box per variable, made from the names in your template",
		"Seven filled examples, among them a system prompt and a few-shot prompt",
		"Large boxes for code, documents and other long values",
		"Pasted code and symbols arrive unchanged",
		"Your own templates saved in the browser",
		"Copy or download the finished prompt",
	],
	howToUse: {
		name: "How to make a reusable prompt template",
		steps: [
			{ name: "Pick a start", text: "Press one of the buttons under Start from, or paste your own prompt in the Template box." },
			{ name: "Mark what changes", text: "Replace each changing part with a name in double braces, such as {{customer_message}}." },
			{ name: "Fill the boxes", text: "Type the values under Variables. The finished prompt updates as you type." },
			{ name: "Copy and save", text: "Press Copy prompt. To use the template again, give it a name under My templates and press Save template." },
		],
	},
	faqs: [
		{ question: "Which AI models can I use these with?", answer: "Any that take text. A template is plain words, so it does not depend on one product." },
		{ question: "What is the difference between a system prompt and a normal prompt?", answer: "A system prompt sets lasting behaviour: who the assistant is and what it may do. A normal prompt asks for one thing. Many chat apps have a separate place for the first, called instructions or project instructions." },
		{ question: "Do I need to write \"act as an expert with 20 years of experience\"?", answer: "A role helps when it changes the answer, as in \"the support assistant of a pottery shop\". Made-up years of experience add nothing the model can use." },
		{ question: "Can I use single braces or square brackets for variables?", answer: "No, only double curly braces. Single braces appear in code and JSON, and would be mistaken for variables." },
		{ question: "Where are my saved templates?", answer: "In this browser's local storage, on this device. Private windows forget them when they close." },
	],
	seoDescription: "Build reusable AI prompts with {{variables}}. Start from a system prompt, few-shot or code review template, fill in the boxes and copy the finished prompt.",
};
