import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Effects",
	description: "21 effects: duotone, halftone, sketch, emboss, edges, posterize and more. Free Image Effects on SopKit — Runs locally in your browser with most tools process on-device.",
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
