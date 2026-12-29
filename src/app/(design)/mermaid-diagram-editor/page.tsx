import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mermaid Diagram Editor",
	description: "Render Mermaid flowcharts and other supported diagrams and export SVG or PNG. Free Mermaid Diagram Editor on SopKit. Runs locally in your browser, no signup.",
	route: "/mermaid-diagram-editor",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mermaid-diagram-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mermaid-diagram-editor" />
		</ToolLayout>
	);
}
