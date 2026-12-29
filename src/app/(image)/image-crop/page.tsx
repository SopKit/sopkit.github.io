import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Cropper",
	description: "Crop to any aspect ratio, then export. Free Image Cropper on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/image-crop",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-crop");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-crop" />
		</ToolLayout>
	);
}
