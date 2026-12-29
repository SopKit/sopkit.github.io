import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Free ChatGPT Alternatives for Small Daily Tasks",
	description: "Counting, sums, file work, passwords and dictation: the small jobs people give a chatbot, the free page that does each one, and when to stay with ChatGPT.",
	pathname: "/best-free-alternative-to-chatgpt",
});

export default function Page() {
	return (
		<GuidePage
			slug="best-free-alternative-to-chatgpt"
			name="Best Free Alternative to ChatGPT for Daily Tasks"
			lead="Not a list of other chatbots. These are the small jobs people type into a chat window although a plain tool gives a safer or more exact answer."
			opening={[
				"For a conversation, a first draft or a question about your code, stay with ChatGPT or one of its rivals. Nothing on this page replaces that.",
				"But a good part of what people type into a chat has one correct answer, contains something private, or is about a file. For those jobs a page that does a single thing is the better alternative, and it is free.",
			]}
			sections={[
				{
					heading: "Counting words and letters",
					paragraphs: [
						"A language model reads text in pieces called tokens, not letter by letter. That is why it can be wrong about how many words a paragraph has. If an application form allows 150 words, check the text with the [word counter](/word-counter), which counts instead of estimating.",
						"If you want to know how much of a chatbot's memory a long text will use, the [AI token counter](/ai-token-counter) counts it before you paste it: exactly for OpenAI models, as an estimate for Claude and Gemini.",
					],
				},
				{
					heading: "Sums with a fixed formula",
					paragraphs: [
						"A loan instalment, a percentage or a GST amount follows from a formula. A chatbot usually gets it right and sometimes does not, and both answers look equally sure. The [EMI calculator](/emi-calculator), [percentage calculator](/percentage-calculator) and [GST calculator](/gst-calculator) give the same result every time.",
					],
				},
				{
					heading: "Files",
					paragraphs: [
						"To change a file for you, a chatbot has to receive it first. For a scan of an identity card that is a high price for a small job. These pages read the file on your own device: [join PDFs](/pdf-merger), [bring a PDF under a KB limit](/pdf-compressor-under-200kb), [shrink a photo](/image-compressor), [read the text in a picture](/image-ocr).",
					],
				},
				{
					heading: "Passwords and private text",
					paragraphs: [
						"Never ask a chatbot for a password. The answer stays in your chat history, and a model picks likely characters, not random ones. The [password generator](/password-generator) uses the random numbers of your browser, and nothing is sent.",
						"The same goes for salary figures, medical results and customer lists. Whatever you type into a hosted chatbot goes to its provider.",
					],
				},
				{
					heading: "Dictation and reading aloud",
					paragraphs: [
						"[Speech to Text](/speech-to-text) writes down a recording of up to an hour with the Whisper model, and [Text to Speech](/text-to-speech) reads a script with the Kokoro model, in English, or with the voices of your system. Both models are downloaded once and then run on your device. The first download is between 40 and 330 MB, so do it on Wi-Fi. Some voices of your system are online services; the page marks them.",
					],
				},
				{
					heading: "A picture from a description",
					paragraphs: [
						"The [AI Image Generator](/ai-image-generator) needs no account. It is the exception on this page: your description is sent to Pollinations, an outside service that makes the picture. Do not write anything private into it.",
					],
				},
				{
					heading: "When the chatbot is the right choice",
					items: [
						"You want ideas, or a first version of a letter you will then rewrite.",
						"You do not understand a text and want it explained in simpler words.",
						"The task needs several steps that depend on each other, such as planning a trip.",
						"You will check the facts afterwards. A model can invent a source, a date or a quotation.",
					],
					after: [
						"The [prompt checklist](/ai-prompt-improver) shows what your description of such a task still lacks, and the [output cleaner](/llm-output-cleaner) removes leftover formatting from the reply.",
					],
				},
			]}
			faqs={[
				{ question: "Is there a chatbot on SopKit?", answer: "No. If you want another chatbot, Claude, Gemini and Microsoft Copilot can all be tried without paying." },
				{ question: "Can I run a chatbot on my own computer?", answer: "Yes. Programs such as Ollama download an open model and run it locally at no charge. You need a fairly strong computer, and small models know less than the large hosted ones." },
				{ question: "Do these pages need an account?", answer: "No. You open the page and use it." },
			]}
		/>
	);
}
