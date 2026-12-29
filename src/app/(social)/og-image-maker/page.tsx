import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "OG Image Maker (1200 × 630)",
	description: "Make a 1200 × 630 Open Graph image with a title, site name, colors or photo. Explains the og tags and the 5 MB and 8 MB limits. Saves JPEG or PNG.",
	route: "/og-image-maker",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/og-image-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="og-image-maker" />
		</ToolLayout>
	);
}
