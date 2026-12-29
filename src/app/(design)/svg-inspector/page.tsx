import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SVG Inspector",
	description: "viewBox, dimensions, elements and safety report. Free SVG Inspector on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/svg-inspector",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/svg-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="svg-inspector" />
		</ToolLayout>
	);
}
