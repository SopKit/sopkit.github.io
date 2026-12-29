import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import MidjourneyPromptBuilder from "@/components/tools/ai/MidjourneyPromptBuilder";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Midjourney Prompt Builder",
	description: "Build Midjourney prompts with the right parameters for V9, V8.2, V7 or Niji 8: aspect ratio, stylize, raw, tile and --no. Copy for the website or Discord.",
	route: "/midjourney-prompt-builder",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/midjourney-prompt-builder");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MidjourneyPromptBuilder />
		</ToolLayout>
	);
}
