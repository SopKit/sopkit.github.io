import type { ManualToolContent } from "../../tool-manual-content";

// Written from FaqSchemaGenerator.tsx and lib/seo-tools/head-tags.ts, tested in tests/unit/faq-schema-generator.test.ts.
// Sources: developers.google.com/search/updates (FAQ rich results, May and June 2026); schema.org/FAQPage
export const content: ManualToolContent = {
	whatItIs: `Type your questions and answers, or paste a finished list, and copy the FAQPage JSON-LD to put on your page. One thing to know before you spend an afternoon on it: Google stopped showing FAQ rich results on 7 May 2026, so this code no longer produces the drop-down questions under a search result.

## Is it still worth adding?

For Google Search, no. The feature is gone for every site, and Google removed its FAQ documentation in June 2026. A page with the markup is neither rewarded nor punished for it, so existing code can stay where it is.

There are still ordinary reasons to want it:

- Another program reads it. FAQPage remains part of the schema.org vocabulary, and a chatbot, an internal search or a marketplace may take questions from it.
- Your content system expects it as an import format.
- A client's specification asks for it, and it costs you two minutes.

What helps a visitor in every case is the visible question and answer on the page. Write that part first.

## What the code contains

Two sample questions are filled in, about Sunday delivery and opened packets. Each becomes a Question with a name, and inside it an acceptedAnswer holding the text. All of them sit in one list called mainEntity. The result is a single block for the whole page, which is how FAQPage is meant to be used: do not make a block for each question.

## Paste a list instead of typing

Open Paste a list and drop in text in either of two forms:

- the question on one line, the answer below it, then a blank line
- lines that begin with Q: and A:

An answer may run over several lines. Press Read the list and the pairs land in separate boxes for you to correct. A question without an answer is kept in its box but left out of the code, and the page tells you which one it was.

## A tag that ends too soon

Suppose an answer explains where to put a tracking tag and mentions </script>. A browser would take that as the end of your block, cut the JSON in half and print the rest on the page. The generator writes the < sign as \\u003c, which means the same thing inside JSON and is harmless in HTML.

## Keep it honest

Mark up only questions that people can read on the same page, with the same wording. FAQPage is for answers written by the site itself. A forum thread, where users answer each other, is a QAPage and has a different structure that this generator does not make.`,
	features: [
		"One FAQPage block for any number of questions",
		"Reads a pasted list in two common layouts",
		"Points out unanswered and repeated questions",
		"Safe when an answer mentions HTML or a script tag",
		"With or without the surrounding script tag, for systems that add their own",
		"States plainly what Google does with the markup now",
	],
	howToUse: {
		name: "How to generate FAQ schema",
		steps: [
			{ name: "Enter the questions", text: "Type over the samples, use Add a question for more, or open Paste a list." },
			{ name: "Look at the notes", text: "Anything under To fix names a question that is left out of the code." },
			{ name: "Choose the form", text: "Turn off Include the <script> tag if your system wants bare JSON." },
			{ name: "Copy it", text: "Press Copy code and paste the block once into the HTML of the page that shows these questions." },
		],
	},
	faqs: [
		{ question: "Does FAQ schema still work in Google?", answer: "It is accepted but has no visible effect. Google ended FAQ rich results on 7 May 2026 for all sites." },
		{ question: "Should I remove FAQ schema from my site?", answer: "There is no need. Leave it unless it is out of date or describes questions that are no longer on the page." },
		{ question: "Where does the code go?", answer: "Anywhere in the HTML of the page, in the head or the body. In WordPress a Custom HTML block usually works, if your account may add scripts." },
		{ question: "Can I use HTML in an answer?", answer: "Yes, you can type tags such as <b> or <a>. They are kept as text in the JSON, and it is up to the program that reads it to show them." },
		{ question: "What is the difference between FAQPage and QAPage?", answer: "On an FAQPage the site gives one answer to each question. On a QAPage visitors can post answers to a single question." },
	],
	seoDescription: "Turn questions and answers into FAQPage JSON-LD, typed or pasted as a list. Valid schema.org code, but Google has shown no FAQ rich results since May 2026.",
};
