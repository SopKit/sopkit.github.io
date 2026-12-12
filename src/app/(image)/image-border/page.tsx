import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Border & Frame",
	description: "Borders, padding, shadows and a background around photos. Free Add Border & Frame on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/image-border",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-border");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-border" />
		</ToolLayout>
	);
}
