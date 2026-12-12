import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import AiPersonaPromptGenerator from "@/components/tools/ai/AiPersonaPromptGenerator";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "AI Persona & System Prompt Generator",
	description: "Private AI Persona & System Prompt: privately generate AI prompts entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/ai-persona-prompt-generator",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-persona-prompt-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AiPersonaPromptGenerator />
		</ToolLayout>
	);
}
