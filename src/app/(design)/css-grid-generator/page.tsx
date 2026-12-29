import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Grid Generator",
	description: "Draw grid areas with the mouse, set columns in fr, px or %, or make cards that wrap without media queries. Copy tested CSS Grid code and HTML.",
	route: "/css-grid-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-grid-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-grid-generator" />
		</ToolLayout>
	);
}
