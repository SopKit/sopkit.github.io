import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Halftone Generator",
	description: "Turn a photo into a halftone with your own dot spacing, angle and ink color, or four CMYK screens like a color comic. Transparent PNG for shirts and layouts.",
	route: "/halftone-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/halftone-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="halftone-generator" />
		</ToolLayout>
	);
}
