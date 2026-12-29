import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Viewer",
	description: "View images in the browser with zoom, pan, rotate and full screen. Opens HEIC, TIFF, JPEG XL and QOI as well as JPG and PNG. Animations show as stills.",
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
