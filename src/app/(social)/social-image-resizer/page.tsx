import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Media Image Resizer",
	description: "Resize a photo for Instagram, X, LinkedIn, YouTube, Facebook and Pinterest. Crop it or keep it whole, and save one size or all 22 as a ZIP.",
	route: "/social-image-resizer",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/social-image-resizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="social-image-resizer" />
		</ToolLayout>
	);
}
