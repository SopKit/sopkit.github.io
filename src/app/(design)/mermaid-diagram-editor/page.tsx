import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mermaid Editor",
	description: "Write Mermaid code and see the diagram live. Flowchart, sequence, class, ER, Gantt and more, with clear errors, SVG and PNG download and share links.",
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
