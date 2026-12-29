import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Photo Effects",
	description: "Try 20 photo effects on one page: sketch, halftone, duotone, emboss, solarize, tint, pixel art and more. Each setting is explained with what it changes.",
	route: "/image-effects",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-effects");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-effects" />
		</ToolLayout>
	);
}
