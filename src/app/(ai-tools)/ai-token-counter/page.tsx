import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "AI Token Counter",
	description: "Count tokens exactly for GPT-5, GPT-4o and GPT-4 with OpenAI's own vocabularies, and estimate for Claude and Gemini. Add a price to see what the text costs.",
	route: "/ai-token-counter",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-token-counter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ai-token-counter" />
		</ToolLayout>
	);
}
