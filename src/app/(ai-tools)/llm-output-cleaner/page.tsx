import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import LlmOutputCleaner from "@/components/tools/ai/LlmOutputCleaner";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "LLM Output Cleaner",
	description: "Clean ChatGPT and Claude output: remove code fences, chat phrases, Markdown marks and invisible characters, or pull out the JSON and repair small errors.",
	route: "/llm-output-cleaner",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/llm-output-cleaner");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<LlmOutputCleaner />
		</ToolLayout>
	);
}
