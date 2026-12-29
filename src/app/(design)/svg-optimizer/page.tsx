import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SVG Optimizer",
	description: "Minify SVG and strip editor metadata. Free SVG Optimizer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/svg-optimizer",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/svg-optimizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="svg-optimizer" />
		</ToolLayout>
	);
}
