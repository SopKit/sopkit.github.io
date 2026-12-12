import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Screenshot Studio",
	description: "Frame screenshots with backgrounds, shadows and annotations. Free Screenshot Studio on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/screenshot-studio",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-studio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-studio" />
		</ToolLayout>
	);
}
