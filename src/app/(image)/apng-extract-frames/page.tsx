import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Animated PNG Frame Extractor",
	description: "Export composited APNG frames and their timing and loop settings. Free Animated PNG Frame Extractor on SopKit. Runs locally in your browser, no signup.",
	route: "/apng-extract-frames",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/apng-extract-frames");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="apng-extract-frames" />
		</ToolLayout>
	);
}
