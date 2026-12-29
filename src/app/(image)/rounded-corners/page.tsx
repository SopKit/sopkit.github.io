import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Round Image Corners",
	description: "Round the corners of a picture by percent or pixels. Transparent PNG or WebP, or a solid corner color that keeps a JPG small. Works on batches.",
	route: "/rounded-corners",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/rounded-corners");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="rounded-corners" />
		</ToolLayout>
	);
}
