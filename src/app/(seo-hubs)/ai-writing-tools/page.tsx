import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "AI Writing Tools: Prompts, Tokens, Cleanup | SopKit",
	description: "Write a clearer prompt, count its tokens and tidy up what an AI model returns. A list of helper pages that says which of them really run a model.",
	pathname: "/ai-writing-tools",
});

const groups = [
	{
		heading: "Write a better prompt",
		blurb: "You fill in the parts, and the page puts them together. Copy the result into the chat you already use.",
		tools: pickTools(["ai-prompt-improver", "prompt-template-generator", "few-shot-formatter", "xml-prompt-formatter", "midjourney-prompt-builder", "negative-prompt-generator"]),
	},
	{
		heading: "Check the length and compare versions",
		blurb: "For prompts that must fit a context window or a budget. Text Compare marks what changed between two versions.",
		tools: pickTools(["ai-token-counter", "text-chunk-splitter", "text-compare"]),
	},
	{
		heading: "Clean and proofread the reply",
		blurb: "A model repeats itself and leaves formatting behind. These pages count and tidy, they do not rewrite.",
		tools: pickTools(["llm-output-cleaner", "repeated-phrase-finder", "duplicate-word-finder", "readability-score", "remove-extra-spaces", "word-counter"]),
	},
	{
		heading: "Pages that do run a model",
		blurb: "The two speech pages work on your device after one model download. The image generator sends your description to Pollinations, an outside service.",
		tools: pickTools(["speech-to-text", "text-to-speech", "ai-image-generator"]),
	},
];

export default function AiWritingToolsHub() {
	return (
		<HubPage
			title="AI Writing Tools"
			description="Helpers for people who write with an AI model: build the prompt, check its length, clean the reply and proofread the draft. Most of them do not run a model themselves."
			route="/ai-writing-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="AI writing tools"
			guideTitle="A short routine for AI-written text"
			guidePoints={[
				"Give the model the facts yourself: names, dates, prices, what happened. It fills every gap with something that sounds right.",
				"Say who will read the text and how long it may be. \"Under 120 words, for a customer who is annoyed\" does more than \"professional tone\".",
				"Check every number, quotation and link in the reply against its source before anybody else sees it.",
				"Read the draft aloud. Sentences you would never say are the ones to rewrite.",
			]}
			faqs={[
				{ question: "Is there a chatbot on this page?", answer: "No. These pages help you prepare a prompt or clean up a reply, and you take the text to ChatGPT, Claude, Gemini or another model yourself." },
				{ question: "Do the prompt tools send my prompt anywhere?", answer: "No. They put text together in your browser. The AI Image Generator is different: it sends what you type to Pollinations, and its page says so." },
				{ question: "How exact is the token count?", answer: "For OpenAI models the count is exact, because their word lists are public. For Claude and Gemini it is an estimate, so use the number your provider shows for billing." },
			]}
		/>
	);
}
