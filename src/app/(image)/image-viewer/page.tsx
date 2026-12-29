import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Viewer",
	description: "Zoom, pan and flip through images with the keyboard. Free Image Viewer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/image-viewer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-viewer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-viewer" />
		</ToolLayout>
	);
}
