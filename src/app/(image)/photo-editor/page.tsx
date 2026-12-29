import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Photo Editor",
	description: "Crop, straighten, adjust colors, write text and add a logo in one editor with undo. The photo is saved once, at full size, without a watermark.",
	route: "/photo-editor",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/photo-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="photo-editor" />
		</ToolLayout>
	);
}
