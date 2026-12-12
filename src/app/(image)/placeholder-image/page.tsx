import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Placeholder Image Generator",
	description: "Dummy images of any size as PNG, JPG, WebP or SVG. Free Placeholder Image Generator on SopKit — Runs locally in your browser with most tools process on-device.",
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
