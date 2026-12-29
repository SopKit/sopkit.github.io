import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import FewShotFormatter from "@/components/tools/ai/FewShotFormatter";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Few-Shot Prompt Formatter",
	description:
		"Write input and output examples once and copy them as numbered examples, XML tags, Markdown or chat messages in JSON for an AI model.",
	route: "/few-shot-formatter",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/few-shot-formatter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FewShotFormatter />
		</ToolLayout>
	);
}
