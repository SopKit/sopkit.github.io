import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Caption to Image",
	description: "Write a caption on a bar above or below a photo. Long text wraps and the bar grows to fit, so nothing in the picture is covered.",
	route: "/add-caption",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/add-caption");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="add-caption" />
		</ToolLayout>
	);
}
