import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Architecture Diagram Maker",
	description: "Draw a system architecture diagram in the browser: services, databases, queues and labeled arrows. Save it as PNG, SVG or Mermaid code for your README.",
	route: "/architecture-canvas",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/architecture-canvas");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="architecture-canvas" />
		</ToolLayout>
	);
}
