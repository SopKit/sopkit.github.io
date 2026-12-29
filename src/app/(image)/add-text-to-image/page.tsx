import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Text to Image",
	description: "Place text with outline, font and position on a photo. Free Add Text to Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/add-text-to-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/add-text-to-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="add-text-to-image" />
		</ToolLayout>
	);
}
