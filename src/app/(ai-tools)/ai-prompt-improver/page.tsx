import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import AiPromptImprover from "@/components/tools/ai/AiPromptImprover";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "AI Prompt Checklist",
	description: "Check a prompt for a role, background, limits, answer form and example, then copy it with placeholders for whatever part is not there yet.",
	route: "/ai-prompt-improver",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-prompt-improver");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AiPromptImprover />
		</ToolLayout>
	);
}
