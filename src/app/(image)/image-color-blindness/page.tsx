import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Color Blindness Check (Image)",
	description: "Preview a screenshot or chart under four types of color blindness. Runs locally in your browser with most tools process on-device.",
	route: "/image-color-blindness",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-color-blindness");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-color-blindness" />
		</ToolLayout>
	);
}
