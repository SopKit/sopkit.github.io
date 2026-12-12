import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Trim Transparent Image Edges",
	description: "Crop transparent padding using an alpha threshold. Free Trim Transparent Image Edges on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/image-auto-trim",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-auto-trim");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-auto-trim" />
		</ToolLayout>
	);
}
