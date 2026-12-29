import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Placeholder Image Generator",
	description: "Make dummy images of any size up to 4,096 px, with the dimensions or your own text on them. PNG, JPG, WebP, or SVG with a data URI to paste.",
	route: "/placeholder-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/placeholder-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="placeholder-image" />
		</ToolLayout>
	);
}
