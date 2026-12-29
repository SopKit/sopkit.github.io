import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SVG Viewer",
	description: "View an SVG without running its scripts. See size, viewBox, colors and elements, edit the code live, and save a copy with scripts and trackers removed.",
	route: "/svg-viewer",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/svg-viewer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="svg-viewer" />
		</ToolLayout>
	);
}
