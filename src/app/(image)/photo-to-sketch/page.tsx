import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Photo to Pencil Sketch",
	description: "Turn a photo into a pencil sketch in gray or color. Set stroke width, darkness and shading, and learn which photos draw well. Runs in the browser, no AI.",
	route: "/photo-to-sketch",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/photo-to-sketch");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="photo-to-sketch" />
		</ToolLayout>
	);
}
