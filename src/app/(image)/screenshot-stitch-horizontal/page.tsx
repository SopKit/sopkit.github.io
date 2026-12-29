import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Put Images Side by Side",
	description: "Put two or more photos side by side in one image. Match the heights or keep the sizes, set a gap in any color, and save as PNG, JPEG or WebP.",
	route: "/screenshot-stitch-horizontal",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-stitch-horizontal");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-stitch-horizontal" />
		</ToolLayout>
	);
}
