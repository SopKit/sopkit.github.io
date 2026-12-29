import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Vectorizer",
	description: "Trace a raster image into SVG paths. Free Image Vectorizer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/image-vectorizer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-vectorizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-vectorizer" />
		</ToolLayout>
	);
}
