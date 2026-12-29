import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { constructPageMetadata } from "@/seo/metadata";

export const metadata = constructPageMetadata({
	title: "AI Prompt Tools: Templates, Tokens, Cleanup | SopKit",
	description:
		"Build a prompt from a template, find the parts it lacks, count its tokens, split a long text into chunks and clean the markup out of an AI answer.",
	pathname: "/ai-tools",
});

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
						They do not call an AI model for you. Paste the result into the chat or image tool you already use. Token counts are exact for OpenAI models and an estimate for Claude and Gemini. The cost is worked out from a price you enter, so take it from your provider&apos;s pricing page.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
