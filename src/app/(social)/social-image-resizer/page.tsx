import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Image Resizer",
	description: "Fit a photo to any platform size with safe areas. Free Social Image Resizer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
