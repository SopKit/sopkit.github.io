import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Free AI Tool Alternatives That Need No Subscription",
	description: "Transcription, voiceover, pictures, prompts and summaries: which paid AI subscription a free page can replace, what you lose, and which pages run a real model.",
	pathname: "/ai-tools-alternatives-free",
});

export default function Page() {
	return (
		<GuidePage
			slug="ai-tools-alternatives-free"
			name="Free Alternatives to Paid AI Tools"
			lead="Go through your AI subscriptions one by one. Some can be replaced by a free page, some cannot, and a few never needed AI."
			opening={[
				"Most paid AI products sell one of five things: transcription, voices, pictures, writing or summaries. Below, each one has the free option, where the work is done, and what the paid product still does better.",
			]}
			sections={[
				{
					heading: "Transcription",
					paragraphs: [
						"Free option: [Speech to Text](/speech-to-text). It runs OpenAI's open Whisper model inside your browser, so an interview or a lecture is not sent anywhere. You choose between a small English model and larger ones for other languages.",
						"What you give up: names of the speakers, times next to the text, a shared workspace and speed. One recording can last up to an hour, and the larger models need patience on an ordinary laptop.",
					],
				},
				{
					heading: "Voiceover",
					paragraphs: [
						"Free option: [Text to Speech](/text-to-speech) with the Kokoro voice model. It has 28 American and British English voices and saves MP3 or WAV. The voices of your own phone or computer cover more languages, but the browser can only play them, not save them.",
						"What you give up: cloned voices, fine control over emotion, speed, and a natural Hindi voice you can download. One script can have 4,096 characters, and without a suitable graphics card the voice needs longer to make than to play.",
					],
				},
				{
					heading: "Pictures",
					paragraphs: [
						"Free option: the [AI Image Generator](/ai-image-generator), without an account. Your description goes to the outside service Pollinations, which draws one free picture every 45 seconds.",
						"What you give up: consistent characters over several pictures, reliable text inside a picture, and clear terms for commercial use. For a brand campaign, pay for a product that states those terms.",
						"To cut something out of a photo, try the [background remover](/background-remover). It clears a backdrop of one plain color without any AI, and it cuts out a person with a small model that runs in your browser. A dog, a chair or a car in a busy scene still needs a paid cutout service or a photo editor.",
					],
				},
				{
					heading: "Writing and prompts",
					paragraphs: [
						"There is no free page here that writes an essay for you. A general chatbot is the right tool, and its free plan is often enough.",
						"What you can drop is a paid prompt library. The [prompt template generator](/prompt-template-generator) and the [Midjourney prompt builder](/midjourney-prompt-builder) put a prompt together from fields you fill in, without a model. The [prompt checklist](/ai-prompt-improver) shows which usual parts are missing from one you wrote yourself.",
					],
				},
				{
					heading: "Summaries",
					paragraphs: [
						"The [transcript summarizer](/ai-video-summarizer) is not an AI and cannot open a video. You paste a transcript, it counts which words come up most, and it shows the sentences that contain them, word for word. It cannot invent anything, and it cannot rephrase or explain anything either. For a real summary in new words, use a chatbot and check it against the text.",
					],
				},
				{
					heading: "Before you cancel a plan",
					items: [
						"Download your projects and recordings while the account is still active.",
						"Do one real job with the free option, not a test sentence.",
						"Look at the renewal date. A yearly plan often runs on until its end anyway.",
						"Keep the plan if you use it for hours every week. Its speed and support are what you pay for.",
					],
				},
			]}
			faqs={[
				{ question: "Do local models work on a phone?", answer: "The small ones often do. They need free memory and a recent browser, and a large model can make the tab reload. A computer is the safer choice for long recordings." },
				{ question: "Why is the first run slow?", answer: "The browser downloads the model first, between about 40 and 330 MB depending on your choice. It is kept for the next visit unless you clear the browser data." },
				{ question: "Is a free tool less private than a paid one?", answer: "Price says little about it. Ask where the work is done. A page that works on your device never receives the recording, while a paid service on a server does." },
			]}
		/>
	);
}
