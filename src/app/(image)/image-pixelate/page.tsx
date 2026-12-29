import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pixelate Image",
	description: "Turn a photo, or only a face in it, into a mosaic of squares from 2 to 200 px. Full-size output, and a warning on why text needs a solid box.",
	route: "/image-pixelate",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-pixelate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-pixelate" />
		</ToolLayout>
	);
}
