import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Gradient Text Generator",
	description: "Preview gradient text and export CSS with a solid-color fallback. Free CSS Gradient Text Generator on SopKit. Runs locally in your browser, no signup.",
	route: "/css-gradient-text-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-gradient-text-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-gradient-text-generator" />
		</ToolLayout>
	);
}
