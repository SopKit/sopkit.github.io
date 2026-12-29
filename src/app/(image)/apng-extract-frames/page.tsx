import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "APNG Frame Extractor",
	description: "Extract all frames of an animated PNG as full-size PNG files, with a JSON file that lists the delay of each frame. Up to 120 frames per file.",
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
