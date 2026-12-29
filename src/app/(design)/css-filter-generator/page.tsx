import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Filter Generator",
	description: "Preview CSS color and blur filters and download the generated stylesheet. Free CSS Filter Generator on SopKit. Runs locally in your browser, no signup.",
	route: "/css-filter-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-filter-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-filter-generator" />
		</ToolLayout>
	);
}
