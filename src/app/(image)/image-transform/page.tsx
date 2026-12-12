import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Rotate, Flip & Crop (Batch)",
	description: "Rotate, flip, crop to a ratio and frame, one image or hundreds. Free Rotate, Flip & Crop (Batch) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/image-transform",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-transform");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-transform" />
		</ToolLayout>
	);
}
