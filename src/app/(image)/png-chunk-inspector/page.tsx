import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PNG Chunk Inspector",
	description: "List all chunks in a PNG with position, length and CRC. Reads hidden text, EXIF, XMP, DPI and APNG chunks, and exports the list as JSON.",
	route: "/png-chunk-inspector",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-chunk-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-chunk-inspector" />
		</ToolLayout>
	);
}
