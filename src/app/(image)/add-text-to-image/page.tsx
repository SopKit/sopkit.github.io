import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Text to Image",
	description: "Write text on a photo and drag it into place. Several texts, five font styles, outline, shadow or box, saved at the full size of the photo.",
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
