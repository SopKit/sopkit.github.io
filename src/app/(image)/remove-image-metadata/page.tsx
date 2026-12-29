import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Image Metadata (EXIF) Remover",
	description: "Remove EXIF, GPS location, XMP and IPTC from photos. JPG, PNG, WebP and GIF keep every pixel; HEIC and AVIF are saved as JPG. Nothing is uploaded.",
	route: "/remove-image-metadata",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-image-metadata");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
