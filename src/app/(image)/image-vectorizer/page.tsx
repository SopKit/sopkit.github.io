import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Vectorizer",
	description: "Trace a PNG or JPG logo into an SVG with real shapes. Choose up to 64 colors, drop specks and keep clear backgrounds. Made for flat art, not photos.",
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
