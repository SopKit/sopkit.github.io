import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import XmlPromptFormatter from "@/components/tools/ai/XmlPromptFormatter";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "XML Prompt Formatter for Claude",
	description:
		"Structure prompts for Claude with XML tags, or paste a tagged prompt to find unclosed and mismatched tags by line number. Choose your own tag names and copy.",
	route: "/xml-prompt-formatter",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/xml-prompt-formatter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<XmlPromptFormatter />
		</ToolLayout>
	);
}
