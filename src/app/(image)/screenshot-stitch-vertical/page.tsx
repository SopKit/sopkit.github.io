import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Stitch Screenshots Into One Long Image",
	description: "Join scrolling screenshots into one long image. Finds the overlap, removes repeated headers and shows what it cut. Up to 16,384 px tall.",
	route: "/screenshot-stitch-vertical",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-stitch-vertical");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-stitch-vertical" />
		</ToolLayout>
	);
}
