import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Channel Histogram",
	description: "Count red, green, blue and alpha values by intensity. Free Image Channel Histogram on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/image-histogram",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-histogram");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-histogram" />
		</ToolLayout>
	);
}
