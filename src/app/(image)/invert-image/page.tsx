import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Invert Image Colors",
	description: "Invert the colors of an image to make or reverse a negative, or flip only the brightness so hues stay. Clear backgrounds stay clear. Saves PNG or JPG.",
	route: "/invert-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/invert-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="invert-image" />
		</ToolLayout>
	);
}
