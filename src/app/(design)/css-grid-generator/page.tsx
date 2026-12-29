import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Grid Generator",
	description: "Preview and generate CSS for a grid layout. Free CSS Grid Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
