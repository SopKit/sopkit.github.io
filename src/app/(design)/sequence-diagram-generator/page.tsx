import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sequence Diagram Generator",
	description: "Render Mermaid sequence interactions and export SVG or PNG. Free Sequence Diagram Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/sequence-diagram-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sequence-diagram-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sequence-diagram-generator" />
		</ToolLayout>
	);
}
