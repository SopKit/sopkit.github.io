import { SITE_URL } from "@/constants/config";
import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";

export const metadata = {
	title: "Free AI Prompt Tools & Persona Generators - SopKit",
	description: "Optimize your AI workflows. Build Midjourney prompts, generate custom system personas for ChatGPT and Claude, and optimize your prompts online.",
	keywords: "ai tools, midjourney prompt builder, system prompt generator, chatgpt persona creator, ai prompt optimizer, free online prompt helper, SopKit, ai-tools, free ai-tools, ai tools online, prompt tools, free prompt tool",
	alternates: {
		canonical: `${SITE_URL}/ai-tools`,
	},
	openGraph: {
		title: "Free AI Prompt Tools & Persona Generators - SopKit",
		description: "Optimize your AI workflows. Build Midjourney prompts, generate custom system personas for ChatGPT and Claude, and optimize your prompts online.",
		url: `${SITE_URL}/ai-tools`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Free AI Prompt Tools & Persona Generators - SopKit",
		description: "Optimize your AI workflows. Build Midjourney prompts, generate custom system personas for ChatGPT and Claude, and optimize your prompts online.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default function AiToolsHub() {
	const tools = getAllToolsByCategory("ai-tools");

	return (
		<>
			<HubPage
				title="AI Prompt Tools — Builders, Formatters and Counters"
				description="Free helpers for writing, structuring and checking prompts for ChatGPT, Claude, Gemini and image models such as Midjourney."
				route="/ai-tools"
				tools={tools}
				badge="AI prompt tools"
				includeSiteSchema={false}
				includeItemList={false}
			>
				<HubProse title="What these prompt tools do">
					<HubParagraph>
						These tools work on the text you type or paste: they build prompt templates, add structure such as XML tags or few-shot examples, split long documents into chunks, count tokens and clean up model output.
					</HubParagraph>
					<HubParagraph>
						They do not call an AI model for you. Paste the result into the chat or image tool you already use. Token counts and cost estimates are approximations, so check your provider&apos;s pricing page before budgeting.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
