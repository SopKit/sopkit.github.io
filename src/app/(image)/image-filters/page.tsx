import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Photo Filters",
	description: "Apply Noir, Warm, Cool, Matte or Vintage to your photos, or mix brightness, contrast, saturation and sepia yourself. The recipe of every look is listed.",
	route: "/image-filters",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-filters");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-filters" />
		</ToolLayout>
	);
}
